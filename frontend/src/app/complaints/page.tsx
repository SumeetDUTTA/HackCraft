'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import axios from 'axios';
import { Search, Calendar, ChevronLeft, ChevronRight, MapPin, ShieldCheck, AlertTriangle } from 'lucide-react';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import AdminGuard from '@/components/AdminGuard';
import { API_BASE } from '@/lib/api';
import { ComplaintRecord, STATUS_COLORS, formatDate, formatCompactNumber, getTopicLabel } from '@/lib/complaints';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export default function ComplaintsPage() {
    const [complaints, setComplaints] = useState<ComplaintRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'Pending' | 'In Progress' | 'Resolved' | 'Reopen'>('Pending');
    const [verificationFilter, setVerificationFilter] = useState<'All' | 'Verified' | 'Needs Review'>('All');
    const [search, setSearch] = useState('');
    const [selectedMonth, setSelectedMonth] = useState(new Date().toLocaleString('en-US', { month: 'long' }));
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const [showCalendar, setShowCalendar] = useState(false);

    useEffect(() => {
        const selectedState = sessionStorage.getItem('selectedState');
        const selectedDistrict = sessionStorage.getItem('selectedDistrict');

        const fetchComplaints = async () => {
            try {
                const { data } = await axios.get(`${API_BASE}/complaints`, {
                    params: {
                        state: selectedState,
                        district: selectedDistrict,
                    },
                });
                setComplaints(data.data || []);
            } catch {
                setComplaints([]);
            } finally {
                setLoading(false);
            }
        };

        fetchComplaints();
    }, []);

    const monthIndex = MONTHS.indexOf(selectedMonth);

    const baseFiltered = useMemo(() => complaints.filter((complaint) => {
        const createdAt = new Date(complaint.createdAt);
        const matchesMonth = monthIndex < 0 || (createdAt.getMonth() === monthIndex && createdAt.getFullYear() === selectedYear);
        const matchesVerification = verificationFilter === 'All'
            || (verificationFilter === 'Verified' && complaint.isVerified)
            || (verificationFilter === 'Needs Review' && !complaint.isVerified);
        const query = search.trim().toLowerCase();
        const matchesSearch = !query
            || complaint.id.toLowerCase().includes(query)
            || complaint.text.toLowerCase().includes(query)
            || complaint.location.toLowerCase().includes(query)
            || complaint.name.toLowerCase().includes(query)
            || complaint.topic.toLowerCase().includes(query);

        return matchesMonth && matchesVerification && matchesSearch;
    }), [complaints, monthIndex, search, selectedYear, verificationFilter]);

    const filteredComplaints = baseFiltered.filter((complaint) => complaint.status === activeTab);

    const counts = {
        Pending: baseFiltered.filter((complaint) => complaint.status === 'Pending').length,
        'In Progress': baseFiltered.filter((complaint) => complaint.status === 'In Progress').length,
        Resolved: baseFiltered.filter((complaint) => complaint.status === 'Resolved').length,
        Reopen: baseFiltered.filter((complaint) => complaint.status === 'Reopen').length,
    };

    return (
        <AdminGuard>
            <div style={{ display: 'flex', background: '#f1f5f9', minHeight: '100vh', fontFamily: 'Inter, sans-serif' }}>
                <Sidebar onSubmitClick={() => {}} />

                <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <Header placeholder="Search report, case ID..." />

                    <div style={{ padding: '32px 40px 48px' }}>
                        <div style={{ marginBottom: 32 }}>
                            <h1 style={{ fontSize: '2.5rem', fontWeight: 900, color: '#1e293b', marginBottom: 24 }}>Complaint Lists</h1>

                            <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 24, flexWrap: 'wrap' }}>
                                <div style={{ position: 'relative', width: 280 }}>
                                    <Search size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                                    <input
                                        className="input-premium"
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        style={{ paddingLeft: 40, height: 48, background: '#fff' }}
                                        placeholder="Search complaints..."
                                    />
                                </div>

                                <div style={{ position: 'relative' }}>
                                    <div
                                        onClick={() => setShowCalendar(!showCalendar)}
                                        className="btn-premium secondary"
                                        style={{ height: 48, gap: 12, background: '#fff', cursor: 'pointer', borderColor: showCalendar ? '#2563eb' : '#e2e8f0', width: 220 }}
                                    >
                                        <Calendar size={18} color={showCalendar ? '#2563eb' : '#94a3b8'} />
                                        <span style={{ fontSize: '0.9rem', fontWeight: 700, color: '#475569' }}>{selectedMonth} {selectedYear}</span>
                                    </div>

                                    {showCalendar && (
                                        <div style={{ position: 'absolute', top: '120%', left: 0, width: 320, zIndex: 4000, padding: '24px', background: '#fff', borderRadius: '24px', border: '1px solid #e2e8f0', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.15)' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, padding: '0 8px' }}>
                                                <button onClick={() => setSelectedYear((prev) => prev - 1)} style={{ background: '#f1f5f9', border: 'none', padding: 8, borderRadius: 10, cursor: 'pointer', color: '#64748b' }}>
                                                    <ChevronLeft size={18} />
                                                </button>
                                                <span style={{ fontSize: '1.1rem', fontWeight: 900, color: '#1e293b' }}>{selectedYear}</span>
                                                <button onClick={() => setSelectedYear((prev) => prev + 1)} style={{ background: '#f1f5f9', border: 'none', padding: 8, borderRadius: 10, cursor: 'pointer', color: '#64748b' }}>
                                                    <ChevronRight size={18} />
                                                </button>
                                            </div>

                                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                                                {MONTHS.map((month) => (
                                                    <button
                                                        key={month}
                                                        onClick={() => { setSelectedMonth(month); setShowCalendar(false); }}
                                                        style={{
                                                            padding: '10px 0', border: 'none', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 700,
                                                            cursor: 'pointer', background: selectedMonth === month ? '#2563eb' : '#f8fafc',
                                                            color: selectedMonth === month ? '#fff' : '#475569'
                                                        }}
                                                    >
                                                        {month.slice(0, 3)}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div style={{ display: 'flex', background: '#fff', borderRadius: 14, border: '1px solid #e2e8f0', padding: 4, gap: 4 }}>
                                    {(['All', 'Verified', 'Needs Review'] as const).map((option) => (
                                        <button
                                            key={option}
                                            onClick={() => setVerificationFilter(option)}
                                            style={{
                                                padding: '8px 18px', borderRadius: 10, border: 'none', fontSize: '0.85rem', fontWeight: 800, cursor: 'pointer',
                                                background: verificationFilter === option ? '#2563eb' : 'transparent',
                                                color: verificationFilter === option ? '#fff' : '#64748b', transition: 'all 0.2s'
                                            }}
                                        >
                                            {option}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: 32, borderBottom: '2px solid #e2e8f0', marginBottom: 24, flexWrap: 'wrap' }}>
                            {(['Pending', 'In Progress', 'Resolved', 'Reopen'] as const).map((label) => (
                                <div key={label} onClick={() => setActiveTab(label)} style={{ padding: '16px 8px', cursor: 'pointer', position: 'relative', fontSize: '1.2rem', fontWeight: 900, color: activeTab === label ? '#2563eb' : '#64748b', display: 'flex', alignItems: 'center', gap: 10 }}>
                                    {label}
                                    <span style={{ fontSize: '0.8rem', padding: '2px 10px', borderRadius: 20, background: activeTab === label ? '#2563eb' : '#cbd5e1', color: '#fff' }}>{formatCompactNumber(counts[label])}</span>
                                    {activeTab === label && <div style={{ position: 'absolute', bottom: -2, left: 0, right: 0, height: 4, background: '#2563eb', borderRadius: '4px 4px 0 0' }} />}
                                </div>
                            ))}
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                            {loading ? (
                                <div style={{ padding: 80, textAlign: 'center', background: '#fff', borderRadius: 24, border: '2px dashed #e2e8f0', color: '#64748b', fontWeight: 700 }}>Loading live complaints...</div>
                            ) : filteredComplaints.length > 0 ? filteredComplaints.map((item) => (
                                <Link key={item.id} href={`/complaints/${item.id}`} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
                                    <div className="card-premium" style={{ padding: 32, cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, gap: 16, flexWrap: 'wrap' }}>
                                            <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                                                <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#1e293b', background: '#f1f5f9', padding: '6px 12px', borderRadius: 8 }}>{item.id.slice(-10)}</span>
                                                <span style={{ fontSize: '0.75rem', fontWeight: 900, padding: '6px 16px', borderRadius: 20, background: STATUS_COLORS[item.status], color: '#fff' }}>{item.status.toUpperCase()}</span>
                                                <span style={{ fontSize: '0.75rem', fontWeight: 900, padding: '6px 16px', borderRadius: 20, background: item.isVerified ? '#dcfce7' : '#fee2e2', color: item.isVerified ? '#166534' : '#b91c1c' }}>
                                                    {item.isVerified ? 'Verified' : 'Needs Review'}
                                                </span>
                                            </div>
                                            <div style={{ textAlign: 'right', fontSize: '0.8rem', color: '#94a3b8', fontWeight: 700 }}>
                                                <div>Created: {formatDate(item.createdAt)}</div>
                                                <div>Last Update: {formatDate(item.updatedAt)}</div>
                                            </div>
                                        </div>

                                        <div style={{ marginBottom: 24 }}>
                                            <h2 style={{ fontSize: '1.6rem', fontWeight: 900, color: '#1e293b', marginBottom: 10 }}>{getTopicLabel(item.topic)}</h2>
                                            <p style={{ fontSize: '1rem', color: '#64748b', lineHeight: 1.6 }}>{item.text}</p>
                                        </div>

                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 20, borderTop: '1px solid #f1f5f9', paddingTop: 24 }}>
                                            <div>
                                                <div style={{ fontSize: '0.75rem', fontWeight: 900, color: '#94a3b8', marginBottom: 8, textTransform: 'uppercase' }}>Reporter</div>
                                                <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#1e293b' }}>{item.name}</div>
                                            </div>
                                            <div>
                                                <div style={{ fontSize: '0.75rem', fontWeight: 900, color: '#94a3b8', marginBottom: 8, textTransform: 'uppercase' }}>Location</div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#2563eb', fontWeight: 800 }}>
                                                    <MapPin size={14} /> {item.location}
                                                </div>
                                            </div>
                                            <div>
                                                <div style={{ fontSize: '0.75rem', fontWeight: 900, color: '#94a3b8', marginBottom: 8, textTransform: 'uppercase' }}>Analysis</div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: item.isVerified ? '#166534' : '#b91c1c', fontWeight: 800 }}>
                                                    {item.isVerified ? <ShieldCheck size={14} /> : <AlertTriangle size={14} />}
                                                    {Math.round(item.confidence * 100)}% confidence
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            )) : (
                                <div style={{ padding: 80, textAlign: 'center', background: '#fff', borderRadius: 24, border: '2px dashed #e2e8f0' }}>
                                    <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#94a3b8' }}>No complaints found for the selected filters.</div>
                                </div>
                            )}
                        </div>
                    </div>
                </main>
            </div>
        </AdminGuard>
    );
}
