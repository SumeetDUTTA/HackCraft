'use client';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, LabelList, Tooltip } from 'recharts';
import { ComplaintRecord, getTopicLabel, hoursToBucket } from '@/lib/complaints';

export default function TimeResolveChart({ complaints }: { complaints: ComplaintRecord[] }) {
  const grouped = complaints.reduce<Record<string, { name: string; '0 to 3 days': number; '4 to 14 days': number; '15 to 30 days': number; '30+ days': number; Open: number }>>((acc, complaint) => {
    const key = complaint.topic || 'general';
    if (!acc[key]) {
      acc[key] = { name: getTopicLabel(key), '0 to 3 days': 0, '4 to 14 days': 0, '15 to 30 days': 0, '30+ days': 0, Open: 0 };
    }

    const bucket = hoursToBucket(complaint.resolutionHours);
    acc[key][bucket as '0 to 3 days' | '4 to 14 days' | '15 to 30 days' | '30+ days' | 'Open'] += 1;
    return acc;
  }, {});

  const data = Object.values(grouped)
    .sort((a, b) => (b['0 to 3 days'] + b['4 to 14 days'] + b['15 to 30 days'] + b['30+ days'] + b.Open) - (a['0 to 3 days'] + a['4 to 14 days'] + a['15 to 30 days'] + a['30+ days'] + a.Open))
    .slice(0, 4);

  const totalResolved = complaints.filter((complaint) => complaint.status === 'Resolved').length;
  return (
    <div style={{ padding: '0', display: 'flex', flexDirection: 'column', gap: 20, width: '100%' }}>
      {/* Chart Section */}
      <div style={{ height: 200, width: '100%', minHeight: 200, minWidth: 0 }}>
          <ResponsiveContainer width="100%" height={200} minHeight={200}>
            <BarChart
              data={data}
              layout="vertical"
              margin={{ top: 10, right: 30, left: -10, bottom: 20 }}
              barSize={24}
            >
              <XAxis type="number" hide />
              <YAxis 
                dataKey="name" 
                type="category" 
                axisLine={false} 
                tickLine={false} 
                style={{ fontSize: '0.8rem', fontWeight: 700, fill: '#1e293b' }} 
                width={160} 
              />
              <Tooltip 
                 cursor={{ fill: 'transparent' }}
                 contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
              />

              <Bar dataKey="0 to 3 days" stackId="a" fill="#22c55e" radius={[4, 0, 0, 4]}>
                <LabelList dataKey="0 to 3 days" position="inside" style={{ fill: '#fff', fontSize: '9px', fontWeight: 800 }} />
              </Bar>
              <Bar dataKey="4 to 14 days" stackId="a" fill="#3b82f6">
                <LabelList dataKey="4 to 14 days" position="inside" style={{ fill: '#fff', fontSize: '9px', fontWeight: 800 }} />
              </Bar>
              <Bar dataKey="15 to 30 days" stackId="a" fill="#8b5cf6">
                <LabelList dataKey="15 to 30 days" position="inside" style={{ fill: '#fff', fontSize: '9px', fontWeight: 800 }} />
              </Bar>
              <Bar dataKey="30+ days" stackId="a" fill="#d946ef">
                <LabelList dataKey="30+ days" position="inside" style={{ fill: '#fff', fontSize: '9px', fontWeight: 800 }} />
              </Bar>
              <Bar dataKey="Open" stackId="a" fill="#ef4444" radius={[0, 4, 4, 0]} barSize={16} />
            </BarChart>
          </ResponsiveContainer>
      </div>

      {/* Info Section - Split Layout */}
      <div style={{ display: 'flex', borderTop: '1px solid #f1f5f9', paddingTop: 20 }}>
          {/* Total Resolved */}
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '2.4rem', fontWeight: 900, color: '#1e293b', lineHeight: 1 }}>{totalResolved}</div>
            <div style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600, marginTop: 4 }}>Total Resolved</div>
            <div style={{ fontSize: '0.75rem', color: '#22c55e', fontWeight: 700, marginTop: 8, display: 'flex', alignItems: 'center', gap: 4 }}>
                ↑ 2% from last month
            </div>
          </div>

          {/* Legend Grid - High Fidelity */}
          <div style={{ flex: 1.5, display: 'grid', gridTemplateColumns: 'min-content min-content min-content', gap: '8px 16px', whiteSpace: 'nowrap', alignContent: 'center' }}>
              <LegendItem color="#22c55e" label="0 to 3 days" />
              <LegendItem color="#2563eb" label="4 to 14 days" />
              <LegendItem color="#7c3aed" label="15 to 30 days" />
              <LegendItem color="#d946ef" label="30+ days" />
              <LegendItem color="#ef4444" label="Open" />
          </div>
      </div>
    </div>
  );
}

function LegendItem({ color, label }: { color: string, label: string }) {
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: color }} />
            <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#475569' }}>{label}</span>
        </div>
    )
}
