'use client';

import { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import ComplaintModal from '@/components/ComplaintModal';
import { AlertTriangle, Zap, Info, CheckCircle2, BellOff, Filter } from 'lucide-react';
import axios from 'axios';
const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1/analytics';

const SEV_CONFIG: Record<string, { color: string; bg: string; border: string; icon: JSX.Element; label: string }> = {
    critical: { color: '#FCA5A5', bg: 'rgba(239,68,68,0.08)', border: 'rgba(239,68,68,0.25)', icon: <Zap size={15} />, label: 'Critical' },
    high: { color: '#F59E0B', bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.25)', icon: <AlertTriangle size={15} />, label: 'High' },
    medium: { color: '#60A5FA', bg: 'rgba(59,130,246,0.08)', border: 'rgba(59,130,246,0.2)', icon: <Info size={15} />, label: 'Medium' },
    low: { color: '#A1A1AA', bg: 'rgba(161,161,170,0.06)', border: 'rgba(161,161,170,0.15)', icon: <Info size={15} />, label: 'Low' },
};

function timeAgo(iso: string) {
    const diff = (Date.now() - new Date(iso).getTime()) / 1000;
    if (diff < 60) return `${Math.round(diff)}s ago`;
    if (diff < 3600) return `${Math.round(diff / 60)}m ago`;
    return `${Math.round(diff / 3600)}h ago`;
}

interface Alert {
    _id: string;
    region: string;
    topic: string;
    severity: 'critical' | 'high' | 'medium' | 'low';
    message: string;
    isActive: boolean;
    createdAt?: string;
}

export default function AlertsPage() {
    const [alerts, setAlerts] = useState<Alert[]>([]);
    const [filter, setFilter] = useState<string>('all');
    const [modalOpen, setModalOpen] = useState(false);
    const [selectedState, setSelectedState] = useState<string | null>(null);

    useEffect(() => {
        const state = sessionStorage.getItem('selectedState');
        const district = sessionStorage.getItem('selectedDistrict');
        if (state) setSelectedState(state);

        axios.get(`${API}/alerts`, { params: { state, district } }).then(r => {
            if (r.data.data?.length) setAlerts(r.data.data);
        }).catch(() => { });
        const iv = setInterval(() => {
            axios.get(`${API}/alerts`, { params: { state, district } }).then(r => { if (r.data.data?.length) setAlerts(r.data.data); }).catch(() => { });
        }, 15000);
        return () => clearInterval(iv);
    }, []);

    const severities = ['all', 'critical', 'high', 'medium', 'low'];
    const filtered = alerts.filter(a =>
        (!selectedState || (a.region || '').toLowerCase().includes(selectedState.toLowerCase())) &&
        (filter === 'all' || a.severity === filter)
    );

    // Stats
    const counts = {
        critical: alerts.filter(a => a.severity === 'critical').length,
        high: alerts.filter(a => a.severity === 'high').length,
        medium: alerts.filter(a => a.severity === 'medium').length,
        low: alerts.filter(a => a.severity === 'low').length,
    };

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-base)' }}>
            <Sidebar onSubmitClick={() => setModalOpen(true)} />

            <main style={{ flex: 1, padding: '32px 28px', overflowY: 'auto' }}>
                {/* Header */}
                <div className="fade-in-up" style={{ marginBottom: 28 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                        <span className="live-dot" />
                        <span style={{ fontSize: '0.75rem', color: 'var(--accent-green)', fontWeight: 600, letterSpacing: '0.08em' }}>AUTO-REFRESHING</span>
                    </div>
                    <h1 style={{ fontSize: 'clamp(1.5rem, 3vw, 2rem)', fontFamily: 'Outfit', fontWeight: 700 }}>
                        Alert <span className="gradient-text">Center</span>
                    </h1>
                    <p style={{ color: 'var(--text-secondary)', marginTop: 6, fontSize: '0.9rem' }}>
                        System-generated alerts based on complaint surge detection
                    </p>
                </div>

                {/* Severity summary cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 28 }}>
                    {(Object.entries(counts) as [string, number][]).map(([sev, count]) => {
                        const cfg = SEV_CONFIG[sev];
                        return (
                            <div key={sev} className="glass glass-hover" style={{ padding: '16px 20px', cursor: 'pointer', border: `1px solid ${filter === sev ? cfg.border : 'var(--border)'}`, background: filter === sev ? cfg.bg : undefined }}
                                onClick={() => setFilter(filter === sev ? 'all' : sev)}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{sev}</span>
                                    <span style={{ color: cfg.color }}>{cfg.icon}</span>
                                </div>
                                <div style={{ fontFamily: 'Outfit', fontWeight: 700, fontSize: '1.8rem', color: cfg.color }}>{count}</div>
                            </div>
                        );
                    })}
                </div>

                {/* Filter bar */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
                    <Filter size={14} color="var(--text-muted)" />
                    {severities.map(s => (
                        <button key={s} onClick={() => setFilter(s)}
                            style={{
                                padding: '5px 14px', borderRadius: 999,
                                border: `1px solid ${filter === s ? 'rgba(59,130,246,0.4)' : 'var(--border)'}`,
                                background: filter === s ? 'var(--accent-blue-glow)' : 'transparent',
                                color: filter === s ? '#60A5FA' : 'var(--text-secondary)',
                                fontSize: '0.78rem', cursor: 'pointer', fontWeight: filter === s ? 600 : 400,
                                textTransform: 'capitalize',
                            }}
                        >{s === 'all' ? 'All' : s}</button>
                    ))}
                </div>

                {/* Alert list */}
                {filtered.length === 0 ? (
                    <div className="glass" style={{ padding: '60px 24px', textAlign: 'center' }}>
                        <BellOff size={32} color="var(--text-muted)" style={{ margin: '0 auto 12px' }} />
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No alerts for this severity level</p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        {filtered.map((alert: any) => {
                            const cfg = SEV_CONFIG[alert.severity] || SEV_CONFIG.medium;
                            return (
                                <div key={alert._id} className="glass fade-in-up" style={{
                                    padding: '20px 22px',
                                    border: `1px solid ${cfg.border}`,
                                    background: cfg.bg,
                                    display: 'flex', alignItems: 'flex-start', gap: 16,
                                }}>
                                    {/* Severity icon */}
                                    <div style={{
                                        width: 38, height: 38, borderRadius: 10, flexShrink: 0,
                                        background: `${cfg.color}18`, border: `1px solid ${cfg.border}`,
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        color: cfg.color,
                                    }}>
                                        {cfg.icon}
                                    </div>

                                    {/* Content */}
                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                                            <span style={{ fontFamily: 'Outfit', fontWeight: 600, fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                                                {alert.region}
                                            </span>
                                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>·</span>
                                            <span style={{ fontSize: '0.8rem', color: cfg.color, textTransform: 'capitalize', fontWeight: 500 }}>{alert.topic}</span>
                                            <span className={`badge badge-${alert.severity}`} style={{ marginLeft: 4 }}>{cfg.label}</span>
                                            {alert.isActive === false && (
                                                <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.72rem', color: 'var(--accent-green)' }}>
                                                    <CheckCircle2 size={12} /> Resolved
                                                </span>
                                            )}
                                        </div>
                                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                                            {alert.message}
                                        </p>
                                    </div>

                                    {/* Time */}
                                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', flexShrink: 0, paddingTop: 2 }}>
                                        {timeAgo(alert.createdAt)}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                )}
            </main>

            {modalOpen && <ComplaintModal onClose={() => setModalOpen(false)} onSuccess={() => { }} />}
        </div>
    );
}
