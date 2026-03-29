'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, Bell, ChevronDown } from 'lucide-react';
import axios from 'axios';

interface Notification {
  _id: string;
  title: string;
  message: string;
  region: string;
  topic: string;
  severity: string;
  createdAt: string;
}

interface HeaderProps {
  userName?: string;
  placeholder?: string;
}

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1/analytics';

export default function Header({ userName = 'Sahil', placeholder = 'Search report, case ID...' }: HeaderProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [notifLoading, setNotifLoading] = useState(false);

  useEffect(() => {
    const fetchNotifications = async () => {
      setNotifLoading(true);
      try {
        const state = sessionStorage.getItem('selectedState');
        const district = sessionStorage.getItem('selectedDistrict');
        if (!state || !district) {
          setNotifLoading(false);
          return;
        }
        const res = await axios.get(`${API}/alerts`, { params: { state, district } });
        if (res.data.data?.length) {
          setNotifications(res.data.data.slice(0, 4));
        }
      } catch (err) {
        console.warn('Failed to fetch notifications:', err instanceof Error ? err.message : String(err));
      } finally {
        setNotifLoading(false);
      }
    };
    fetchNotifications();
    // Refresh every 30 seconds
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <nav style={{ 
        height: 72, background: '#fff', borderBottom: '1px solid #e2e8f0',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 40px',
        position: 'sticky', top: 0, zIndex: 100
    }}>
        <div style={{ position: 'relative', width: 400 }}>
            <Search size={18} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
            <input 
                className="input-premium" 
                style={{ background: '#f8fafc', paddingLeft: 48, height: 44, border: 'none' }} 
                placeholder={placeholder}
            />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
            {/* Notifications */}
            <div 
              style={{ position: 'relative' }}
              onMouseEnter={() => setShowNotifications(true)}
              onMouseLeave={() => setShowNotifications(false)}
            >
                <div 
                  onClick={() => setShowNotifications(!showNotifications)} 
                  style={{ 
                    position: 'relative', color: '#64748b', cursor: 'pointer', padding: 8, 
                    borderRadius: '50%', background: showNotifications ? '#f1f5f9' : 'transparent', 
                    transition: 'all 0.2s' 
                  }}
                >
                    <Bell size={20} />
                    <div style={{ position: 'absolute', top: 6, right: 6, width: 8, height: 8, background: '#ef4444', borderRadius: '50%', border: '2px solid #fff' }} />
                </div>
                {showNotifications && (
                    <div style={{ position: 'absolute', top: '100%', right: 0, width: 340, background: '#fff', borderRadius: 20, boxShadow: 'var(--shadow-premium)', border: '1px solid #e2e8f0', zIndex: 500, overflow: 'hidden', transform: 'translateY(10px)', animation: 'slideDown 0.2s ease-out' }}>
                        <div style={{ padding: '20px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                           <span style={{ fontWeight: 800, fontSize: '1rem', color: '#1e293b' }}>Recent Notifications</span>
                           <span style={{ fontSize: '0.75rem', color: '#2563eb', fontWeight: 700, cursor: 'pointer' }}>Mark all as read</span>
                        </div>
                        <div style={{ maxHeight: 360, overflowY: 'auto' }}>
                           {notifLoading ? (
                             <div style={{ padding: '20px', textAlign: 'center', color: '#94a3b8', fontSize: '0.9rem' }}>Loading...</div>
                           ) : notifications.length === 0 ? (
                             <div style={{ padding: '20px', textAlign: 'center', color: '#94a3b8', fontSize: '0.9rem' }}>No alerts</div>
                           ) : (
                             notifications.map((alert, idx) => (
                              <Link key={alert._id} href={`/complaints/${idx}`} style={{ textDecoration: 'none', display: 'block' }}>
                                <div style={{ padding: '16px 20px', borderBottom: '1px solid #f8fafc', cursor: 'pointer', position: 'relative' }} className="hover-item">
                                   <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                      <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#1e293b', marginBottom: 2, paddingRight: 10 }}>{alert.message}</div>
                                      <div style={{ width: 6, height: 6, background: '#2563eb', borderRadius: '50%', marginTop: 6 }} />
                                   </div>
                                   <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 500 }}>{alert.region} • <span style={{ color: '#2563eb', fontWeight: 700 }}>{new Date(alert.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span></div>
                                </div>
                              </Link>
                             ))
                           )}
                        </div>
                        <Link href="/notifications" style={{ textDecoration: 'none' }}>
                          <div style={{ padding: '16px', textAlign: 'center', fontSize: '0.85rem', fontWeight: 700, color: '#2563eb', background: '#f8fafc', cursor: 'pointer' }}>
                             View All Notifications
                          </div>
                        </Link>
                    </div>
                )}
            </div>

            <div 
              style={{ position: 'relative' }}
              onMouseEnter={() => setShowUserMenu(true)}
              onMouseLeave={() => setShowUserMenu(false)}
            >
                <div 
                  onClick={() => setShowUserMenu(!showUserMenu)} 
                  style={{ display: 'flex', alignItems: 'center', gap: 12, paddingLeft: 12, cursor: 'pointer' }}
                >
                  <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#ff7a00', overflow: 'hidden', border: showUserMenu ? '2px solid #2563eb' : '2px solid transparent', transition: 'all 0.2s' }}>
                      <img src="https://i.pravatar.cc/150?u=a042581f4e29026704d" alt={userName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#1e293b' }}>{userName}</div>
                    <ChevronDown size={14} color="#64748b" style={{ transform: showUserMenu ? 'rotate(180deg)' : 'none', transition: 'all 0.2s' }} />
                  </div>
                </div>
                {showUserMenu && (
                    <div style={{ position: 'absolute', top: '100%', right: 0, width: 220, background: '#fff', borderRadius: 16, boxShadow: 'var(--shadow-premium)', border: '1px solid #e2e8f0', padding: 8, zIndex: 500, transform: 'translateY(10px)', animation: 'slideDown 0.2s ease-out' }}>
                        <div style={{ padding: '12px 16px', borderRadius: 12, fontSize: '0.85rem', fontWeight: 600, color: '#475569', cursor: 'pointer' }} className="hover-item">My Profile</div>
                        <div style={{ padding: '12px 16px', borderRadius: 12, fontSize: '0.85rem', fontWeight: 600, color: '#475569', cursor: 'pointer' }} className="hover-item">Account Settings</div>
                        <div style={{ margin: '8px 0', borderBottom: '1px solid #f1f5f9' }} />
                        <div style={{ padding: '12px 16px', borderRadius: 12, fontSize: '0.85rem', fontWeight: 700, color: '#ef4444', cursor: 'pointer' }} className="hover-item">Sign Out</div>
                    </div>
                )}
            </div>
        </div>
    </nav>
  );
}
