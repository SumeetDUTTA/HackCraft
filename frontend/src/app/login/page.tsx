'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MessageSquare, Lock, User, ArrowRight, ShieldCheck, HelpCircle } from 'lucide-react';
import Link from 'next/link';
import areaSuggestions from '@/data/area-suggestions.json';
import indiaLocations from '@/data/india-locations.json';

export default function LoginPage() {
    const [role, setRole] = useState<'admin'>('admin');
    const [loading, setLoading] = useState(false);
    
    // Merge datasets dynamically for 100% "Pure" coverage
    const allStatesData = [
        ...areaSuggestions.states.filter(s => s.state === 'Dhaka'), // Keep Bangladesh
        ...indiaLocations.states // Use full India list
    ];

    // Modern Dynamic Region State
    const [selectedState, setSelectedState] = useState('Dhaka');
    const [selectedDistrict, setSelectedDistrict] = useState('Narayanganj');
    
    const router = useRouter();

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        sessionStorage.setItem('selectedState', selectedState);
        sessionStorage.setItem('selectedDistrict', selectedDistrict);
        setTimeout(() => {
            sessionStorage.setItem('userRole', role);
            router.push('/');
        }, 1000);
    };

    // Get available states names
    const states = allStatesData.map(s => s.state).sort();
    
    // Get districts for current state
    const currentStateObj = allStatesData.find(s => s.state === selectedState);
    const districts = (currentStateObj as any)?.districts 
        ? (Array.isArray((currentStateObj as any).districts) ? (currentStateObj as any).districts : Object.keys((currentStateObj as any).districts))
        : [];

    return (
        <div className="fade-in" style={{ 
            minHeight: '100vh', 
            background: '#f8fafc', 
            display: 'flex', 
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
            fontFamily: 'Outfit, sans-serif'
        }}>
            {/* Logo Section */}
            <div style={{ marginBottom: 40, textAlign: 'center' }}>
                <div style={{ 
                    width: 56, height: 56, borderRadius: 16, 
                    background: '#2563eb', 
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    margin: '0 auto 16px',
                    boxShadow: '0 8px 16px rgba(37, 99, 235, 0.2)'
                }}>
                    <MessageSquare size={30} color="#fff" />
                </div>
                <h1 style={{ fontWeight: 800, fontSize: '1.8rem', color: '#1e293b', letterSpacing: '-0.02em', textTransform: 'uppercase' }}>
                    CivicSense <span style={{ color: '#2563eb' }}>Intelligence</span>
                </h1>
                <p style={{ color: '#64748b', fontSize: '0.95rem', marginTop: 8 }}>Official Administrative Command Center</p>
            </div>

            {/* Login Card */}
            <form onSubmit={handleLogin} style={{ 
                width: '100%', maxWidth: 420, padding: '40px',
                background: '#ffffff', borderRadius: 24,
                boxShadow: '0 10px 25px -5px rgba(0,0,0,0.05), 0 8px 10px -6px rgba(0,0,0,0.05)'
            }}>
                <div style={{ marginBottom: 32 }}>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: 8, color: '#1e293b' }}>Management Login</h2>
                    <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Select your operational region and enter credentials.</p>
                </div>

                {/* Dynamic Region Selection */}
                <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
                    <div style={{ flex: 1 }}>
                        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#64748b', marginBottom: 6, textTransform: 'uppercase' }}>State / Division</label>
                        <select 
                            value={selectedState}
                            onChange={(e) => {
                                const newState = e.target.value;
                                setSelectedState(newState);
                                const stateObj = allStatesData.find(s => s.state === newState) as any;
                                const newDists = stateObj?.districts ? (Array.isArray(stateObj.districts) ? stateObj.districts : Object.keys(stateObj.districts)) : [];
                                if (newDists.length) setSelectedDistrict(newDists[0]);
                            }}
                            style={{ width: '100%', height: 44, borderRadius: 12, border: '1px solid #e2e8f0', padding: '0 12px', fontSize: '0.9rem', fontWeight: 600, color: '#1e293b', outline: 'none', background: '#f8fafc' }}
                        >
                            {states.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>
                    <div style={{ flex: 1 }}>
                        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#64748b', marginBottom: 6, textTransform: 'uppercase' }}>District</label>
                        <select 
                            value={selectedDistrict}
                            onChange={(e) => setSelectedDistrict(e.target.value)}
                            style={{ width: '100%', height: 44, borderRadius: 12, border: '1px solid #e2e8f0', padding: '0 12px', fontSize: '0.9rem', fontWeight: 600, color: '#1e293b', outline: 'none', background: '#f8fafc' }}
                        >
                            {districts.map((d: string) => <option key={d} value={d}>{d}</option>)}
                        </select>
                    </div>
                </div>

                {/* Inputs */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginBottom: 32 }}>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#64748b', marginBottom: 8 }}>Management ID</label>
                        <div style={{ position: 'relative' }}>
                            <User size={18} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                            <input 
                                style={{ 
                                    width: '100%', padding: '12px 16px 12px 44px', background: '#fff', 
                                    border: '1px solid #e2e8f0', borderRadius: 12, color: '#1e293b', 
                                    fontSize: '0.95rem', outline: 'none' 
                                }} 
                                placeholder="Enter ID..." defaultValue="admin_sahil_01" required 
                            />
                        </div>
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#64748b', marginBottom: 8 }}>Access Pin / Password</label>
                        <div style={{ position: 'relative' }}>
                            <Lock size={18} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                            <input 
                                style={{ 
                                    width: '100%', padding: '12px 16px 12px 44px', background: '#fff', 
                                    border: '1px solid #e2e8f0', borderRadius: 12, color: '#1e293b', 
                                    fontSize: '0.95rem', outline: 'none' 
                                }} 
                                type="password" placeholder="••••••••" defaultValue="password" required 
                            />
                        </div>
                    </div>
                </div>

                <button 
                    type="submit" 
                    disabled={loading} 
                    style={{ 
                        width: '100%', height: 52, borderRadius: 14, fontSize: '1rem',
                        background: '#2563eb', color: '#fff', border: 'none', fontWeight: 700,
                        cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                        transition: '0.2s',
                        boxShadow: '0 4px 12px rgba(37, 99, 235, 0.2)'
                    }}
                >
                    {loading ? 'Validating Region...' : 'Enter Command Center'}
                    {!loading && <ArrowRight size={18} />}
                </button>
            </form>

            <div style={{ marginTop: 32, display: 'flex', gap: 32, color: '#94a3b8', fontSize: '0.85rem' }}>
                <Link href="/submit-complaint" style={{ color: 'inherit', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <ShieldCheck size={16} /> Submit Feedback
                </Link>
                <Link href="#" style={{ color: 'inherit', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <HelpCircle size={16} /> Portal Support
                </Link>
            </div>

            <p style={{ marginTop: 48, fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                © 2026 Complaint Management Systems · Secured Session
            </p>
        </div>
    );
}
