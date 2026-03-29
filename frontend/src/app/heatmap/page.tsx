'use client';

import { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import ComplaintModal from '@/components/ComplaintModal';
import { MapPin, TrendingUp, Activity } from 'lucide-react';
import axios from 'axios';
import { isDistrictInState } from '@/utils/geoUtils';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1/analytics';

const TOPIC_COLORS: Record<string, string> = {
    water: '#3B82F6',
    traffic: '#F59E0B',
    electricity: '#8B5CF6',
    healthcare: '#10B981',
    crime: '#EF4444',
    other: '#6B7280',
};

// Aggregate by region
function aggregateByRegion(data: any[]) {
    const map: Record<string, { total: number; top: string }> = {};
    data.forEach(d => {
        const { region, topic } = d._id;
        if (!map[region]) map[region] = { total: 0, top: topic };
        map[region].total += d.count;
        if (d.count > (map[region]?.total || 0)) map[region].top = topic;
    });
    return Object.entries(map).map(([region, v]) => ({ region, ...v })).sort((a, b) => b.total - a.total);
}

// Aggregate by topic for each region → matrix
function buildMatrix(data: any[]) {
    const regions = [...new Set(data.map(d => d._id.region))];
    const topics = [...new Set(data.map(d => d._id.topic))];
    return { regions, topics, data };
}

interface HeatmapData {
    _id: { region: string; topic: string; sentiment: string };
    count: number;
}

export default function HeatmapPage() {
    const [raw, setRaw] = useState<HeatmapData[]>([]);
    const [modalOpen, setModalOpen] = useState(false);
    const [mounted, setMounted] = useState(false);
    const [selectedState, setSelectedState] = useState<string | null>(null);

    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => {
        setMounted(true);
    }, []);

    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => {
        const state = sessionStorage.getItem('selectedState');
        const district = sessionStorage.getItem('selectedDistrict');
        setSelectedState(state);
        setSelectedDistrict(district);
        axios.get(`${API}/heatmap`, { params: { state } }).then(r => { if (r.data.data?.length) setRaw(r.data.data); }).catch(() => { });
    }, []);

    const filteredRaw = raw.filter(d => isDistrictInState(d._id.region, selectedState));

    const byRegion = aggregateByRegion(filteredRaw);
    const { regions, topics } = buildMatrix(filteredRaw);

    const getCellCount = (region: string, topic: string) => {
        const found = filteredRaw.find(d => d._id.region === region && d._id.topic === topic);
        return found?.count || 0;
    };

    const maxCount = Math.max(...filteredRaw.map(d => d.count), 1);

    if (!mounted) return <div style={{ minHeight: '100vh', background: 'var(--bg-base)' }} />;

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-base)' }}>
            <Sidebar onSubmitClick={() => setModalOpen(true)} />

            <main style={{ flex: 1, padding: '32px 28px', overflowY: 'auto' }}>
                <div className="fade-in-up" style={{ marginBottom: 32 }}>
                    <h1 style={{ fontSize: 'clamp(1.5rem, 3vw, 2rem)', fontFamily: 'Outfit', fontWeight: 700 }}>
                        Regional <span className="gradient-text">Heatmap</span>
                    </h1>
                    <p style={{ color: 'var(--text-secondary)', marginTop: 6, fontSize: '0.9rem' }}>
                        Geographic distribution of complaints across {selectedState || 'India'}
                    </p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: 20, marginBottom: 20 }}>
                    {/* Regional Leaderboard */}
                    <div className="glass" style={{ padding: '24px' }}>
                        <h3 style={{ fontFamily: 'Outfit', fontWeight: 600, fontSize: '1rem', color: 'var(--text-primary)', marginBottom: 20 }}>
                            Top Regions by Complaints
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                            {byRegion.map((r, i) => {
                                const pct = Math.round((r.total / (byRegion[0].total || 1)) * 100);
                                const color = TOPIC_COLORS[r.top] || '#6B7280';
                                return (
                                    <div key={r.region} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                        <span style={{ width: 22, textAlign: 'right', fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                                            #{i + 1}
                                        </span>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                                                <span style={{ fontSize: '0.82rem', color: 'var(--text-primary)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 5 }}>
                                                    <MapPin size={11} color={color} /> {r.region}
                                                </span>
                                                <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', flexShrink: 0, paddingTop: 2 }}>
                                                    {r.total}
                                                </span>
                                            </div>
                                            <div style={{ height: 5, borderRadius: 999, background: 'var(--bg-elevated)', overflow: 'hidden' }}>
                                                <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 999, opacity: 0.8, transition: 'width 0.8s ease' }} />
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Matrix Heatmap */}
                    <div className="glass" style={{ padding: '24px', overflowX: 'auto' }}>
                        <h3 style={{ fontFamily: 'Outfit', fontWeight: 600, fontSize: '1rem', color: 'var(--text-primary)', marginBottom: 20 }}>
                            Region × Topic Matrix
                        </h3>
                        <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '4px' }}>
                            <thead>
                                <tr>
                                    <th style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', textAlign: 'left', paddingBottom: 8, width: 100 }}>Region</th>
                                    {topics.map(t => (
                                        <th key={t} style={{ fontSize: '0.7rem', color: TOPIC_COLORS[t] || 'var(--text-muted)', textAlign: 'center', paddingBottom: 8, textTransform: 'capitalize', fontWeight: 600, minWidth: 70 }}>
                                            {t}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {regions.map(region => (
                                    <tr key={region}>
                                        <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500, paddingRight: 8 }}>{region}</td>
                                        {topics.map(topic => {
                                            const count = getCellCount(region, topic);
                                            const intensity = count > 0 ? count / maxCount : 0;
                                            const color = TOPIC_COLORS[topic] || '#6B7280';
                                            return (
                                                <td key={topic} title={`${region} · ${topic}: ${count}`}
                                                    style={{
                                                        textAlign: 'center',
                                                        padding: '8px 4px',
                                                        borderRadius: 6,
                                                        background: count > 0 ? `${color}${Math.round(intensity * 55 + 10).toString(16).padStart(2, '0')}` : 'var(--bg-elevated)',
                                                        border: `1px solid ${count > 0 ? color + '25' : 'transparent'}`,
                                                        cursor: 'default',
                                                        transition: 'transform 0.15s',
                                                    }}
                                                    onMouseEnter={e => { if (count > 0) e.currentTarget.style.transform = 'scale(1.12)'; }}
                                                    onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; }}
                                                >
                                                    <span style={{ fontSize: '0.75rem', color: count > 0 ? color : 'var(--text-muted)', fontWeight: count > 0 ? 600 : 400 }}>
                                                        {count > 0 ? count : '—'}
                                                    </span>
                                                </td>
                                            );
                                        })}
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {/* Legend */}
                        <div style={{ display: 'flex', gap: 16, marginTop: 20, flexWrap: 'wrap' }}>
                            {topics.map(t => (
                                <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                                    <div style={{ width: 10, height: 10, borderRadius: 3, background: TOPIC_COLORS[t] || '#6B7280' }} />
                                    <span style={{ fontSize: '0.72rem', color: '#FFFFFF', textTransform: 'uppercase', letterSpacing: '0.06em', opacity: 0.7 }}>{t}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* NEW: Strategic Hotspot Index */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24, marginBottom: 32 }}>
                    <div className="glass glow-blue" style={{ padding: '32px', borderRadius: 24, borderTop: '4px solid #3B82F6' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20, color: '#60A5FA', fontSize: '0.8rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                            <Activity size={18} /> Strategic Hotspot Index
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                            {byRegion.slice(0, 2).map((r, i) => (
                                <div key={r.region} style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', borderRadius: 16, border: '1px solid rgba(255,255,255,0.05)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                                        <span style={{ color: '#fff', fontSize: '0.9rem', fontWeight: 600 }}>{r.region}</span>
                                        <span style={{ color: i === 0 ? '#EF4444' : '#F59E0B', fontWeight: 800, fontSize: '0.8rem' }}>RISK: {(9.0 - i * 1.5).toFixed(1)} / 10</span>
                                    </div>
                                    <p style={{ fontSize: '0.75rem', color: '#94A3B8' }}>{i === 0 ? 'High density of category-specific cues with localized sentiment spike. Priority area for audit.' : 'Moderate volume of reports. Sentiment remains stable but requires monitoring.'}</p>
                                </div>
                            ))}
                            {byRegion.length === 0 && <p style={{ color: '#94A3B8', fontSize: '0.8rem' }}>No hotspots detected in {selectedState || 'current region'}.</p>}
                        </div>
                    </div>
                </div>

                {/* Summary Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 14 }}>
                    {byRegion.slice(0, 6).map(r => (
                        <div key={r.region} className="glass glass-hover" style={{ padding: '16px 18px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                                <span style={{ fontSize: '0.75rem', color: '#FFFFFF', textTransform: 'uppercase', letterSpacing: '0.05em', opacity: 0.8 }}>{r.region}</span>
                                <TrendingUp size={13} color={TOPIC_COLORS[r.top] || '#6B7280'} />
                            </div>
                            <div style={{ fontFamily: 'Outfit', fontSize: '1.6rem', fontWeight: 700, color: 'var(--text-primary)' }}>{r.total}</div>
                            <div style={{ fontSize: '0.72rem', color: TOPIC_COLORS[r.top] || 'var(--text-muted)', marginTop: 3, textTransform: 'capitalize' }}>
                                Top: {r.top}
                            </div>
                        </div>
                    ))}
                </div>
            </main>

            {modalOpen && <ComplaintModal onClose={() => setModalOpen(false)} onSuccess={() => { }} />}
        </div>
    );
}
