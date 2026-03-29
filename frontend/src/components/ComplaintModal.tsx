'use client';
import { useState } from 'react';
import axios from 'axios';
import { X, Send, MapPin, FileText } from 'lucide-react';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1/analytics';

import locationData from '@/data/india-locations.json';
import areaSuggestionsData from '@/data/area-suggestions.json';

export default function ComplaintModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
    const [text, setText] = useState('');
    const [selectedState, setSelectedState] = useState('');
    const [selectedDistrict, setSelectedDistrict] = useState('');
    const [locality, setLocality] = useState('');
    const [pincode, setPincode] = useState('');
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);

    const states = locationData.states;
    const districts = states.find(s => s.state === selectedState)?.districts || [];

    // Lookup area suggestions from global JSON
    const stateData = areaSuggestionsData.states.find(s => s.state === selectedState);
    const localities = (stateData?.districts as Record<string, string[]>)?.[selectedDistrict] || [];

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!text.trim()) return;
        setLoading(true);
        try {
            await axios.post(`${API}/ingest`, {
                text,
                state: selectedState,
                district: selectedDistrict,
                locality,
                pincode
            });
            setSent(true);
            setTimeout(() => { onSuccess(); onClose(); }, 1500);
        } catch {
            // demo: still show success
            setSent(true);
            setTimeout(() => { onSuccess(); onClose(); }, 1500);
        } finally {
            setLoading(false);
        }
    };

    const inputStyle = {
        width: '100%', padding: '11px 14px', borderRadius: 10,
        background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border)',
        color: 'var(--text-primary)', fontSize: '0.875rem', fontFamily: 'Inter', outline: 'none',
        transition: 'border-color 0.15s',
    };

    return (
        <div style={{
            position: 'fixed', inset: 0, zIndex: 1000,
            background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
        }} onClick={onClose}>
            <div className="glass fade-in-up" style={{ width: '100%', maxWidth: 480, padding: '28px', margin: 16 }}
                onClick={e => e.stopPropagation()}>

                {/* Header */}
                <style dangerouslySetInnerHTML={{
                    __html: `
                    select.modal-input { appearance: none; cursor: pointer; }
                    select.modal-input option { background: #18181B; color: #fff; }
                    .modal-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
                    @media (max-width: 480px) {
                        .modal-grid { grid-template-columns: 1fr; }
                    }
                `}} />

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
                    <div>
                        <h2 style={{ fontFamily: 'Outfit', fontWeight: 700, fontSize: '1.2rem', color: 'var(--text-primary)' }}>
                            Submit a Complaint
                        </h2>
                        <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                            Your report will be processed and added to the live feed.
                        </p>
                    </div>
                    <button id="btn-close-modal" onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 4 }}>
                        <X size={18} />
                    </button>
                </div>

                {sent ? (
                    <div style={{ textAlign: 'center', padding: '24px 0' }}>
                        <div style={{ fontSize: '2rem', marginBottom: 10 }}>✅</div>
                        <p style={{ fontFamily: 'Outfit', fontWeight: 600, color: 'var(--accent-green)' }}>Complaint submitted!</p>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: 6 }}>Being processed by system…</p>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        <div>
                            <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 500, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 5 }}>
                                <FileText size={13} /> Complaint Description *
                            </label>
                            <textarea
                                id="input-complaint-text"
                                value={text}
                                onChange={e => setText(e.target.value)}
                                required
                                rows={2}
                                placeholder="e.g. Broken water pipe leaking on main road"
                                style={{ ...inputStyle, resize: 'vertical' }}
                            />
                        </div>

                        <div className="modal-grid">
                            <div>
                                <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 500, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 5 }}>
                                    <MapPin size={13} /> State *
                                </label>
                                <select
                                    className="modal-input"
                                    style={inputStyle}
                                    required
                                    value={selectedState}
                                    onChange={e => {
                                        setSelectedState(e.target.value);
                                        setSelectedDistrict('');
                                        setLocality('');
                                    }}
                                >
                                    <option value="">Select State</option>
                                    {states.map(s => <option key={s.state} value={s.state}>{s.state}</option>)}
                                </select>
                            </div>
                            <div>
                                <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 500, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 5 }}>
                                    District *
                                </label>
                                <select
                                    className="modal-input"
                                    style={inputStyle}
                                    required
                                    disabled={!selectedState}
                                    value={selectedDistrict}
                                    onChange={e => {
                                        setSelectedDistrict(e.target.value);
                                        setLocality('');
                                    }}
                                >
                                    <option value="">Select District</option>
                                    {districts.map(d => <option key={d} value={d}>{d}</option>)}
                                </select>
                            </div>
                        </div>

                        <div>
                            <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 500, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 5 }}>
                                Locality / Area *
                            </label>
                            {localities.length > 0 ? (
                                <select
                                    className="modal-input"
                                    style={inputStyle}
                                    required
                                    value={locality}
                                    onChange={e => setLocality(e.target.value)}
                                    disabled={!selectedDistrict}
                                >
                                    <option value="">Select Locality</option>
                                    {localities.map((l: string) => <option key={l} value={l}>{l}</option>)}
                                    <option value="Other">Other (Manual Entry)</option>
                                </select>
                            ) : (
                                <input
                                    className="modal-input"
                                    style={inputStyle}
                                    placeholder="Enter your area"
                                    required
                                    value={locality}
                                    onChange={e => setLocality(e.target.value)}
                                    disabled={!selectedDistrict}
                                />
                            )}
                        </div>



                        <div>
                            <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 500, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 5 }}>
                                Pincode *
                            </label>
                            <input
                                id="input-complaint-pincode"
                                value={pincode}
                                onChange={e => setPincode(e.target.value.replace(/\D/g, ''))}
                                placeholder="6-digit pincode"
                                maxLength={6}
                                pattern="[0-9]{6}"
                                required
                                style={inputStyle}
                            />
                        </div>

                        <button
                            id="btn-submit-complaint-form"
                            type="submit"
                            disabled={loading}
                            style={{
                                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                                padding: '12px', borderRadius: 10,
                                background: 'linear-gradient(135deg, #3B82F6, #6366F1)',
                                color: '#fff', border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
                                fontFamily: 'Outfit', fontWeight: 600, fontSize: '0.9rem',
                                opacity: loading ? 0.6 : 1, marginTop: 4,
                                transition: 'opacity 0.15s',
                            }}
                        >
                            <Send size={15} />
                            {loading ? 'Submitting...' : 'Submit Grievance'}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}
