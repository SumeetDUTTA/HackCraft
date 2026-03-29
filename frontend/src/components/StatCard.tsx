'use client';
import { ReactNode } from 'react';

interface StatCardProps {
    icon: ReactNode;
    label: string;
    value: string;
    trend: string;
    trendColor: string;
    trendSub: string;
    color: string;
}

export default function StatCard({ icon, label, value, trend, trendColor, trendSub, color }: StatCardProps) {
    return (
        <div className="card-premium" style={{ padding: '24px', flex: 1, height: '100%', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ 
                    width: 44, height: 44, borderRadius: '14px', background: `${color}15`, 
                    display: 'flex', alignItems: 'center', justifyContent: 'center', color: color 
                }}>
                    {icon}
                </div>
                <div style={{ fontSize: '0.8rem', fontWeight: 800, color: trendColor }}>
                    {trend}
                </div>
            </div>
            
            <div style={{ marginTop: 20 }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#64748b' }}>{label}</div>
                <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#1e293b', margin: '4px 0' }}>{value}</div>
                <div style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: 600 }}>{trendSub}</div>
            </div>
        </div>
    );
}
