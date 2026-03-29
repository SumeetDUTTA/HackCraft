'use client';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, Cell } from 'recharts';

const TOPIC_COLORS: Record<string, string> = {
    water: '#3b82f6',
    traffic: '#f59e0b',
    electricity: '#8b5cf6',
    healthcare: '#10b981',
    crime: '#ef4444',
    other: '#94a3b8',
};

export default function TrendingTopics({ data, loading }: { data: Array<{ _id: string; count: number }>; loading: boolean }) {
    const chartData = data.map(d => ({
        name: d._id.charAt(0).toUpperCase() + d._id.slice(1),
        count: d.count,
        color: TOPIC_COLORS[d._id] || '#94a3b8',
    }));

    return (
        <div style={{ padding: '0', height: 280, minHeight: 280, width: '100%', minWidth: 0 }}>
            {loading ? (
                <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                    Loading topics...
                </div>
            ) : (
                <ResponsiveContainer width="100%" height={280} minHeight={280}>
                    <BarChart data={chartData} layout="vertical" margin={{ left: 0, right: 30, top: 0, bottom: 0 }}>
                        <XAxis type="number" hide />
                        <YAxis 
                            type="category" 
                            dataKey="name" 
                            tick={{ fill: 'var(--text-secondary)', fontSize: 12, fontWeight: 600 }} 
                            axisLine={false} 
                            tickLine={false} 
                            width={100} 
                        />
                        <Tooltip
                            cursor={{ fill: 'var(--bg-base)', opacity: 0.4 }}
                            contentStyle={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 10, fontSize: '12px', boxShadow: 'var(--shadow-sm)' }}
                        />
                        <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={20}>
                            {chartData.map((entry, i) => (
                                <Cell key={i} fill={entry.color} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            )}
        </div>
    );
}
