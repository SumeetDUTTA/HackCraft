'use client';

import { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import AdminGuard from '@/components/AdminGuard';
import StatCard from '@/components/StatCard';
import SentimentChart from '@/components/SentimentChart';
import RecentFeed from '@/components/RecentFeed';
import TimeResolveChart from '@/components/TimeResolveChart';
import MonthWiseChart from '@/components/MonthWiseChart';
import ComplaintModal from '@/components/ComplaintModal';
import { Droplets, Zap, Trash2, AlertTriangle, Calendar, Search, MoreHorizontal, ChevronDown, Landmark, ChevronLeft, ChevronRight } from 'lucide-react';
import axios from 'axios';
import areaSuggestions from '@/data/area-suggestions.json';
import { API_BASE } from '@/lib/api';
import { ComplaintRecord, formatCompactNumber, getTopicLabel } from '@/lib/complaints';

interface TrendRecord {
  _id: string;
  count: number;
}

export default function Dashboard() {
  const [statusSummary, setStatusSummary] = useState<Array<{ label: string; value: number; color: string; bg: string }>>([]);
  const [trends, setTrends] = useState<TrendRecord[]>([]);
  const [complaints, setComplaints] = useState<ComplaintRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [showAreaPicker, setShowAreaPicker] = useState(false);
  const [selectedArea, setSelectedArea] = useState('All Areas');

  const [selectedMonth, setSelectedMonth] = useState('September');
  const [selectedYear, setSelectedYear] = useState(2026);
  const [chartRange, setChartRange] = useState('Month');
  const [userState, setUserState] = useState<string | null>(null);
  const [userDistrict, setUserDistrict] = useState<string | null>(null);

// eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => {
    const sState = sessionStorage.getItem('selectedState');
    const dDistrict = sessionStorage.getItem('selectedDistrict');
    const sLocality = sessionStorage.getItem('selectedLocality');
    setUserState(sState);
    setUserDistrict(dDistrict);
    if (sLocality && sLocality !== 'All Areas') {
      setSelectedArea(sLocality);
    }

    const fetchDashboardData = async () => {
      try {
        const params = { state: sState, district: dDistrict };
        if (sLocality && sLocality !== 'All Areas') {
          params.locality = sLocality;
        }

        const [, t, , f] = await Promise.all([
          axios.get(`${API_BASE}/sentiment`, { params }),
          axios.get(`${API_BASE}/trends`, { params }),
          axios.get(`${API_BASE}/alerts`, { params }),
          axios.get(`${API_BASE}/complaints`, { params }),
        ]);

        const liveComplaints = f.data.data || [];
        const statusCounts = liveComplaints.reduce((acc: Record<string, number>, complaint: ComplaintRecord) => {
          const key = complaint.status === 'Resolved' ? 'Resolved' : complaint.status === 'In Progress' ? 'In Progress' : 'Open';
          acc[key] = (acc[key] || 0) + 1;
          return acc;
        }, {});

        setStatusSummary([
          { label: 'Open', value: statusCounts.Open || 0, color: '#9d174d', bg: '#fce7f3' },
          { label: 'In progress', value: statusCounts['In Progress'] || 0, color: '#6b21a8', bg: '#f3e8ff' },
          { label: 'Resolved', value: statusCounts.Resolved || 0, color: '#166534', bg: '#bbf7d0' },
        ]);
        setTrends(t.data.data || []);
        setComplaints(liveComplaints);
      } catch {
        setStatusSummary([]);
        setTrends([]);
        setComplaints([]);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  useEffect(() => {
    const refetchData = async () => {
      try {
        const sState = sessionStorage.getItem('selectedState');
        const dDistrict = sessionStorage.getItem('selectedDistrict');
        const params = { state: sState, district: dDistrict };
        
        if (selectedArea && selectedArea !== 'All Areas') {
          params.locality = selectedArea;
        }

        const [, t, , f] = await Promise.all([
          axios.get(`${API_BASE}/sentiment`, { params }),
          axios.get(`${API_BASE}/trends`, { params }),
          axios.get(`${API_BASE}/alerts`, { params }),
          axios.get(`${API_BASE}/complaints`, { params }),
        ]);

        const liveComplaints = f.data.data || [];
        const statusCounts = liveComplaints.reduce((acc: Record<string, number>, complaint: ComplaintRecord) => {
          const key = complaint.status === 'Resolved' ? 'Resolved' : complaint.status === 'In Progress' ? 'In Progress' : 'Open';
          acc[key] = (acc[key] || 0) + 1;
          return acc;
        }, {});

        setStatusSummary([
          { label: 'Open', value: statusCounts.Open || 0, color: '#9d174d', bg: '#fce7f3' },
          { label: 'In progress', value: statusCounts['In Progress'] || 0, color: '#6b21a8', bg: '#f3e8ff' },
          { label: 'Resolved', value: statusCounts.Resolved || 0, color: '#166534', bg: '#bbf7d0' },
        ]);
        setTrends(t.data.data || []);
        setComplaints(liveComplaints);
      } catch {
        setStatusSummary([]);
        setTrends([]);
        setComplaints([]);
      }
    };

    if (selectedArea !== 'All Areas') {
      refetchData();
    }
  }, [selectedArea]);

  const regionRows = Object.values(
    complaints.reduce((acc: Record<string, { area: string; open: number; inProgress: number; resolved: number }>, complaint) => {
      const area = complaint.district || complaint.location || 'Unknown';
      if (!acc[area]) {
        acc[area] = { area, open: 0, inProgress: 0, resolved: 0 };
      }

      if (complaint.status === 'Resolved') acc[area].resolved += 1;
      else if (complaint.status === 'In Progress') acc[area].inProgress += 1;
      else acc[area].open += 1;

      return acc;
    }, {})
  ).sort((a, b) => (b.open + b.inProgress + b.resolved) - (a.open + a.inProgress + a.resolved));

  const topicCards = trends.slice(0, 4).map((trend: TrendRecord) => ({
    topic: trend._id,
    label: getTopicLabel(trend._id),
    value: trend.count,
    share: complaints.length ? `${Math.round((trend.count / complaints.length) * 100)}% of total` : 'No data yet',
  }));

  const getRangeTotals = () => {
    const now = new Date();
    const filtered = complaints.filter((complaint) => {
      const createdAt = new Date(complaint.createdAt);
      if (chartRange === 'Year') return createdAt.getFullYear() === now.getFullYear();
      if (chartRange === 'Quarter') return createdAt.getFullYear() === selectedYear && Math.floor(createdAt.getMonth() / 3) === Math.floor((now.getMonth()) / 3);
      return createdAt.getFullYear() === selectedYear && createdAt.getMonth() === ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].indexOf(selectedMonth);
    });

    return {
      resolved: formatCompactNumber(filtered.filter((complaint) => complaint.status === 'Resolved').length),
      progress: formatCompactNumber(filtered.filter((complaint) => complaint.status === 'In Progress').length),
      open: formatCompactNumber(filtered.filter((complaint) => complaint.status !== 'Resolved' && complaint.status !== 'In Progress').length),
    };
  };

  const totals = getRangeTotals();

  return (
    <AdminGuard>
      <div style={{ display: 'flex', background: '#f1f5f9', fontFamily: 'Inter, sans-serif' }}>
        <Sidebar onSubmitClick={() => setModalOpen(true)} />

        <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <Header placeholder="Search report, case ID..." />

          <div style={{ padding: '32px 40px 0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
              <h1 style={{ fontSize: '2.2rem', fontWeight: 800, color: '#1e293b' }}>Dashboard</h1>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <div style={{ position: 'relative', width: 240 }}>
                  <Search size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                  <input className="input-premium" style={{ paddingLeft: 40, height: 44 }} placeholder="Search..." />
                </div>
                
                {/* 2026 Modern Area Picker */}
                <div style={{ position: 'relative' }}>
                    <div 
                        onClick={() => { setShowAreaPicker(!showAreaPicker); setShowCalendar(false); }}
                        className="btn-premium secondary" 
                        style={{ height: 44, gap: 12, background: '#fff', cursor: 'pointer', borderColor: showAreaPicker ? '#2563eb' : '#e2e8f0', width: 220 }}
                    >
                        <Landmark size={18} color={showAreaPicker ? '#2563eb' : '#94a3b8'} />
                        <span style={{ fontSize: '0.9rem', fontWeight: 700, color: '#475569', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {selectedArea === 'All Areas' ? `All in ${userDistrict || 'Region'}` : selectedArea}
                        </span>
                        <ChevronDown size={14} color="#64748b" style={{ transform: showAreaPicker ? 'rotate(180deg)' : 'none', transition: '0.2s' }} />
                    </div>

                    {showAreaPicker && (
                        <div style={{ 
                            position: 'absolute', top: '120%', right: 0, width: 280, zIndex: 4000,
                            padding: '16px', background: '#fff', 
                            borderRadius: '20px',
                            boxShadow: 'var(--shadow-premium)',
                            border: '1px solid #e2e8f0'
                        }}>
                             <div style={{ paddingBottom: 12, borderBottom: '1px solid #f1f5f9', marginBottom: 12 }}>
                                <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#94a3b8', letterSpacing: '0.05em', textTransform: 'uppercase' }}>Available Areas</span>
                             </div>
                             
                             <div style={{ display: 'flex', flexDirection: 'column', gap: 4, maxHeight: 300, overflowY: 'auto' }}>
                                 {(() => {
                                   const districtMap = (areaSuggestions.states.find((state) => state.state === userState)?.districts || {}) as Record<string, string[]>;
                                   return ['All Areas', ...(districtMap[userDistrict || ''] || [])];
                                 })().map((area: string) => (
                                     <button 
                                        key={area} 
                                        onClick={() => { 
                                          setSelectedArea(area); 
                                          if (area === 'All Areas') {
                                            sessionStorage.removeItem('selectedLocality');
                                          } else {
                                            sessionStorage.setItem('selectedLocality', area);
                                          }
                                          setShowAreaPicker(false); 
                                        }}
                                        style={{ 
                                            padding: '10px 16px', border: 'none', borderRadius: '12px', fontSize: '0.85rem', fontWeight: 700,
                                            textAlign: 'left', cursor: 'pointer', transition: 'all 0.2s',
                                            background: selectedArea === area ? '#eff6ff' : 'transparent',
                                            color: selectedArea === area ? '#2563eb' : '#475569',
                                        }}
                                        className="hover-item"
                                     >
                                         {area}
                                     </button>
                                 ))}
                             </div>
                        </div>
                    )}
                </div>

                {/* 2026 Modern Month Picker */}
                <div style={{ position: 'relative' }}>
                    <div 
                        onClick={() => setShowCalendar(!showCalendar)}
                        className="btn-premium secondary" 
                        style={{ height: 44, gap: 12, background: '#fff', cursor: 'pointer', borderColor: showCalendar ? '#2563eb' : '#e2e8f0', width: 220 }}
                    >
                        <Calendar size={18} color={showCalendar ? '#2563eb' : '#94a3b8'} />
                        <span style={{ fontSize: '0.9rem', fontWeight: 700, color: '#475569' }}>{selectedMonth} {selectedYear}</span>
                    </div>

                    {showCalendar && (
                        <div style={{ 
                            position: 'absolute', top: '120%', right: 0, width: 280, zIndex: 4000,
                            padding: '24px', background: '#fff', 
                            borderRadius: '20px',
                            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04)',
                            border: '1px solid #e2e8f0',
                            pointerEvents: 'auto'
                        }}
                        onClick={(e) => e.stopPropagation()}
                        >
                             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                                <span style={{ fontSize: '1.2rem', fontWeight: 900, color: '#1e293b' }}>{selectedYear}</span>
                                <div style={{ display: 'flex', gap: 8 }}>
                                    <button onClick={(e) => { e.stopPropagation(); setSelectedYear(prev => prev - 1); }} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', cursor: 'pointer', padding: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <ChevronLeft size={16} color="#64748b" />
                                    </button>
                                    <button onClick={(e) => { e.stopPropagation(); setSelectedYear(prev => prev + 1); }} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', cursor: 'pointer', padding: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <ChevronRight size={16} color="#64748b" />
                                    </button>
                                </div>
                             </div>
                             
                             <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                                 {['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map((m) => {
                                     const short = m.substring(0, 3);
                                     const isActive = m === selectedMonth;
                                     return (
                                         <button 
                                            key={m} 
                                            onClick={(e) => { e.stopPropagation(); setSelectedMonth(m); setShowCalendar(false); }}
                                            style={{ 
                                                padding: '12px 0', border: 'none', borderRadius: '12px', fontSize: '0.85rem', fontWeight: 700,
                                                cursor: 'pointer', transition: 'all 0.2s',
                                                background: isActive ? '#2563eb' : '#f8fafc',
                                                color: isActive ? '#fff' : '#475569',
                                                position: 'relative',
                                                zIndex: 4001,
                                                pointerEvents: 'auto'
                                            }}
                                            onMouseOver={(e) => { if (!isActive) { e.currentTarget.style.background = '#f1f5f9'; e.currentTarget.style.color = '#2563eb'; } }}
                                            onMouseOut={(e) => { if (!isActive) { e.currentTarget.style.background = '#f8fafc'; e.currentTarget.style.color = '#475569'; } }}
                                         >
                                             {short}
                                         </button>
                                     );
                                 })}
                             </div>
                        </div>
                    )}
                </div>
              </div>
            </div>

            {/* Row 1 */}
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(350px, 1fr) 2fr', gap: 32, marginBottom: 32, alignItems: 'stretch' }}>
                <div className="card-premium">
                    <div style={{ padding: '24px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Status wise Summary</h3>
                        <MoreHorizontal size={18} color="#94a3b8" />
                    </div>
                    <div style={{ padding: '24px' }}>
                        <SentimentChart data={statusSummary} loading={loading} />
                    </div>
                </div>

                <div className="card-premium" style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 400, overflow: 'hidden' }}>
                    <div style={{ padding: '24px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Topic wise Summary</h3>
                        <MoreHorizontal size={18} color="#94a3b8" />
                    </div>
                    <div style={{ flex: 1, padding: '28px', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, background: '#f8fafc', overflow: 'hidden' }}>
                        {(topicCards.length ? topicCards : [
                          { topic: 'water', label: 'Water Supply', value: 0, share: 'No data yet' },
                          { topic: 'electricity', label: 'Power Infrastructure', value: 0, share: 'No data yet' },
                          { topic: 'waste_management', label: 'Waste Management', value: 0, share: 'No data yet' },
                          { topic: 'traffic', label: 'Traffic Intelligence', value: 0, share: 'No data yet' },
                        ]).map((card) => {
                          const icon = card.topic === 'water'
                            ? <Droplets size={18} />
                            : card.topic === 'electricity'
                              ? <Zap size={18} />
                              : card.topic === 'waste_management'
                                ? <Trash2 size={18} />
                                : <AlertTriangle size={18} />;

                          const color = card.topic === 'water'
                            ? '#22c55e'
                            : card.topic === 'electricity'
                              ? '#2563eb'
                              : card.topic === 'waste_management'
                                ? '#8b5cf6'
                                : '#ef4444';

                          return (
                            <StatCard
                              key={card.topic}
                              icon={icon}
                              label={card.label}
                              value={formatCompactNumber(card.value)}
                              trend={card.share}
                              trendColor={color}
                              trendSub="live share"
                              color={color}
                            />
                          );
                        })}
                    </div>
                </div>
            </div>

            {/* Row 2 */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.8fr 1.2fr', gap: 32, marginBottom: 32, alignItems: 'stretch' }}>
                <div className="card-premium">
                    <div style={{ padding: '24px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Area wise Complain</h3>
                        <MoreHorizontal size={18} color="#94a3b8" />
                    </div>
                    <div style={{ padding: '0 12px' }}>
                        <RecentFeed rows={regionRows} loading={loading} />
                    </div>
                </div>

                <div className="card-premium" style={{ display: 'flex', flexDirection: 'column', minHeight: 380 }}>
                    <div style={{ padding: '24px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Time to resolve</h3>
                        <MoreHorizontal size={18} color="#94a3b8" />
                    </div>
                    <div style={{ padding: '24px', flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                        <TimeResolveChart complaints={complaints} />
                    </div>
                </div>
            </div>
            {/* Row 3 */}
            <div className="card-premium">
                {/* Card Header & Global Controls */}
                <div style={{ padding: '24px 32px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#1e293b' }}>Month wise Complain Analysis</h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
                        {/* Status Legend */}
                        <div style={{ display: 'flex', gap: 16 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem', fontWeight: 700, color: '#64748b' }}>
                                <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#ef4444' }} /> Open
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem', fontWeight: 700, color: '#64748b' }}>
                                <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#2563eb' }} /> In Progress
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem', fontWeight: 700, color: '#64748b' }}>
                                <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#22c55e' }} /> Resolved
                            </div>
                        </div>
                        <MoreHorizontal size={20} color="#94a3b8" />
                        {/* Time Toggles */}
                        <div style={{ display: 'flex', background: '#fff', border: '1px solid #2563eb', borderRadius: '12px', padding: '1px', overflow: 'hidden' }}>
                            {['Month', 'Quarter', 'Year'].map((range, idx) => {
                                const isActive = chartRange === range;
                                return (
                                    <button 
                                        key={range}
                                        onClick={() => setChartRange(range)}
                                        style={{ 
                                            padding: '8px 24px', borderRadius: '11px', border: 'none', 
                                            background: isActive ? '#2563eb' : 'transparent', 
                                            color: isActive ? '#fff' : '#2563eb', 
                                            fontSize: '0.85rem', fontWeight: 800,
                                            borderLeft: idx !== 0 && !isActive ? '1px solid #2563eb' : 'none',
                                            cursor: 'pointer',
                                            transition: 'all 0.2s'
                                        }}
                                    >
                                        {range}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Card Main Body - Metrics + Chart Pane */}
                <div style={{ padding: '20px 32px 40px', display: 'flex', alignItems: 'flex-start', gap: 40, minHeight: 500, width: '100%' }}>
                    {/* Left Stack - Metrics */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 48, width: 220, flexShrink: 0 }}>
                        <div>
                            <div style={{ fontSize: '3rem', fontWeight: 900, color: '#22c55e', lineHeight: 1 }}>{totals.resolved}</div>
                            <div style={{ fontSize: '1rem', color: '#64748b', fontWeight: 700, marginTop: 4 }}>Total Resolved</div>
                        </div>
                        <div>
                            <div style={{ fontSize: '3rem', fontWeight: 900, color: '#2563eb', lineHeight: 1 }}>{totals.progress}</div>
                            <div style={{ fontSize: '1rem', color: '#64748b', fontWeight: 700, marginTop: 4 }}>Total In Progress</div>
                        </div>
                        <div>
                            <div style={{ fontSize: '3rem', fontWeight: 900, color: '#ef4444', lineHeight: 1 }}>{totals.open}</div>
                            <div style={{ fontSize: '1rem', color: '#64748b', fontWeight: 700, marginTop: 4 }}>Total Open</div>
                        </div>
                    </div>

                    {/* Right Pane - The Visualization Grid */}
                    <div style={{ flex: 1, minWidth: 0, minHeight: 400 }}>
                        <MonthWiseChart timeRange={chartRange} complaints={complaints} selectedYear={selectedYear} />
                    </div>
                </div>
            </div>

          </div>
        </main>

        {modalOpen && <ComplaintModal onClose={() => setModalOpen(false)} onSuccess={() => {}} />}
      </div>
    </AdminGuard>
  );
}
