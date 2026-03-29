'use client';

import React from 'react';

interface RecentFeedProps {
    rows: Array<{ area: string; open: number; inProgress: number; resolved: number }>;
    loading?: boolean;
}

export default function RecentFeed({ rows, loading }: RecentFeedProps) {
    if (loading) return <div style={{ height: 280, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>Synchronizing Regional Segments...</div>;
    const visibleRows = rows.slice(0, 8);

    return (
        <div className="hide-scrollbar" style={{ padding: '0 0 16px', overflowX: 'auto', width: '100%', WebkitOverflowScrolling: 'touch' }}>
            <style jsx>{`
                .hide-scrollbar::-webkit-scrollbar { display: none; }
                .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
            `}</style>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: 500, tableLayout: 'fixed' }}>
                <thead>
                    <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                        <th style={{ padding: '12px 16px', fontSize: '0.7rem', fontWeight: 600, color: '#64748b', width: 140 }}>Region</th>
                        <th style={{ padding: '12px 4px', fontSize: '0.7rem', fontWeight: 800, color: '#1e293b', textAlign: 'center' }}>Open</th>
                        <th style={{ padding: '12px 4px', fontSize: '0.7rem', fontWeight: 800, color: '#1e293b', textAlign: 'center' }}>In Progress</th>
                        <th style={{ padding: '12px 4px', fontSize: '0.7rem', fontWeight: 800, color: '#1e293b', textAlign: 'center' }}>Resolved</th>
                        <th style={{ padding: '12px 4px', fontSize: '0.7rem', fontWeight: 800, color: '#1e293b', textAlign: 'center' }}>Mix</th>
                    </tr>
                </thead>
                <tbody>
                    {visibleRows.length ? visibleRows.map((row) => {
                        const total = row.open + row.inProgress + row.resolved;
                        const openPct = total ? Math.round((row.open / total) * 100) : 0;
                        const progressPct = total ? Math.round((row.inProgress / total) * 100) : 0;
                        const resolvedPct = Math.max(0, 100 - openPct - progressPct);

                        return (
                            <tr key={row.area} style={{ borderBottom: '1px solid #e2e8f0' }}>
                                <td style={{ padding: '12px 16px', fontSize: '0.75rem', fontWeight: 700, color: '#2563eb' }}>{row.area}</td>
                                <td style={{ padding: '12px 4px', fontSize: '0.7rem', fontWeight: 700, color: '#444', textAlign: 'center' }}>{row.open}</td>
                                <td style={{ padding: '12px 4px', fontSize: '0.7rem', fontWeight: 700, color: '#444', textAlign: 'center' }}>{row.inProgress}</td>
                                <td style={{ padding: '12px 4px', fontSize: '0.7rem', fontWeight: 700, color: '#444', textAlign: 'center' }}>{row.resolved}</td>
                                <td style={{ padding: '12px 4px', textAlign: 'center' }}>
                                    <div style={{ display: 'flex', height: 16, width: 16, margin: '0 auto', background: '#fff', borderRadius: '50%', border: '1px solid #e2e8f0', overflow: 'hidden', position: 'relative' }}>
                                        <div style={{ position: 'absolute', width: '100%', height: '100%', borderRadius: '50%', background: `conic-gradient(#ef4444 0% ${openPct}%, #2563eb ${openPct}% ${openPct + progressPct}%, #22c55e ${openPct + progressPct}% ${openPct + progressPct + resolvedPct}%)` }} />
                                    </div>
                                </td>
                            </tr>
                        );
                    }) : (
                        <tr>
                            <td colSpan={5} style={{ padding: '32px 16px', textAlign: 'center', color: '#64748b', fontWeight: 700 }}>
                                No live region data available yet.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}
