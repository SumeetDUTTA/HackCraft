'use client';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ComplaintRecord } from '@/lib/complaints';

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

const summarizeStatus = (records: ComplaintRecord[]) => ({
  open: records.filter((record) => record.status === 'Pending' || record.status === 'Reopen').length,
  progress: records.filter((record) => record.status === 'In Progress').length,
  resolved: records.filter((record) => record.status === 'Resolved').length,
});

export default function MonthWiseChart({ timeRange = 'Month', complaints, selectedYear }: { timeRange?: string; complaints: ComplaintRecord[]; selectedYear: number }) {
  const chartData = (() => {
    if (timeRange === 'Year') {
      const years = [...new Set(complaints.map((complaint) => new Date(complaint.createdAt).getFullYear()))].sort();
      return years.map((year) => ({
        name: String(year),
        ...summarizeStatus(complaints.filter((complaint) => new Date(complaint.createdAt).getFullYear() === year)),
      }));
    }

    if (timeRange === 'Quarter') {
      return ['Q1', 'Q2', 'Q3', 'Q4'].map((quarter, index) => {
        const startMonth = index * 3;
        const records = complaints.filter((complaint) => {
          const createdAt = new Date(complaint.createdAt);
          return createdAt.getFullYear() === selectedYear && createdAt.getMonth() >= startMonth && createdAt.getMonth() < startMonth + 3;
        });

        return { name: quarter, ...summarizeStatus(records) };
      });
    }

    return MONTHS.map((name, monthIndex) => {
      const records = complaints.filter((complaint) => {
        const createdAt = new Date(complaint.createdAt);
        return createdAt.getFullYear() === selectedYear && createdAt.getMonth() === monthIndex;
      });

      return { name, ...summarizeStatus(records) };
    });
  })();

  return (
    <div style={{ padding: '0', height: 400, minHeight: 400, width: '100%', minWidth: 0 }}>
      <ResponsiveContainer width="100%" height={400} minHeight={400}>
        <LineChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 20 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={true} horizontal={true} stroke="#f1f5f9" />
          <XAxis 
            dataKey="name" 
            axisLine={false} 
            tickLine={false} 
            style={{ fontSize: '12px', fontWeight: 700, fill: '#64748b' }} 
            dy={15} 
            padding={{ left: 20, right: 20 }}
          />
          <YAxis 
            axisLine={false} 
            tickLine={false} 
            style={{ fontSize: '11px', fontWeight: 700, fill: '#64748b' }} 
            tickFormatter={(v) => v === 0 ? '0' : `${v}`}
            width={40} 
          />
          <Tooltip 
            contentStyle={{ borderRadius: '15px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }}
            itemStyle={{ fontWeight: 700 }}
          />
          <Line 
            type="monotone" 
            dataKey="resolved" 
            stroke="#22c55e" 
            strokeWidth={3} 
            dot={false}
            activeDot={{ r: 4, strokeWidth: 0 }}
          />
          <Line 
            type="monotone" 
            dataKey="progress" 
            stroke="#2563eb" 
            strokeWidth={3} 
            dot={false}
            activeDot={{ r: 4, strokeWidth: 0 }}
          />
          <Line 
            type="monotone" 
            dataKey="open" 
            stroke="#ef4444" 
            strokeWidth={3} 
            dot={false}
            activeDot={{ r: 4, strokeWidth: 0 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
