'use client';

import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import axios from 'axios';
import type { ReactNode } from 'react';
import { MapPin, Brain, Camera, Globe } from 'lucide-react';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import AdminGuard from '@/components/AdminGuard';
import { API_BASE } from '@/lib/api';
import { ComplaintRecord, STATUS_COLORS, formatDate, formatDateTime, getTopicLabel } from '@/lib/complaints';

export default function ComplaintDetailsPage() {
    const params = useParams<{ id: string }>();
    const [complaint, setComplaint] = useState<ComplaintRecord | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchComplaint = async () => {
            try {
                const { data } = await axios.get(`${API_BASE}/complaints/${params.id}`);
                setComplaint(data.data);
            } catch {
                setError('Complaint details could not be loaded.');
            } finally {
                setLoading(false);
            }
        };

        if (params.id) fetchComplaint();
    }, [params.id]);

    const timeline = useMemo(() => {
        if (!complaint) return [];

        return [
            { label: 'Complaint submitted', date: complaint.createdAt, tone: '#2563eb', body: complaint.text },
            complaint.processingStatus === 'processing' ? { label: 'AI review in progress', date: complaint.updatedAt, tone: '#2563eb', body: 'The backend worker has leased this complaint for analysis.' } : null,
            complaint.processedAt ? { label: complaint.isVerified ? 'Verification completed' : 'Verification flagged for review', date: complaint.processedAt, tone: complaint.isVerified ? '#22c55e' : '#ef4444', body: `Topic: ${getTopicLabel(complaint.topic)} | Sentiment: ${complaint.sentiment}` } : null,
            complaint.lastError ? { label: 'Processing error recorded', date: complaint.updatedAt, tone: '#ef4444', body: complaint.lastError } : null,
            ...(complaint.relatedAlerts || []).map((alert) => ({ label: `${alert.severity} alert raised`, date: alert.createdAt, tone: '#f59e0b', body: alert.message })),
        ].filter(Boolean) as Array<{ label: string; date: string; tone: string; body: string }>;
    }, [complaint]);

    return (
        <AdminGuard>
            <div style={{ display: 'flex', background: '#f1f5f9', minHeight: '100vh', fontFamily: 'Inter, sans-serif' }}>
                <Sidebar onSubmitClick={() => {}} />

                <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <Header placeholder="Search report, case ID..." />

                    <div style={{ padding: '32px 40px', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 340px', gap: 32, alignItems: 'start' }}>
                        <div className="card-premium" style={{ padding: '32px 40px' }}>
                            {loading ? (
                                <div style={{ padding: 60, textAlign: 'center', color: '#64748b', fontWeight: 700 }}>Loading complaint detail...</div>
                            ) : error || !complaint ? (
                                <div style={{ padding: 60, textAlign: 'center', color: '#b91c1c', fontWeight: 700 }}>{error || 'Complaint not found.'}</div>
                            ) : (
                                <>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20, gap: 20 }}>
                                        <div>
                                            <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#1e293b', marginBottom: 8 }}>{getTopicLabel(complaint.topic)}</h1>
                                            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                                                <span style={{ padding: '6px 14px', borderRadius: 999, background: STATUS_COLORS[complaint.status], color: '#fff', fontSize: '0.8rem', fontWeight: 800 }}>{complaint.status}</span>
                                                <span style={{ padding: '6px 14px', borderRadius: 999, background: complaint.isVerified ? '#dcfce7' : '#fee2e2', color: complaint.isVerified ? '#166534' : '#b91c1c', fontSize: '0.8rem', fontWeight: 800 }}>{complaint.isVerified ? 'Verified' : 'Needs Review'}</span>
                                            </div>
                                        </div>
                                        <div style={{ textAlign: 'right', color: '#64748b', fontWeight: 700 }}>
                                            <div>ID: {complaint.id}</div>
                                            <div>{formatDateTime(complaint.updatedAt)}</div>
                                        </div>
                                    </div>

                                    <p style={{ fontSize: '1rem', color: '#475569', lineHeight: 1.7, marginBottom: 24 }}>{complaint.text}</p>

                                    <div style={{ display: 'grid', gridTemplateColumns: complaint.imageUrl ? '1.4fr 1fr' : '1fr', gap: 24, marginBottom: 32 }}>
                                        <div style={{ background: '#f8fafc', borderRadius: 20, border: '1px solid #e2e8f0', padding: 24 }}>
                                            <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', marginBottom: 16 }}>Live analysis snapshot</div>
                                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16 }}>
                                                <MetricCard icon={<Brain size={18} />} label="Confidence" value={`${Math.round(complaint.confidence * 100)}%`} />
                                                <MetricCard icon={<Camera size={18} />} label="Image Match" value={`${Math.round((complaint.cv?.imageMatchScore || 0) * 100)}%`} />
                                                <MetricCard icon={<Globe size={18} />} label="Geo Verified" value={complaint.geo?.geoVerified ? 'Yes' : 'No'} />
                                            </div>
                                        </div>
                                        {complaint.imageUrl && (
                                            <div style={{ background: '#f8fafc', borderRadius: 20, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                                                <img src={complaint.imageUrl} alt="Complaint evidence" style={{ width: '100%', height: '100%', objectFit: 'cover', minHeight: 220 }} />
                                            </div>
                                        )}
                                    </div>

                                    <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: 28 }}>
                                        <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#1e293b', marginBottom: 24 }}>Processing Timeline</h3>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                                            {timeline.map((entry, index) => (
                                                <div key={`${entry.label}-${index}`} style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                                                    <div style={{ width: 14, height: 14, borderRadius: '50%', background: entry.tone, marginTop: 6, flexShrink: 0 }} />
                                                    <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 16, padding: 18, flex: 1 }}>
                                                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, marginBottom: 8, flexWrap: 'wrap' }}>
                                                            <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#1e293b' }}>{entry.label}</div>
                                                            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#64748b' }}>{formatDateTime(entry.date)}</div>
                                                        </div>
                                                        <div style={{ fontSize: '0.95rem', lineHeight: 1.6, color: '#475569' }}>{entry.body}</div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                            <div className="card-premium" style={{ padding: 24 }}>
                                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#1e293b', marginBottom: 24 }}>Complaint Info</h3>
                                {complaint && (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                                        <InfoRow label="Status" value={complaint.status} />
                                        <InfoRow label="Created" value={formatDate(complaint.createdAt)} />
                                        <InfoRow label="Updated" value={formatDate(complaint.updatedAt)} />
                                        <InfoRow label="Reporter" value={complaint.name} />
                                        <InfoRow label="Source" value={complaint.source} />
                                        <InfoRow label="Topic" value={getTopicLabel(complaint.topic)} />
                                        <InfoRow label="Sentiment" value={complaint.sentiment} />
                                        <InfoRow label="Location" value={complaint.location} icon={<MapPin size={14} />} />
                                        <InfoRow label="Attempts" value={String(complaint.processingAttempts)} />
                                    </div>
                                )}
                            </div>

                            <div className="card-premium" style={{ padding: 24 }}>
                                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#1e293b', marginBottom: 24 }}>Verification Breakdown</h3>
                                {complaint ? (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                                        <ProgressRow label="Source score" value={complaint.verificationBreakdown?.sourceScore || 0} />
                                        <ProgressRow label="NLP score" value={complaint.verificationBreakdown?.nlpScore || 0} />
                                        <ProgressRow label="Image score" value={complaint.verificationBreakdown?.imageScore || 0} />
                                        <ProgressRow label="Geo score" value={complaint.verificationBreakdown?.geoScore || 0} />
                                    </div>
                                ) : (
                                    <div style={{ color: '#64748b', fontWeight: 700 }}>No verification data available.</div>
                                )}
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </AdminGuard>
    );
}

function MetricCard({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
    return (
        <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #e2e8f0', padding: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#64748b', fontWeight: 700, marginBottom: 10 }}>{icon}{label}</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 900, color: '#1e293b' }}>{value}</div>
        </div>
    );
}

function InfoRow({ label, value, icon }: { label: string; value: string; icon?: ReactNode }) {
    return (
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#64748b' }}>{label}</span>
            <span style={{ fontSize: '0.9rem', fontWeight: 800, color: '#1e293b', display: 'flex', alignItems: 'center', gap: 6, textAlign: 'right' }}>{icon}{value}</span>
        </div>
    );
}

function ProgressRow({ label, value }: { label: string; value: number }) {
    const percent = Math.round(value * 100);
    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ color: '#64748b', fontWeight: 700 }}>{label}</span>
                <span style={{ color: '#1e293b', fontWeight: 800 }}>{percent}%</span>
            </div>
            <div style={{ height: 10, background: '#e2e8f0', borderRadius: 999, overflow: 'hidden' }}>
                <div style={{ width: `${percent}%`, height: '100%', background: '#2563eb' }} />
            </div>
        </div>
    );
}
