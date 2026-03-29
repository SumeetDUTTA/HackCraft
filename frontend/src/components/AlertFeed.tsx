'use client';
import { AlertTriangle, Zap, Info } from 'lucide-react';

const severityConfig: Record<string, { color: string; bg: string; icon: JSX.Element }> = {
    critical: { color: '#ef4444', bg: '#fee2e2', icon: <Zap size={14} /> },
    high: { color: '#f59e0b', bg: '#fef3c7', icon: <AlertTriangle size={14} /> },
    medium: { color: '#2563eb', bg: '#eff6ff', icon: <Info size={14} /> },
    low: { color: '#64748b', bg: '#f1f5f9', icon: <Info size={14} /> },
};

export default function AlertFeed({ alerts, loading }: { alerts: Array<{ _id: string; severity: string; message: string; region: string; topic: string; createdAt: string }>; loading: boolean }) {
    return (
        <div style={{ padding: '0', height: 320, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12, overflowY: 'auto', paddingRight: 4 }}>
                {loading
                    ? Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} style={{ height: 60, background: '#f8fafc', borderRadius: 12, border: '1px solid var(--border)' }} />
                    ))
                    : alerts.length === 0
                        ? <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>No active alerts detected.</div>
                        : alerts.map((alert, i) => {
                            const cfg = severityConfig[alert.severity] || severityConfig.medium;
                            return (
                                <div key={alert._id || i} style={{
                                    padding: '16px', borderRadius: 12,
                                    background: cfg.bg,
                                    border: `1px solid ${cfg.color}15`,
                                    display: 'flex', gap: 14, alignItems: 'flex-start',
                                    transition: '0.2s'
                                }}>
                                    <div style={{ 
                                        width: 32, height: 32, borderRadius: 8, background: '#fff', 
                                        display: 'flex', alignItems: 'center', justifyContent: 'center', color: cfg.color, flexShrink: 0,
                                        boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
                                    }}>
                                        {cfg.icon}
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontSize: '0.85rem', fontWeight: 700, color: cfg.color, marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                            {alert.severity} · {alert.region}
                                        </div>
                                        <div style={{ fontSize: '0.9rem', color: '#1e293b', lineHeight: 1.5, fontWeight: 500 }}>
                                            {alert.message}
                                        </div>
                                    </div>
                                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
                                        Just Now
                                    </div>
                                </div>
                            );
                        })
                }
            </div>
        </div>
    );
}
