'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Search, User, ArrowLeft, Filter, Activity } from 'lucide-react';
import Sidebar from '@/components/Sidebar';
import AdminGuard from '@/components/AdminGuard';
import axios from 'axios';
const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1/analytics';

interface Report {
    _id: string;
    text?: string;
    translatedText?: string;
    sentiment: string;
    topic: string;
    region: string;
    location?: string;
    rawPostId?: { name: string };
    name?: string;
}

export default function ReportsLogPage() {
    const router = useRouter();
    const [reports, setReports] = useState<Report[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterTopic, setFilterTopic] = useState('All Topics');
    const [filterRegion, setFilterRegion] = useState('All Regions');
    const [filterSentiment, setFilterSentiment] = useState('All Sentiments');
    const [selectedDistrict, setSelectedDistrict] = useState<string | null>(null);

    useEffect(() => {
        const district = sessionStorage.getItem('selectedDistrict');
        setSelectedDistrict(district);

        const fetchReports = async () => {
            try {
                const { data: res } = await axios.get(`${API}/feed`);
                if (res.success) setReports(res.data);
            } catch (err) {
                setReports([]);
            } finally {
                setLoading(false);
            }
        };
        fetchReports();
    }, []);

    const filteredReports = reports.filter(r => {
        // District restriction filter
        const matchesDistrictLock = !selectedDistrict || (r.region || r.location || '').toLowerCase().includes(selectedDistrict.toLowerCase());
        if (!matchesDistrictLock) return false;

        const matchesSearch = searchQuery === '' ||
            (r.translatedText || r.text || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
            (r.region || r.location || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
            (r.rawPostId?.name || r.name || '').toLowerCase().includes(searchQuery.toLowerCase());

        const matchesTopic = filterTopic === 'All Topics' || (r.topic || '').toLowerCase() === filterTopic.toLowerCase();
        const matchesRegion = filterRegion === 'All Regions' || (r.region || r.location || '').toLowerCase().includes(filterRegion.toLowerCase());
        const matchesSentiment = filterSentiment === 'All Sentiments' || (r.sentiment || '').toLowerCase() === filterSentiment.toLowerCase();

        return matchesSearch && matchesTopic && matchesRegion && matchesSentiment;
    });

    const uniqueTopics = ['All Topics', ...new Set(reports.map(r => r.topic).filter(Boolean))];
    const uniqueRegions = ['All Regions', ...new Set(reports.map(r => r.region || r.location).filter(Boolean))];
    const uniqueSentiments = ['All Sentiments', 'negative', 'neutral', 'positive'];

    return (
        <AdminGuard>
            <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-base)', color: '#F4F4F5' }}>
                <Sidebar onSubmitClick={() => router.push('/submit-complaint')} />

                <main style={{ flex: 1, padding: '40px 4%', overflowY: 'auto' }}>
                    {/* Header Section */}
                    <div className="fade-in-up" style={{ marginBottom: 32 }}>
                        <button
                            onClick={() => router.push('/')}
                            style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.85rem', marginBottom: 16 }}
                        >
                            <ArrowLeft size={14} /> Back to Dashboard
                        </button>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 24 }}>
                            <div style={{ flex: 1 }}>
                                <h1 style={{ fontFamily: 'Outfit', fontWeight: 600, fontSize: '2.2rem', color: '#fff', marginBottom: 4 }}>Central Grievance Command</h1>
                                <p style={{ color: '#94A3B8', fontSize: '1rem' }}>Consolidated oversight for tracking community feedback, strategic analysis, and urban resolution.</p>
                            </div>

                            <div style={{ position: 'relative', width: '100%', maxWidth: 420 }}>
                                <Search size={18} color="#64748B" style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
                                <input
                                    placeholder="Search by keyword, reporter, or city..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    style={{
                                        width: '100%', padding: '14px 16px 14px 48px', borderRadius: 12, background: 'rgba(255,255,255,0.02)',
                                        border: '1px solid rgba(255,255,255,0.08)', color: '#fff', fontSize: '0.95rem', outline: 'none',
                                        boxShadow: '0 4px 20px rgba(0,0,0,0.2)'
                                    }}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Filter Bar */}
                    <div className="glass fade-in-up" style={{ padding: '20px 24px', borderRadius: 16, marginBottom: 24, display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap', background: 'rgba(255,255,255,0.01)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#64748B', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                            <Filter size={16} /> Filters
                        </div>
                        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', flex: 1 }}>
                            <select
                                value={filterTopic}
                                onChange={(e) => setFilterTopic(e.target.value)}
                                style={{ padding: '10px 16px', borderRadius: 10, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', color: '#fff', fontSize: '0.85rem', outline: 'none', cursor: 'pointer', minWidth: 150 }}
                            >
                                {uniqueTopics.map(t => <option key={t} value={t} style={{ background: '#0B0D11' }}>{t}</option>)}
                            </select>
                            <select
                                value={filterRegion}
                                onChange={(e) => setFilterRegion(e.target.value)}
                                style={{ padding: '10px 16px', borderRadius: 10, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', color: '#fff', fontSize: '0.85rem', outline: 'none', cursor: 'pointer', minWidth: 150 }}
                            >
                                {uniqueRegions.map(r => <option key={r} value={r} style={{ background: '#0B0D11' }}>{r}</option>)}
                            </select>
                            <select
                                value={filterSentiment}
                                onChange={(e) => setFilterSentiment(e.target.value)}
                                style={{ padding: '10px 16px', borderRadius: 10, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', color: '#fff', fontSize: '0.85rem', outline: 'none', cursor: 'pointer', minWidth: 150 }}
                            >
                                {uniqueSentiments.map(s => <option key={s} value={s} style={{ background: '#0B0D11' }}>{s}</option>)}
                            </select>
                        </div>
                        <button
                            onClick={() => { setSearchQuery(''); setFilterTopic('All Topics'); setFilterRegion('All Regions'); setFilterSentiment('All Sentiments'); }}
                            style={{ padding: '10px 20px', borderRadius: 10, background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.2)', color: '#EF4444', fontSize: '0.85rem', fontWeight: 700, cursor: 'pointer', transition: '0.2s' }}
                            onMouseOver={(e) => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.15)'}
                            onMouseOut={(e) => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.08)'}
                        >
                            Reset
                        </button>
                    </div>

                    {/* Systematic Data Table */}
                    {loading ? (
                        <div style={{ textAlign: 'center', padding: '100px 0', color: '#3B82F6' }}>Loading Administrative Log...</div>
                    ) : (
                        <div className="glass fade-in-up" style={{ borderRadius: 20, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.05)', boxShadow: '0 10px 40px rgba(0,0,0,0.3)' }}>
                            <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                    <thead style={{ background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                        <tr>
                                            <th style={{ padding: '20px 24px', fontSize: '0.7rem', color: '#64748B', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Date & Time</th>
                                            <th style={{ padding: '20px 24px', fontSize: '0.7rem', color: '#64748B', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Reporter Detail</th>
                                            <th style={{ padding: '20px 24px', fontSize: '0.7rem', color: '#64748B', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Origin</th>
                                            <th style={{ padding: '20px 24px', fontSize: '0.7rem', color: '#64748B', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Issue Category</th>
                                            <th style={{ padding: '20px 24px', fontSize: '0.7rem', color: '#64748B', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Sentiment</th>
                                            <th style={{ padding: '20px 24px', fontSize: '0.7rem', color: '#64748B', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.1em', textAlign: 'right' }}>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredReports.length > 0 ? filteredReports.map((report) => (
                                            <tr key={report._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', transition: 'background 0.2s' }} className="table-row-hover">
                                                <td style={{ padding: '24px 24px', fontSize: '0.85rem', color: '#94A3B8' }}>
                                                    <div style={{ color: '#fff', fontWeight: 500, marginBottom: 2 }}>{new Date(report.createdAt).toLocaleDateString()}</div>
                                                    <div style={{ fontSize: '0.75rem', opacity: 0.6 }}>{new Date(report.createdAt).toLocaleTimeString()}</div>
                                                </td>
                                                <td style={{ padding: '24px 24px' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                                        <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748B' }}>
                                                            <User size={14} />
                                                        </div>
                                                        <div style={{ fontSize: '0.9rem', color: '#fff', fontWeight: 500 }}>{report.rawPostId?.name || report.name || 'Anonymous Citizen'}</div>
                                                    </div>
                                                </td>
                                                <td style={{ padding: '24px 24px' }}>
                                                    <div style={{ fontSize: '0.9rem', color: '#E4E4E7' }}>{report.region || report.location}</div>
                                                    <div style={{ fontSize: '0.7rem', color: '#3B82F6', fontWeight: 800, textTransform: 'uppercase' }}>{report.rawPostId?.source || 'PORTAL'}</div>
                                                </td>
                                                <td style={{ padding: '24px 24px' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                        <Tag size={12} color="#64748B" />
                                                        <span style={{ fontSize: '0.85rem', color: '#fff', textTransform: 'capitalize' }}>{report.topic}</span>
                                                    </div>
                                                </td>
                                                <td style={{ padding: '24px 24px' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                                        <div style={{ width: 8, height: 8, borderRadius: '50%', background: report.sentiment === 'negative' ? '#EF4444' : report.sentiment === 'positive' ? '#10B981' : '#F59E0B', boxShadow: `0 0 10px ${report.sentiment === 'negative' ? 'rgba(239, 68, 68, 0.4)' : 'rgba(16, 185, 129, 0.4)'}` }} />
                                                        <span style={{ fontSize: '0.75rem', color: report.sentiment === 'negative' ? '#EF4444' : report.sentiment === 'positive' ? '#10B981' : '#F59E0B', fontWeight: 800, textTransform: 'uppercase' }}>
                                                            {report.sentiment}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td style={{ padding: '24px 24px', textAlign: 'right' }}>
                                                    <button
                                                        onClick={() => router.push(`/complaint/${report.rawPostId?._id || report.rawPostId}`)}
                                                        className="glass-hover"
                                                        style={{
                                                            padding: '10px 18px', fontSize: '0.8rem', borderRadius: 10, border: '1px solid rgba(59, 130, 246, 0.3)',
                                                            display: 'inline-flex', alignItems: 'center', gap: 8, color: '#3B82F6', background: 'rgba(59, 130, 246, 0.04)',
                                                            cursor: 'pointer', transition: '0.3s', fontWeight: 600
                                                        }}
                                                    >
                                                        Review Detail <Activity size={14} />
                                                    </button>
                                                </td>
                                            </tr>
                                        )) : (
                                            <tr>
                                                <td colSpan={6} style={{ padding: '80px 0', textAlign: 'center', color: '#64748B', fontFamily: 'Outfit' }}>
                                                    <div style={{ fontSize: '1.2rem', marginBottom: 8 }}>No matches found</div>
                                                    <div style={{ fontSize: '0.9rem' }}>Try adjusting your administrative filters.</div>
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </main>

                <style dangerouslySetInnerHTML={{
                    __html: `
                    .table-row-hover:hover { background: rgba(255,255,255,0.02); }
                    select option { background: #0B0D11; color: #fff; }
                ` }} />
            </div>
        </AdminGuard>
    );
}
