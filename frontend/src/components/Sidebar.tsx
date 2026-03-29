import { LayoutDashboard, Bell, Users, LogOut, MessageSquare, Menu, X, Globe } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';

const navItems = [
    { label: 'Dashboard', icon: <LayoutDashboard size={18} />, href: '/' },
    { label: 'Profiles', icon: <Users size={18} />, href: '/users' },
    { label: 'Complaints', icon: <MessageSquare size={18} />, href: '/complaints' },
];

const bottomItems = [
    { label: 'Notifications', icon: <Bell size={18} />, href: '/notifications' },
];

export default function Sidebar() {
    const pathname = usePathname();
    const [isOpen, setIsOpen] = useState(false);
    const [location, setLocation] = useState<{ state: string; district: string } | null>(null);

    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => {
        const s = sessionStorage.getItem('selectedState');
        const d = sessionStorage.getItem('selectedDistrict');
        if (s || d) {
            setLocation({ state: s || '', district: d || '' });
        }
    }, []);

    const toggleSidebar = () => setIsOpen(!isOpen);

    return (
        <>
            {/* Mobile Menu Toggle */}
            <div className="mobile-only" style={{ 
                position: 'fixed', top: 20, right: 20, zIndex: 10001,
                width: 44, height: 44, borderRadius: 12, background: '#fff',
                border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(0,0,0,0.05)', cursor: 'pointer'
            }} onClick={toggleSidebar}>
                {isOpen ? <X size={22} color="#1e293b" /> : <Menu size={22} color="#1e293b" />}
            </div>

            {/* Mobile Backdrop */}
            {isOpen && (
                <div className="mobile-only" style={{ 
                    position: 'fixed', inset: 0, background: 'rgba(30, 41, 59, 0.4)', 
                    backdropFilter: 'blur(4px)', zIndex: 999 
                }} onClick={toggleSidebar} />
            )}

            <aside style={{
                width: 260,
                minHeight: '100vh',
                background: '#ffffff',
                borderRight: '1px solid #e2e8f0',
                display: 'flex',
                flexDirection: 'column',
                padding: '32px 16px',
                flexShrink: 0,
                position: 'fixed',
                left: 0,
                top: 0,
                bottom: 0,
                transform: `translateX(${isOpen ? '0' : '-100%'})`,
                transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                zIndex: 1000,
                boxShadow: isOpen ? '20px 0 50px -10px rgba(0,0,0,0.1)' : 'none'
            }} className="responsive-sidebar">
                
                {/* Branding Section */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '0 12px 48px' }}>
                    <div style={{
                        width: 40, height: 40, borderRadius: 10,
                        background: '#2563eb',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        boxShadow: '0 8px 16px rgba(37, 99, 235, 0.2)'
                    }}>
                        <Globe size={22} color="#fff" />
                    </div>
                    <div>
                        <div style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 900, fontSize: '1.4rem', color: '#1e293b', letterSpacing: '-0.03em', textTransform: 'uppercase', lineHeight: 1 }}>
                            CIVIC<span style={{ color: '#2563eb' }}>S</span>ENSE
                        </div>
                        <div style={{ fontSize: '0.65rem', fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: 4 }}>Command Center</div>
                    </div>
                </div>

                {/* Primary Navigation */}
                <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {navItems.map(item => {
                        const active = pathname === item.href;
                        return (
                            <Link key={item.href} href={item.href} style={{ textDecoration: 'none' }} onClick={() => setIsOpen(false)}>
                                <div style={{
                                    display: 'flex', alignItems: 'center', gap: 12,
                                    padding: '12px 16px', borderRadius: 12,
                                    background: active ? '#eff6ff' : 'transparent',
                                    color: active ? '#2563eb' : '#64748b',
                                    fontSize: '0.95rem', fontWeight: active ? 700 : 500,
                                    transition: 'all 0.2s',
                                    cursor: 'pointer',
                                }}
                                    className="sidebar-item"
                                >
                                    <span style={{ color: active ? '#2563eb' : 'inherit', transform: active ? 'scale(1.1)' : 'none', transition: '0.2s' }}>{item.icon}</span>
                                    <span>{item.label}</span>
                                </div>
                            </Link>
                        );
                    })}
                </nav>

                {/* Regional/Bottom Context */}
                <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 6, paddingTop: 24 }}>
                    <div style={{ paddingBottom: 24, marginBottom: 24, borderBottom: '1px solid #f1f5f9' }}>
                         <div style={{ padding: '16px', borderRadius: 16, background: '#f8fafc', border: '1px solid #f1f5f9' }}>
                             <div style={{ fontSize: '0.7rem', fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', marginBottom: 4 }}>Regional Node</div>
                             <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#1e293b' }}>{location?.district || 'General'}</div>
                         </div>
                    </div>

                    {bottomItems.map(item => {
                        const active = pathname === item.href;
                        return (
                            <Link key={item.href} href={item.href} style={{ textDecoration: 'none' }} onClick={() => setIsOpen(false)}>
                                <div style={{
                                    display: 'flex', alignItems: 'center', gap: 12,
                                    padding: '12px 16px', borderRadius: 12,
                                    background: active ? '#eff6ff' : 'transparent',
                                    color: active ? '#2563eb' : '#64748b',
                                    fontSize: '0.95rem', fontWeight: 700,
                                    transition: 'all 0.2s',
                                    cursor: 'pointer',
                                }}
                                >
                                    <span>{item.icon}</span>
                                    <span>{item.label}</span>
                                </div>
                            </Link>
                        );
                    })}

                    <button
                        onClick={() => {
                            sessionStorage.removeItem('userRole');
                            window.location.href = '/login';
                        }}
                        style={{
                            display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', borderRadius: 12,
                            color: '#ef4444', fontSize: '0.95rem', cursor: 'pointer', transition: 'all 0.2s',
                            background: 'transparent', border: 'none', width: '100%', textAlign: 'left',
                            fontFamily: 'inherit', fontWeight: 700, marginTop: 12
                        }}
                    >
                        <LogOut size={18} />
                        Sign Out
                    </button>
                </div>
            </aside>

            {/* Injected CSS for Sidebar Responsiveness */}
            <style jsx global>{`
                @media (min-width: 1025px) {
                    .responsive-sidebar {
                        transform: translateX(0) !important;
                        position: sticky !important;
                    }
                    .mobile-only {
                        display: none !important;
                    }
                }
                @media (max-width: 1024px) {
                    .desktop-only {
                        display: none !important;
                    }
                    .responsive-sidebar {
                        box-shadow: 0 10px 50px rgba(0,0,0,0.1) !important;
                    }
                }
                .sidebar-item:hover {
                    background: #f8fafc !important;
                    color: #1e293b !important;
                    transform: translateX(4px);
                }
            `}</style>
        </>
    );
}
