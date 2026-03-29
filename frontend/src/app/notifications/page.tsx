'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import AdminGuard from '@/components/AdminGuard';
import ComplaintModal from '@/components/ComplaintModal';
import { AlertTriangle, Zap, Info, CheckCircle2, BellOff, Filter } from 'lucide-react';
import axios from 'axios';
const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1/analytics';

interface Alert {
    _id: string;
    region: string;
    topic: string;
    severity: 'critical' | 'high' | 'medium' | 'low';
    message: string;
    isActive: boolean;
    createdAt?: string;
}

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

export default function NotificationsPage() {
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
        <AdminGuard>
            <div style={{ display: 'flex', background: '#f1f5f9', minHeight: '100vh', fontFamily: 'Inter, sans-serif' }}>
                <Sidebar onSubmitClick={() => setModalOpen(true)} />

                <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <Header placeholder="Search notifications..." />

                    <div style={{ padding: '40px', maxWidth: 1200, margin: '0 auto', width: '100%' }}>
                        <div className="fade-in-up" style={{ marginBottom: 40 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                                <div style={{ width: 8, height: 8, background: '#22c55e', borderRadius: '50%', animation: 'pulse-green 2s infinite' }} />
                                <span style={{ fontSize: '0.75rem', color: '#16a34a', fontWeight: 800, letterSpacing: '0.1em' }}>LIVE FEED ACTIVE</span>
                            </div>
                            <h1 style={{ fontSize: '2.5rem', fontWeight: 900, color: '#1e293b', marginBottom: 8 }}>
                                Notification <span style={{ color: '#2563eb' }}>Center</span>
                            </h1>
                            <p style={{ color: '#64748b', fontSize: '1rem', fontWeight: 500 }}>
                                Real-time institutional alerts and system-generated notifications for the CivicSense AI ecosystem.
                            </p>
                        </div>

                        {/* Severity summary cards */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 20 }}>
                            {(Object.entries(counts) as [string, number][]).map(([sev, count]) => {
                                const cfg = SEV_CONFIG[sev];
                                return (
                                    <div key={sev} className="card-premium glass-hover" style={{ padding: '16px 20px', cursor: 'pointer', border: `1px solid ${filter === sev ? cfg.border : 'transparent'}`, background: filter === sev ? cfg.bg : '#fff', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                        onClick={() => setFilter(filter === sev ? 'all' : sev)}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                                            <span style={{ fontSize: '0.72rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 800 }}>{sev}</span>
                                            <span style={{ color: cfg.color }}>{cfg.icon}</span>
                                        </div>
                                        <div style={{ fontFamily: 'Outfit', fontWeight: 900, fontSize: '2rem', color: cfg.color }}>{count}</div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Filter bar */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 24 }}>
                            <Filter size={14} color="#64748b" />
                            {severities.map(s => (
                                <button key={s} onClick={() => setFilter(s)}
                                    style={{
                                        padding: '6px 16px', borderRadius: 12,
                                        border: `1px solid ${filter === s ? '#2563eb' : '#e2e8f0'}`,
                                        background: filter === s ? '#2563eb' : '#fff',
                                        color: filter === s ? '#fff' : '#475569',
                                        fontSize: '0.85rem', cursor: 'pointer', fontWeight: 700,
                                        textTransform: 'capitalize',
                                        transition: 'all 0.2s',
                                        boxShadow: filter === s ? '0 4px 12px rgba(37, 99, 235, 0.2)' : 'none'
                                     }}
                                >{s === 'all' ? 'All Notifications' : s}</button>
                            ))}
                        </div>

                        {/* Alert list */}
                        {filtered.length === 0 ? (
                            <div className="card-premium" style={{ padding: '60px 24px', textAlign: 'center', background: '#fff' }}>
                                <BellOff size={48} color="#94a3b8" style={{ margin: '0 auto 16px', opacity: 0.5 }} />
                                <p style={{ color: '#64748b', fontSize: '1rem', fontWeight: 600 }}>No record of notifications for this severity level</p>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                {filtered.map((alert: any, idx: number) => {
                                    const cfg = SEV_CONFIG[alert.severity] || SEV_CONFIG.medium;
                                    return (
                                        <Link key={alert._id} href={`/complaints/${idx % 4}`} style={{ textDecoration: 'none', display: 'block' }}>
                                            <div className="card-premium fade-in-up" style={{
                                                padding: '24px',
                                                border: `1px solid ${cfg.border}`,
                                                background: '#fff',
                                                display: 'flex', alignItems: 'flex-start', gap: 20,
                                                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)',
                                                cursor: 'pointer'
                                            }}>
                                                {/* Severity icon */}
                                                <div style={{
                                                    width: 44, height: 44, borderRadius: 12, flexShrink: 0,
                                                    background: `${cfg.color}15`, border: `1px solid ${cfg.border}`,
                                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                    color: cfg.color,
                                                }}>
                                                    {cfg.icon}
                                                </div>

                                                {/* Content */}
                                                <div style={{ flex: 1 }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                                                        <span style={{ fontFamily: 'Outfit', fontWeight: 800, fontSize: '1.1rem', color: '#1e293b' }}>
                                                            {alert.region}
                                                        </span>
                                                        <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>·</span>
                                                        <span style={{ fontSize: '0.85rem', color: cfg.color, textTransform: 'capitalize', fontWeight: 800 }}>{alert.topic}</span>
                                                        <span className={`badge badge-${alert.severity}`} style={{ marginLeft: 6, padding: '4px 10px', borderRadius: 6, fontWeight: 800, fontSize: '0.7rem' }}>{cfg.label}</span>
                                                        {alert.isActive === false && (
                                                            <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.8rem', color: '#22c55e', fontWeight: 700 }}>
                                                                <CheckCircle2 size={14} /> Resolved
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p style={{ fontSize: '0.95rem', color: '#475569', lineHeight: 1.6, fontWeight: 500 }}>
                                                        {alert.message}
                                                    </p>
                                                </div>

                                                {/* Time */}
                                                <span style={{ fontSize: '0.8rem', color: '#94a3b8', flexShrink: 0, paddingTop: 4, fontWeight: 600 }}>
                                                    {timeAgo(alert.createdAt)}
                                                </span>
                                            </div>
                                        </Link>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </main>

                {modalOpen && <ComplaintModal onClose={() => setModalOpen(false)} onSuccess={() => { }} />}
            </div>
        </AdminGuard>
    );
}
