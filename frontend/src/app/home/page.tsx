'use client';

import { useState, useEffect } from 'react';
import {
    Landmark, Send, ShieldCheck, Zap, Smartphone, MapPin,
    Instagram, Twitter, Linkedin,
    Droplets, Car, Lightbulb, HeartPulse, CheckCircle, TrendingUp
} from 'lucide-react';
import Link from 'next/link';
import ComplaintModal from '@/components/ComplaintModal';

export default function PublicHomePage() {
    const [modalOpen, setModalOpen] = useState(false);
    const [mounted, setMounted] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 50);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    if (!mounted) return null;

    return (
        <div style={{
            minHeight: '100vh',
            background: '#0B0D11',
            color: '#F4F4F5',
            fontFamily: "'Inter', sans-serif",
            overflowX: 'hidden'
        }}>
            {/* Clean CSS Overlay */}
            <style dangerouslySetInnerHTML={{
                __html: `
                @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600&display=swap');
                
                .nav-blur {
                    background: ${scrolled ? 'rgba(11, 13, 17, 0.85)' : 'transparent'};
                    backdrop-filter: ${scrolled ? 'blur(12px)' : 'none'};
                    border-bottom: 1px solid ${scrolled ? 'rgba(255, 255, 255, 0.05)' : 'transparent'};
                    transition: all 0.3s ease;
                }

                .hero-section {
                    padding: 160px 8% 100px;
                    display: grid;
                    grid-template-columns: 1.1fr 1fr;
                    gap: 60px;
                    align-items: center;
                    max-width: 1400px;
                    margin: 0 auto;
                }

                @media (max-width: 991px) {
                    .hero-section {
                        grid-template-columns: 1fr;
                        text-align: center;
                        padding-top: 120px;
                    }
                }

                .card-clean {
                    background: rgba(255, 255, 255, 0.02);
                    border: 1px solid rgba(255, 255, 255, 0.06);
                    border-radius: 24px;
                    padding: 32px;
                    transition: all 0.3s ease;
                }
                .card-clean:hover {
                    background: rgba(255, 255, 255, 0.04);
                    border-color: rgba(59, 130, 246, 0.3);
                    transform: translateY(-5px);
                }

                .btn-primary {
                    background: #3B82F6;
                    color: #fff;
                    font-weight: 600;
                    padding: 16px 32px;
                    border-radius: 12px;
                    border: none;
                    cursor: pointer;
                    display: inline-flex;
                    align-items: center;
                    gap: 10px;
                    transition: 0.2s;
                    font-family: 'Outfit';
                    text-decoration: none;
                }
                .btn-primary:hover {
                    background: #2563EB;
                    box-shadow: 0 4px 20px rgba(59, 130, 246, 0.2);
                }

                .btn-outline {
                    background: transparent;
                    color: #fff;
                    font-weight: 600;
                    padding: 15px 32px;
                    border-radius: 12px;
                    border: 1px solid rgba(255, 255, 255, 0.15);
                    cursor: pointer;
                    transition: 0.2s;
                    text-decoration: none;
                }
                .btn-outline:hover {
                    background: rgba(255, 255, 255, 0.05);
                }

                .indian-badge {
                    display: inline-flex;
                    padding: 6px 14px;
                    background: rgba(255, 153, 51, 0.08);
                    border: 1px solid rgba(255, 153, 51, 0.2);
                    border-bottom-color: rgba(19, 136, 8, 0.5);
                    border-radius: 8px;
                    color: #FF9933;
                    font-size: 0.75rem;
                    font-weight: 600;
                    margin-bottom: 24px;
                    letter-spacing: 0.02em;
                }
                @media (max-width: 768px) {
                    .discovery-grid { grid-template-columns: 1fr !important; }
                }
            `}} />

            {/* Navigation */}
            <nav className="nav-blur" style={{
                padding: '16px 6%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 36, height: 36, background: '#3B82F6', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Landmark size={20} color="#fff" />
                    </div>
                    <span style={{ fontFamily: 'Outfit', fontWeight: 600, fontSize: '1.25rem', color: '#fff' }}>CivicSense <span style={{ color: '#3B82F6' }}>AI</span></span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
                    <Link href="/login" style={{ color: '#A1A1AA', textDecoration: 'none', fontSize: '0.85rem', fontWeight: 500 }}>Gov Portal</Link>
                    <Link href="/submit-complaint" className="btn-primary" style={{ padding: '10px 22px', fontSize: '0.85rem' }}>
                        Report Issue
                    </Link>
                </div>
            </nav>

            {/* Hero Section */}
            <header className="hero-section">
                <div>
                    <div className="indian-badge">🇮🇳 DIGITAL INDIA INITIATIVE</div>
                    <h1 style={{
                        fontSize: 'clamp(2.5rem, 5vw, 4rem)', fontFamily: 'Outfit', fontWeight: 600,
                        lineHeight: 1.1, color: '#FFFFFF', marginBottom: 24
                    }}>
                        Community Feedback for <br />
                        <span style={{ color: '#3B82F6' }}>Local Action.</span>
                    </h1>
                    <p style={{ color: '#94A3B8', fontSize: '1.15rem', lineHeight: 1.6, marginBottom: 40, maxWidth: 500 }}>
                        We transform public grievances into area action. Our system analyzes feedback and trends to help government bodies act on what matters most to you.
                    </p>
                    <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                        <Link href="/submit-complaint" className="btn-primary">
                            File a Grievance <Send size={16} />
                        </Link>
                        <Link href="/status" className="btn-outline">Track Status</Link>
                    </div>
                </div>
                <div style={{ position: 'relative' }}>
                    <div style={{
                        background: 'radial-gradient(circle, rgba(59, 130, 246, 0.1) 0%, transparent 70%)',
                        position: 'absolute', inset: -50, zIndex: -1
                    }} />
                    <img
                        src="/indian_citizen_reporting_vector_1772657839719.png"
                        alt="Indian Citizen"
                        style={{ width: '100%', borderRadius: 32, opacity: 0.95 }}
                    />
                </div>
            </header>

            {/* How it works */}
            <section style={{ padding: '100px 6%', background: '#0D0F14' }}>
                <div style={{ textAlign: 'center', marginBottom: 80 }}>
                    <h2 style={{ fontSize: '2.5rem', fontFamily: 'Outfit', fontWeight: 600, marginBottom: 16 }}>Simple 3-Step Process</h2>
                    <p style={{ color: '#94A3B8' }}>Technology that works for everyone in Bharat.</p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24, maxWidth: 1200, margin: '0 auto' }}>
                    {[
                        { step: '01', title: 'Collect Reports', desc: 'We collect reports from direct submissions and other public channels instantly.', icon: <Smartphone color="#3B82F6" /> },
                        { step: '02', title: 'Analyze Issues', desc: 'Our system performs deep analysis, categorization, and area-mapping of every report.', icon: <Zap color="#F59E0B" /> },
                        { step: '03', title: 'Local Priorities', desc: 'Common issues and major spikes are instantly flagged for immediate government action.', icon: <ShieldCheck color="#10B981" /> }
                    ].map((item, i) => (
                        <div key={i} className="card-clean">
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
                                <div style={{ width: 48, height: 48, background: 'rgba(255,255,255,0.03)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    {item.icon}
                                </div>
                                <span style={{ fontFamily: 'Outfit', color: 'rgba(255,255,255,0.1)', fontSize: '2.5rem', fontWeight: 600 }}>{item.step}</span>
                            </div>
                            <h3 style={{ fontFamily: 'Outfit', fontWeight: 500, fontSize: '1.4rem', marginBottom: 12 }}>{item.title}</h3>
                            <p style={{ color: '#94A3B8', fontSize: '0.95rem', lineHeight: 1.5 }}>{item.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Indian Context Vector Section */}
            <section style={{ padding: '120px 6%' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: 80, alignItems: 'center', maxWidth: 1200, margin: '0 auto' }}>
                    <div>
                        <img
                            src="/smart_city_system_vector_1772657877530.png"
                            alt="Smart City Network"
                            style={{ width: '100%', borderRadius: 24, border: '1px solid rgba(255,255,255,0.05)' }}
                        />
                    </div>
                    <div>
                        <h2 style={{ fontSize: '2.5rem', fontFamily: 'Outfit', fontWeight: 600, marginBottom: 24 }}>Unified Municipal Command</h2>
                        <p style={{ color: '#94A3B8', fontSize: '1.1rem', lineHeight: 1.6, marginBottom: 32 }}>
                            We collect data from multiple channels—Web portals, social media, and local sensors—to give government agencies a holistic view of the city's health.
                        </p>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                            {[
                                { title: 'Area Feedback', text: 'Issues identified by pin-code and sector.' },
                                { title: 'Simple Reporting', text: 'Easy to use for every citizen.' },
                                { title: 'Live Progress', text: 'Real-time track of your reports.' },
                                { title: 'Auto-Routing', text: 'Bridges reports to the right official.' }
                            ].map((p, i) => (
                                <div key={i}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#3B82F6', fontWeight: 600, fontSize: '0.9rem', marginBottom: 8 }}>
                                        <CheckCircle size={14} /> {p.title}
                                    </div>
                                    <p style={{ fontSize: '0.85rem', color: '#64748B' }}>{p.text}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Categories Section (Cleaned) */}
            <section style={{ padding: '100px 6%', background: '#0D0F14' }}>
                <div style={{ textAlign: 'center', marginBottom: 60 }}>
                    <h2 style={{ fontSize: '2.5rem', fontFamily: 'Outfit', fontWeight: 600 }}>Reporting Categories</h2>
                    <p style={{ color: '#94A3B8', marginTop: 10 }}>Optimized workflows for common civic issues in India.</p>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 20, maxWidth: 1200, margin: '0 auto' }}>
                    {[
                        { title: 'Water Management', icon: <Droplets color="#3B82F6" size={24} />, desc: 'Leaks, supply issues, and contamination.' },
                        { title: 'Infrastructure', icon: <Car color="#10B981" size={24} />, desc: 'Potholes, road damage, and bridge safety.' },
                        { title: 'Public Energy', icon: <Lightbulb color="#F59E0B" size={24} />, desc: 'Street lights, grid failure, and power cuts.' },
                        { title: 'City Health', icon: <HeartPulse color="#EF4444" size={24} />, desc: 'Waste management and sewage disposal.' }
                    ].map((cat, i) => (
                        <div key={i} className="card-clean" style={{ padding: '24px' }}>
                            <div style={{ marginBottom: 16 }}>{cat.icon}</div>
                            <h4 style={{ fontFamily: 'Outfit', fontWeight: 500, fontSize: '1.15rem', marginBottom: 8 }}>{cat.title}</h4>
                            <p style={{ color: '#64748B', fontSize: '0.85rem' }}>{cat.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Public Transparency Section */}
            <section style={{ padding: '100px 6%' }}>
                <div style={{ textAlign: 'center', marginBottom: 60 }}>
                    <h2 style={{ fontSize: '2.5rem', fontFamily: 'Outfit', fontWeight: 600 }}>Public Transparency</h2>
                    <p style={{ color: '#94A3B8', marginTop: 10 }}>Live metrics showing area challenges across major Indian cities.</p>
                </div>

                <div className="discovery-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, maxWidth: 1200, margin: '0 auto' }}>
                    <div className="card-clean">
                        <h4 style={{ fontFamily: 'Outfit', fontSize: '1.2rem', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 10 }}>
                            <TrendingUp size={20} color="#3B82F6" /> Top Issues (Today)
                        </h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                            {[
                                { issue: 'Water Supply', count: '840+', trend: '+12%', color: '#3B82F6' },
                                { issue: 'Traffic Gridlock', count: '620+', trend: '+5%', color: '#F59E0B' },
                                { issue: 'Power Outages', count: '410+', trend: '-3%', color: '#10B981' }
                            ].map((item, i) => (
                                <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                    <span style={{ color: '#E4E4E7', fontWeight: 500 }}>{item.issue}</span>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                        <span style={{ color: item.color, fontWeight: 700 }}>{item.count}</span>
                                        <span style={{ fontSize: '0.75rem', color: item.trend.startsWith('+') ? '#EF4444' : '#10B981' }}>{item.trend}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="card-clean">
                        <h4 style={{ fontFamily: 'Outfit', fontSize: '1.2rem', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 10 }}>
                            <MapPin size={20} color="#3B82F6" /> Report Density by Area
                        </h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                            {[
                                { city: 'New Delhi', signals: '2,410', status: 'Rising' },
                                { city: 'Mumbai', signals: '1,850', status: 'Stable' },
                                { city: 'Bangalore', signals: '1,240', status: 'Improving' }
                            ].map((item, i) => (
                                <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                    <span style={{ color: '#E4E4E7', fontWeight: 500 }}>{item.city}</span>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                        <span style={{ color: '#fff' }}>{item.signals}</span>
                                        <div style={{ padding: '4px 8px', borderRadius: 4, background: 'rgba(255,255,255,0.05)', fontSize: '0.7rem', color: '#64748B' }}>
                                            {item.status}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Simplified CTA */}
            <section style={{ padding: '100px 6%', textAlign: 'center' }}>
                <div style={{ maxWidth: 700, margin: '0 auto' }}>
                    <h2 style={{ fontSize: '2.5rem', fontFamily: 'Outfit', fontWeight: 600, marginBottom: 20 }}>Join +20,000 Active Citizens</h2>
                    <p style={{ color: '#94A3B8', marginBottom: 32 }}>Your reports help the government prioritize important projects. One report can change a neighborhood.</p>
                    <Link href="/submit-complaint" className="btn-primary" style={{ padding: '18px 48px', fontSize: '1.1rem', textDecoration: 'none' }}>
                        Raise Your First Grievance Now
                    </Link>
                </div>
            </section>

            {/* Minimalist Footer */}
            <footer style={{ padding: '80px 6% 40px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 40, maxWidth: 1200, margin: '0 auto' }}>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
                            <div style={{ width: 30, height: 30, background: '#3B82F6', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Landmark size={18} color="#fff" />
                            </div>
                            <span style={{ fontFamily: 'Outfit', fontWeight: 600, fontSize: '1.1rem' }}>CivicSense <span style={{ color: '#3B82F6' }}>AI</span></span>
                        </div>
                        <p style={{ color: '#64748B', maxWidth: 300, fontSize: '0.85rem' }}>Next-gen civic engagement platform for modern India. Built for speed and citizen empowerment.</p>
                    </div>
                    <div style={{ display: 'flex', gap: 60 }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            <span style={{ color: '#fff', fontSize: '0.9rem', fontWeight: 600, marginBottom: 8 }}>Quick Links</span>
                            <Link href="/login" style={{ color: '#64748B', textDecoration: 'none', fontSize: '0.85rem' }}>Government Portal</Link>
                            <Link href="#" style={{ color: '#64748B', textDecoration: 'none', fontSize: '0.85rem' }}>Privacy Policy</Link>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            <span style={{ color: '#fff', fontSize: '0.9rem', fontWeight: 600, marginBottom: 8 }}>Connect</span>
                            <div style={{ display: 'flex', gap: 16, color: '#64748B' }}>
                                <Twitter size={18} /> <Linkedin size={18} /> <Instagram size={18} />
                            </div>
                        </div>
                    </div>
                </div>
                <p style={{ textAlign: 'center', marginTop: 60, color: '#334155', fontSize: '0.75rem' }}>© 2026 CivicSense AI. All Rights Reserved.</p>
            </footer>

            {modalOpen && <ComplaintModal onClose={() => setModalOpen(false)} onSuccess={() => { }} />}
        </div>
    );
}
