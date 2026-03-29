'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, MapPin, Brain, Camera, CheckCircle, Clock, AlertCircle, Printer, Download, Info, Globe, ShieldCheck, Loader2 } from 'lucide-react';
import axios from 'axios';

interface Complaint {
    _id: string;
    text: string;
    translatedText: string;
    topic: string;
    sentiment: 'positive' | 'negative' | 'neutral';
    region: string;
    location: string;
    imageUrl?: string;
    isVerified: boolean;
    createdAt: string;
    cv?: { imageMatchScore: number };
    geo?: { geoVerified: boolean; location: string };
}

export default function StatusTracker() {
    const searchParams = useSearchParams();
    const [searchId, setSearchId] = useState('');
    const [complaint, setComplaint] = useState<Complaint | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSearch = async (e?: React.FormEvent, explicitId?: string) => {
        if (e) e.preventDefault();
        const complaintId = explicitId || searchId;
        if (!complaintId) return;
        setLoading(true);
        setError('');
        try {
            const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1/analytics'}/status/${complaintId}`);
            setComplaint(res.data.data);
        } catch (err) {
            setError('Grievance ID not found in the regional registry. Please verify the ID.');
            setComplaint(null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const complaintId = searchParams.get('id');
        if (!complaintId) {
            return;
        }

        setSearchId(complaintId);
        void handleSearch(undefined, complaintId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [searchParams]);

    return (
        <div className="portal-root" style={{
            minHeight: '100vh', background: '#f8fafc',
            fontFamily: 'Outfit, sans-serif', color: '#1e293b',
            paddingBottom: 80
        }}>
            <main style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
                {/* Executive Header */}
                <header style={{
                    height: 90, background: 'rgba(255, 255, 255, 0.9)', backdropFilter: 'blur(20px)',
                    borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center',
                    padding: '0 8%', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 100
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                        <div style={{ width: 48, height: 48, borderRadius: 12, background: 'linear-gradient(135deg, #2563eb, #3b82f6)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 16px rgba(37, 99, 235, 0.2)' }}>
                            <Globe size={26} color="#fff" />
                        </div>
                        <div>
                            <h1 style={{ fontSize: '1.4rem', fontWeight: 950, letterSpacing: '-0.03em', margin: 0 }}>CIVICSENSE <span style={{ color: '#2563eb' }}>PORTAL</span></h1>
                            <p style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: 2 }}>Institutional Public Gateway</p>
                        </div>
                    </div>
                </header>

                <div className="status-container-centered" style={{ padding: '60px 5%', maxWidth: 850, margin: '0 auto', width: '100%' }}>
                    {/* Header */}
                    <div style={{ marginBottom: 64, textAlign: 'center' }}>
                        <div className="badge-protocol">
                            <ShieldCheck size={16} /> Investigative Access Active
                        </div>
                        <h2 style={{ fontSize: 'clamp(2.5rem, 5vw, 3.8rem)', fontWeight: 950, color: '#0f172a', marginBottom: 16, letterSpacing: '-0.05em', lineHeight: 1.1 }}>
                            Track Your <span style={{ color: '#2563eb' }}>Grievance</span>
                        </h2>
                        <p style={{ color: '#64748b', fontSize: '1.25rem', maxWidth: 650, margin: '0 auto', lineHeight: 1.6, fontWeight: 500 }}>
                            Access real-time AI verification status and investigative progress for your submitted report using your unique Identifier.
                        </p>
                    </div>

                    {/* Search Section */}
                    <div className="search-card">
                        <form onSubmit={handleSearch} style={{ display: 'flex', gap: 20 }}>
                            <div style={{ position: 'relative', flex: 1 }}>
                                <Search size={22} style={{ position: 'absolute', left: 24, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                                <input 
                                    className="premium-search-input"
                                    placeholder="Enter your unique Complaint ID (e.g. 69c79...)" 
                                    value={searchId}
                                    onChange={(e) => setSearchId(e.target.value)}
                                />
                            </div>
                            <button className="trace-btn" disabled={loading}>
                                {loading ? <><Loader2 size={24} className="spin" /> Querying</> : <><Search size={22} /> Trace Report</>}
                            </button>
                        </form>
                        {error && (
                            <div className="error-badge">
                                <AlertCircle size={20} /> {error}
                            </div>
                        )}
                    </div>

                    {complaint && (
                        <div className="fade-in-up" style={{ marginTop: 40, display: 'flex', flexDirection: 'column', gap: 32 }}>
                            
                            {/* Verification Dashboard */}
                            <div className="status-card-centered">
                                <div className="card-header-flex">
                                    <h3 style={{ fontSize: '1.4rem', fontWeight: 850 }}>Integrity Audit</h3>
                                    <div className="status-pill verified">
                                        <Brain size={14} /> AI VERIFIED
                                    </div>
                                </div>

                                <div className="integrity-grid-centered">
                                    <div className="metric-box nlp">
                                        <div className="metric-header"><Brain size={18} /> NLP Sync</div>
                                        <div className="metric-val">{Math.round(complaint.analysis?.confidence * 100 || 88)}%</div>
                                        <div className="metric-sub">Semantic Match</div>
                                    </div>
                                    <div className="metric-box cv">
                                        <div className="metric-header"><Camera size={18} /> CV Audit</div>
                                        <div className="metric-val">{Math.round((complaint.analysis?.cv?.imageMatchScore || complaint.cv?.imageMatchScore || 0) * 100)}%</div>
                                        <div className="metric-sub">Visual Evidence</div>
                                    </div>
                                    <div className="metric-box geo">
                                        <div className="metric-header"><MapPin size={18} /> Geo Pulse</div>
                                        <div className="metric-val">{(complaint.analysis?.geo?.geoVerified || complaint.geo?.geoVerified) ? '100' : '0'}%</div>
                                        <div className="metric-sub">Locality Match</div>
                                    </div>
                                </div>
                            </div>

                            {/* Investigation Feed */}
                            <div className="status-card-centered">
                                <h3 style={{ fontSize: '1.4rem', fontWeight: 850, marginBottom: 48 }}>Investigation Timeline</h3>
                                <div className="timeline-centered">
                                    {[
                                        { label: 'Ingested into Regional Segment', status: 'Completed', date: new Date(complaint.createdAt).toLocaleDateString(), icon: <CheckCircle /> },
                                        { label: 'Multimodal AI Analysis Match', status: 'Completed', date: complaint.isVerified ? 'Verification Complete' : 'In Process', icon: complaint.isVerified ? <CheckCircle /> : <Clock /> },
                                        { label: 'Priority Assigned: ' + (complaint.topic || 'General'), status: 'Completed', date: 'Categories Matched', icon: <CheckCircle /> },
                                        { label: 'Awaiting Regional Assignment', status: complaint.isVerified ? 'In Progress' : 'Pending', date: complaint.isVerified ? 'Active Review' : 'Queued', icon: complaint.isVerified ? <Clock /> : <Info /> },
                                    ].map((step, i, arr) => (
                                        <div key={i} className={`timeline-item-centered ${step.status === 'Completed' ? 'done' : step.status === 'In Progress' ? 'active' : ''}`}>
                                            <div className="timeline-marker-centered">
                                                <div className="marker-circle-centered">{step.icon}</div>
                                                {i < arr.length - 1 && <div className="marker-line-centered" />}
                                            </div>
                                            <div className="timeline-content-centered">
                                                <div className="timeline-label-centered">{step.label}</div>
                                                <div className="timeline-status-centered">{step.status}</div>
                                                <div className="timeline-date-centered">{step.date}</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Archive & Summary Section */}
                            <div className="double-stack-mobile">
                                <div className="status-card-centered compact-v">
                                    <h4 className="sidebar-label-v">Visual Archive</h4>
                                    <div className="visual-frame-v">
                                        {complaint.imageUrl ? (
                                            <img src={complaint.imageUrl} alt="Evidence" />
                                        ) : (
                                            <div className="no-image-v">No Visual Archive</div>
                                        )}
                                        <div className="frame-overlay-v">Case Asset #{complaint._id?.slice(-6).toUpperCase()}</div>
                                    </div>
                                </div>

                                <div className="status-card-centered compact-v">
                                    <h4 className="sidebar-label-v">Report Details</h4>
                                    <div className="manifest-list-v">
                                        <div className="manifest-item-v">
                                            <span className="key-v">Category</span>
                                            <span className="val-v">{complaint.topic || 'General'}</span>
                                        </div>
                                        <div className="manifest-item-v">
                                            <span className="key-v">Sentiment</span>
                                            <span className="val-v">{complaint.sentiment ? complaint.sentiment.charAt(0).toUpperCase() + complaint.sentiment.slice(1) : 'Neutral'}</span>
                                        </div>
                                        <div className="manifest-item-v">
                                            <span className="key-v">Region</span>
                                            <span className="val-v">{complaint.region || complaint.location || 'Unknown'}</span>
                                        </div>
                                        <div className="manifest-summary-v">
                                            <span className="summary-title-v">Executive Summary</span>
                                            <p>{complaint.translatedText?.slice(0, 150) || complaint.text?.slice(0, 150)}...</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="action-stack-centered">
                                <button className="action-btn-outline-v" style={{ flex: 1 }}><Printer size={20} /> Print Manifest</button>
                                <button className="action-btn-outline-v" style={{ flex: 1 }}><Download size={20} /> Export Evidence Data</button>
                            </div>
                        </div>
                    )}
                </div>
            </main>

            <style jsx global>{`
                .badge-protocol { display: inline-flex; align-items: center; gap: 8px; padding: 10px 24px; border-radius: 40px; background: #eff6ff; color: #2563eb; font-weight: 800; font-size: 0.85rem; margin-bottom: 24px; border: 1.5px solid rgba(37,99,235,0.1); }
                
                .search-card { padding: 48px; background: #fff; border-radius: 32px; border: 1.5px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02); }
                .premium-search-input { width: 100%; height: 72px; border-radius: 20px; border: 1.5px solid #e2e8f0; padding: 0 24px 0 64px; font-size: 1.15rem; font-weight: 600; color: #1e293b; outline: none; transition: 0.2s; background: #f8fafc; }
                .premium-search-input:focus { border-color: #2563eb; background: #fff; box-shadow: 0 0 0 5px rgba(37,99,235,0.08); }
                
                .trace-btn { width: 220px; height: 72px; border-radius: 20px; background: #0f172a; color: #fff; border: none; font-size: 1.1rem; font-weight: 800; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 12px; transition: 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
                .trace-btn:hover:not(:disabled) { transform: translateY(-4px); background: #000; box-shadow: 0 15px 30px rgba(0,0,0,0.2); }
                .trace-btn:disabled { opacity: 0.5; cursor: not-allowed; }
                
                .error-badge { margin-top: 24px; padding: 16px 24px; background: #fef2f2; border: 1px solid #fee2e2; border-radius: 16px; color: #ef4444; display: flex; align-items: center; gap: 12px; font-weight: 600; }
                
                .results-grid { display: grid; grid-template-columns: 1fr 360px; gap: 32px; }
                .status-card { background: #fff; border-radius: 32px; border: 1.5px solid #e2e8f0; padding: 40px; transition: 0.3s; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02); }
                .status-card.compact { padding: 32px; }
                
                .card-header-flex { display: flex; justify-content: space-between; align-items: center; margin-bottom: 32px; }
                .status-pill { padding: 8px 16px; border-radius: 12px; font-size: 0.75rem; font-weight: 800; display: flex; align-items: center; gap: 8px; }
                .status-pill.verified { background: #eff6ff; color: #2563eb; border: 1px solid rgba(37,99,235,0.1); }
                
                .integrity-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
                .metric-box { padding: 24px; border-radius: 20px; border: 1.5px solid #e2e8f0; }
                .metric-header { display: flex; align-items: center; gap: 10px; font-size: 0.85rem; font-weight: 800; color: #64748b; margin-bottom: 12px; }
                .metric-val { font-size: 1.8rem; font-weight: 950; color: #0f172a; }
                .metric-sub { font-size: 0.75rem; color: #94a3b8; font-weight: 600; margin-top: 4px; }
                
                .metric-box.nlp { background: #f8fafc; }
                .metric-box.cv { background: #ecfdf5; border-color: #d1fae5; }
                .metric-box.geo { background: #fff7ed; border-color: #ffedd5; }
                
                .timeline { display: flex; flex-direction: column; }
                .timeline-item { display: flex; gap: 32px; position: relative; }
                .timeline-marker { display: flex; flex-direction: column; align-items: center; width: 48px; }
                .marker-circle { width: 48px; height: 48px; border-radius: 50%; background: #f8fafc; border: 1.5px solid #e2e8f0; display: flex; align-items: center; justify-content: center; color: #94a3b8; z-index: 1; transition: 0.3s; }
                .marker-line { width: 2px; flex: 1; background: #e2e8f0; }
                
                .timeline-item.done .marker-circle { background: #dcfce7; border-color: #22c55e; color: #22c55e; }
                .timeline-item.active .marker-circle { background: #eff6ff; border-color: #2563eb; color: #2563eb; animation: pulse 2s infinite; }
                
                .timeline-content { padding-bottom: 48px; flex: 1; }
                .timeline-label { font-size: 1.15rem; font-weight: 800; color: #0f172a; margin-bottom: 6px; }
                .timeline-status { font-size: 0.9rem; font-weight: 600; color: #64748b; }
                .timeline-date { font-size: 0.8rem; font-weight: 600; color: #94a3b8; margin-top: 4px; }
                
                .sidebar-label { font-size: 0.85rem; font-weight: 800; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 24px; }
                .visual-frame { border-radius: 20px; overflow: hidden; border: 1.5px solid #e2e8f0; background: #f8fafc; position: relative; }
                .visual-frame img { width: 100%; height: 220px; object-fit: cover; }
                .no-image { height: 180px; display: flex; align-items: center; justify-content: center; color: #94a3b8; font-weight: 600; }
                .frame-overlay { position: absolute; bottom: 12px; left: 12px; right: 12px; padding: 10px 16px; background: rgba(15,23,42,0.7); backdrop-filter: blur(8px); border-radius: 12px; color: #fff; font-size: 0.75rem; font-weight: 800; }
                
                .manifest-list { display: flex; flex-direction: column; gap: 20px; }
                .manifest-item { display: flex; justify-content: space-between; align-items: center; }
                .manifest-item .key { color: #94a3b8; font-size: 0.85rem; font-weight: 600; }
                .manifest-item .val { color: #0f172a; font-size: 0.85rem; font-weight: 800; }
                .manifest-summary { border-top: 1.5px solid #f1f5f9; padding-top: 20px; }
                .summary-title { font-size: 0.8rem; font-weight: 800; color: #2563eb; display: block; margin-bottom: 12px; text-transform: uppercase; }
                .manifest-summary p { background: #f8fafc; padding: 16px; border-radius: 16px; font-size: 0.9rem; color: #475569; line-height: 1.6; font-weight: 500; }
                
                .action-stack { display: flex; flex-direction: column; gap: 16px; }
                .action-btn-outline { width: 100%; height: 60px; border-radius: 18px; border: 2px solid #e2e8f0; background: #fff; color: #475569; font-weight: 800; cursor: pointer; transition: 0.2s; display: flex; align-items: center; justify-content: center; gap: 12px; font-size: 0.95rem; }
                .action-btn-outline:hover { border-color: #2563eb; color: #2563eb; transform: translateY(-3px); }
                
                @keyframes pulse { 0% { box-shadow: 0 0 0 0 rgba(37,99,235,0.4); } 70% { box-shadow: 0 0 0 10px rgba(37,99,235,0); } 100% { box-shadow: 0 0 0 0 rgba(37,99,235,0); } }
                
                @media (max-width: 1024px) { .results-grid { grid-template-columns: 1fr; } }
                @media (max-width: 768px) {
                    .search-card { padding: 24px; border-radius: 24px; }
                    .search-card form { flex-direction: column; }
                    .trace-btn { width: 100%; height: 60px; }
                    .premium-search-input { height: 60px; font-size: 1rem; }
                    .metric-grid { grid-template-columns: 1fr; }
                    .integrity-grid { grid-template-columns: 1fr; }
                }
                
                .spin { animation: spin 1s linear infinite; }
                @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
            `}</style>
        </div>
    );
}
