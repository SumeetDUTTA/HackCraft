'use client';

interface SentimentChartProps {
    data: Array<{ label: string; value: number; color: string; bg: string }>;
    loading?: boolean;
}

export default function SentimentChart({ data, loading }: SentimentChartProps) {
    if (loading) return <div style={{ height: 280, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Updating Status Matrix...</div>;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {data.map((item, index) => (
                <div 
                    key={index}
                    style={{ 
                        background: item.bg,
                        borderRadius: '20px',
                        padding: '16px 24px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                    }}
                >
                    <span style={{ fontSize: '1.2rem', fontWeight: 700, color: item.color }}>
                        {item.label}
                    </span>
                    <div style={{ 
                        background: '#fff', 
                        borderRadius: '25px', 
                        padding: '6px 20px',
                        minWidth: 80,
                        textAlign: 'center',
                        fontSize: '1.1rem',
                        fontWeight: 800,
                        color: '#1e293b'
                    }}>
                        {item.value}
                    </div>
                </div>
            ))}
        </div>
    );
}
