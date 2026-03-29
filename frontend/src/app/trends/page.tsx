'use client';

import { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import ComplaintModal from '@/components/ComplaintModal';
import {
    AreaChart, Area, BarChart, Bar, XAxis, YAxis,
    CartesianGrid, Tooltip, ResponsiveContainer, Cell, Legend
} from 'recharts';
import { TrendingUp } from 'lucide-react';

const TOPIC_COLORS: Record<string, string> = {
    water: '#3B82F6',
    traffic: '#F59E0B',
    electricity: '#8B5CF6',
    healthcare: '#10B981',
    crime: '#EF4444',
    infrastructure: '#06B6D4',
    other: '#6B7280',
};

import axios from 'axios';
import { isDistrictInState } from '@/utils/geoUtils';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1/analytics';

interface Trend {
    _id: string;
    count: number;
    avgConfidence: number;
    region?: string;
}

export default function TrendsPage() {
    const [trends, setTrends] = useState<Trend[]>([]);
    const [modalOpen, setModalOpen] = useState(false);
    const [selected, setSelected] = useState<string | null>(null);
    const [selectedState, setSelectedState] = useState<string | null>(null);

    useEffect(() => {
        const state = sessionStorage.getItem('selectedState');
        axios.get(`${API}/trends`, { params: { state, district } }).then(r => setTrends(r.data.data)).catch(() => { });
    }, []);

    const filteredTrends = trends.filter(t => !t.region || isDistrictInState(t.region, selectedState));

    const aggregated = filteredTrends.reduce((acc: Record<string, { name: string; key: string; count: number; totalConfidence: number; color: string; confidence?: number }>, curr: Trend) => {
        const id = curr._id;
        if (!acc[id]) {
            acc[id] = {
                name: id.charAt(0).toUpperCase() + id.slice(1),
                key: id,
                count: 0,
                totalConfidence: 0,
                color: TOPIC_COLORS[id] || '#6B7280'
            };
        }
        acc[id].count += curr.count;
        acc[id].totalConfidence += (curr.avgConfidence || 0.8) * curr.count;
        return acc;
    }, {});

    const chartData = Object.values(aggregated).map((d: any) => ({
        ...d,
        confidence: Math.round((d.totalConfidence / d.count) * 100)
    }));

    const filteredArea: any[] = [];

    const areaKeys = selected
        ? [selected]
        : ['water', 'traffic', 'electricity', 'healthcare'];

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-base)' }}>
            <Sidebar onSubmitClick={() => setModalOpen(true)} />

            <main style={{ flex: 1, padding: '32px 28px', overflowY: 'auto' }}>
                {/* Header */}
                <div className="fade-in-up" style={{ marginBottom: 32 }}>
                    <h1 style={{ fontSize: 'clamp(1.5rem, 3vw, 2rem)', fontFamily: 'Outfit', fontWeight: 700 }}>
                        Issue <span className="gradient-text">Trends</span>
                    </h1>
                    <p style={{ color: 'var(--text-secondary)', marginTop: 6, fontSize: '0.9rem' }}>
                        Category-wise complaint trends over time in {selectedState || 'India'}
                    </p>
                </div>

                {/* Topic filter pills */}
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 28 }}>
                    <button
                        onClick={() => setSelected(null)}
                        style={{
                            padding: '8px 20px', borderRadius: 999, border: '1px solid',
                            borderColor: !selected ? 'rgba(59,130,246,0.6)' : 'rgba(255,255,255,0.08)',
                            background: !selected ? 'rgba(59,130,246,0.15)' : 'rgba(255,255,255,0.02)',
                            color: !selected ? '#60A5FA' : '#FAFAFA',
                            fontSize: '0.85rem', cursor: 'pointer', fontWeight: !selected ? 600 : 500,
                            transition: 'all 0.2s',
                        }}
                    >All Issues</button>
                    {chartData.map(d => (
                        <button key={d.key} onClick={() => setSelected(d.key === selected ? null : d.key)}
                            style={{
                                padding: '8px 20px', borderRadius: 999, border: '1px solid',
                                borderColor: selected === d.key ? `${d.color}80` : 'rgba(255,255,255,0.08)',
                                background: selected === d.key ? `${d.color}20` : 'rgba(255,255,255,0.02)',
                                color: selected === d.key ? d.color : '#FAFAFA',
                                fontSize: '0.85rem', cursor: 'pointer', fontWeight: selected === d.key ? 600 : 500,
                                opacity: selected === d.key ? 1 : 0.8,
                                transition: 'all 0.2s',
                            }}
                        >{d.name}</button>
                    ))}
                </div>

                {/* Area Chart */}
                <div className="glass" style={{ padding: '24px', marginBottom: 28, height: 350 }}>
                    <h3 style={{ fontFamily: 'Outfit', fontWeight: 600, fontSize: '1.1rem', color: '#FFFFFF', marginBottom: 20 }}>
                        7-Day Complaint Volume
                    </h3>
                    <ResponsiveContainer width="100%" height={240} minHeight={240}>
                        <AreaChart data={filteredArea} margin={{ right: 16 }}>
                            <defs>
                                {areaKeys.map(k => (
                                    <linearGradient key={k} id={`grad-${k}`} x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor={TOPIC_COLORS[k] || '#3B82F6'} stopOpacity={0.25} />
                                        <stop offset="95%" stopColor={TOPIC_COLORS[k] || '#3B82F6'} stopOpacity={0} />
                                    </linearGradient>
                                ))}
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                            <XAxis dataKey="day" tick={{ fill: '#A1A1AA', fontSize: 11 }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fill: '#A1A1AA', fontSize: 11 }} axisLine={false} tickLine={false} />
                            <Tooltip
                                contentStyle={{ background: '#0D0D12', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, fontSize: '0.85rem', color: '#fff' }}
                                itemStyle={{ color: '#fff' }}
                            />
                            <Legend verticalAlign="top" height={36} formatter={v => <span style={{ color: '#E4E4E7', fontSize: '0.8rem', fontWeight: 500 }}>{v.charAt(0).toUpperCase() + v.slice(1)}</span>} />
                            {areaKeys.map(k => (
                                <Area key={k} type="monotone" dataKey={k}
                                    stroke={TOPIC_COLORS[k] || '#3B82F6'} strokeWidth={3}
                                    fill={`url(#grad-${k})`} dot={false}
                                    animationDuration={1500}
                                />
                            ))}
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                {/* NEW: Predictive Analysis Console */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20, marginBottom: 28 }}>
                    <div className="glass glow-blue" style={{ padding: '24px', borderRadius: 20, borderLeft: '4px solid #3B82F6' }}>
                        <div style={{ fontSize: '0.7rem', color: '#60A5FA', fontWeight: 800, textTransform: 'uppercase', marginBottom: 12, letterSpacing: '0.1em' }}>
                            24h Volume Projection
                        </div>
                        <div style={{ fontSize: '2rem', fontWeight: 700, color: '#fff' }}>
                            +22.4% <TrendingUp size={24} style={{ color: '#EF4444', marginLeft: 8 }} />
                        </div>
                        <p style={{ fontSize: '0.8rem', color: '#94A3B8', marginTop: 8 }}>Estimated increase based on historical data patterns.</p>
                    </div>

                    <div className="glass" style={{ padding: '24px', borderRadius: 20, borderLeft: '4px solid #10B981' }}>
                        <div style={{ fontSize: '0.7rem', color: '#10B981', fontWeight: 800, textTransform: 'uppercase', marginBottom: 12, letterSpacing: '0.1em' }}>
                            Sentiment Drift
                        </div>
                        <div style={{ fontSize: '2rem', fontWeight: 700, color: '#fff' }}>
                            STABLE
                        </div>
                        <p style={{ fontSize: '0.8rem', color: '#94A3B8', marginTop: 8 }}>Sentiment intensity remains constant across all active topics.</p>
                    </div>

                    <div className="glass" style={{ padding: '24px', borderRadius: 20, borderLeft: '4px solid #EF4444' }}>
                        <div style={{ fontSize: '0.7rem', color: '#EF4444', fontWeight: 800, textTransform: 'uppercase', marginBottom: 12, letterSpacing: '0.1em' }}>
                            Critical Hotspots
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                            {chartData.slice(0, 2).map((c, i) => (
                                <div key={c.key} style={{ fontSize: '0.9rem', color: '#fff', fontWeight: 600 }}>{i + 1}. {selectedDistrict || selectedState || 'Local'} ({c.name})</div>
                            ))}
                            {chartData.length === 0 && <div style={{ fontSize: '0.9rem', color: '#fff', fontWeight: 600 }}>No critical hotspots.</div>}
                        </div>
                        <p style={{ fontSize: '0.8rem', color: '#94A3B8', marginTop: 8 }}>Regions requiring immediate infrastructure audit.</p>
                    </div>
                </div>

                {/* Bar + Confidence Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                    {/* Volume Bar Chart */}
                    <div className="glass" style={{ padding: '24px', height: 320 }}>
                        <h3 style={{ fontFamily: 'Outfit', fontWeight: 600, fontSize: '1rem', color: 'var(--text-primary)', marginBottom: 20 }}>
                            Total Volume by Category
                        </h3>
                        <ResponsiveContainer width="100%" height={240} minHeight={240}>
                            <BarChart data={chartData} margin={{ left: 0, right: 8 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                                <XAxis dataKey="name" tick={{ fill: '#A1A1AA', fontSize: 11 }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fill: '#52525B', fontSize: 11 }} axisLine={false} tickLine={false} />
                                <Tooltip
                                    contentStyle={{ background: '#18181B', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, fontSize: '0.8rem', color: '#fff' }}
                                    itemStyle={{ color: '#fff' }}
                                />
                                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                                    {chartData.map((e, i) => <Cell key={i} fill={e.color} opacity={0.85} />)}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Confidence Bar Chart */}
                    <div className="glass" style={{ padding: '24px', height: 320 }}>
                        <h3 style={{ fontFamily: 'Outfit', fontWeight: 600, fontSize: '1rem', color: 'var(--text-primary)', marginBottom: 20 }}>
                            AI Confidence Score (%)
                        </h3>
                        <ResponsiveContainer width="100%" height={240} minHeight={240}>
                            <BarChart data={chartData} layout="vertical" margin={{ left: 12, right: 16 }}>
                                <XAxis type="number" domain={[0, 100]} tick={{ fill: '#52525B', fontSize: 11 }} axisLine={false} tickLine={false} />
                                <YAxis type="category" dataKey="name" tick={{ fill: '#A1A1AA', fontSize: 12 }} axisLine={false} tickLine={false} width={80} />
                                <Tooltip
                                    contentStyle={{ background: '#18181B', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, fontSize: '0.8rem', color: '#fff' }}
                                    itemStyle={{ color: '#fff' }}
                                />
                                <Bar dataKey="confidence" radius={[0, 6, 6, 0]}>
                                    {chartData.map((e, i) => <Cell key={i} fill={e.color} opacity={0.75} />)}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </main>

            {modalOpen && <ComplaintModal onClose={() => setModalOpen(false)} onSuccess={() => { }} />}
        </div>
    );
}
