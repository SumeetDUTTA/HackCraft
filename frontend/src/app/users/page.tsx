'use client';

import { ChevronDown, UserPlus, MoreHorizontal, Mail, MapPin, CheckCircle, FileText, Clock, X, ChevronRight } from 'lucide-react';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import AdminGuard from '@/components/AdminGuard';
import { useState } from 'react';



export default function ProfilesPage() {
    const [profiles, setProfiles] = useState([]);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isTaskSelectionModalOpen, setIsTaskSelectionModalOpen] = useState(false);
    const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
    const [selectedProfile, setSelectedProfile] = useState<any>(null);
    const [selectedTask, setSelectedTask] = useState<any>(null);
    const [isSuccess, setIsSuccess] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        role: '',
        location: '',
        email: '',
        type: 'avatar'
    });

    const handleAddProfile = (e: React.FormEvent) => {
        e.preventDefault();
        const newProfile = {
            ...formData,
            id: profiles.length + 1,
            assigned: 0,
            resolved: 0,
            pending: 0
        };
        setProfiles([newProfile, ...profiles]);
        setIsAddModalOpen(false);
        setFormData({ name: '', role: '', location: '', email: '', type: 'avatar' });
    };

    const handleAssignClick = (profile: any) => {
        setSelectedProfile(profile);
        setIsTaskSelectionModalOpen(true);
    };

    const handleTaskSelect = (task: any) => {
        setSelectedTask(task);
        setIsTaskSelectionModalOpen(false);
        setIsConfirmModalOpen(true);
    };

    const confirmAssignment = () => {
        setProfiles(prev => prev.map(p => 
            p.id === selectedProfile.id 
                ? { ...p, assigned: (Number(p.assigned) || 0) + 1, pending: (Number(p.pending) || 0) + 1 } 
                : p
        ));
        
        setIsSuccess(true);
        setTimeout(() => {
            setIsSuccess(false);
            setIsConfirmModalOpen(false);
            setSelectedProfile(null);
            setSelectedTask(null);
        }, 1500);
    };

    return (
        <AdminGuard>
            <div style={{ display: 'flex', background: '#f1f5f9', minHeight: '100vh', fontFamily: 'Inter, sans-serif' }}>
                <Sidebar onSubmitClick={() => {}} />

                <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <Header placeholder="Search profiles, roles..." />

                    <div style={{ padding: '40px', maxWidth: 1400, margin: '0 auto', width: '100%' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
                            <div>
                                <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#1e293b', marginBottom: 8 }}>Operational Profiles</h1>
                                <p style={{ fontSize: '1rem', color: '#64748b' }}>Manage system personnel and performance status.</p>
                            </div>
                            <div style={{ display: 'flex', gap: 16 }}>
                                <button 
                                    className="btn-premium" 
                                    style={{ background: '#2563eb', gap: 8, padding: '0 24px', height: 44 }}
                                    onClick={() => setIsAddModalOpen(true)}
                                >
                                    <UserPlus size={18} /> Add New Profile
                                </button>
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: 24 }}>
                            {profiles.map((profile) => (
                                <div key={profile.id} className="card-premium" style={{ height: 'auto', padding: 24 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
                                        <div style={{ display: 'flex', gap: 16 }}>
                                            {profile.type === 'avatar' ? (
                                                <div style={{ width: 64, height: 64, borderRadius: '50%', overflow: 'hidden', background: '#e2e8f0' }}>
                                                    <img src={`https://i.pravatar.cc/150?u=${profile.id * 10}`} alt={profile.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                </div>
                                            ) : profile.type === 'LG' ? (
                                                <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#e11d48', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 800 }}>
                                                    L
                                                </div>
                                            ) : (
                                                <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#0284c7', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', fontWeight: 800 }}>
                                                    pay
                                                </div>
                                            )}
                                            
                                            <div>
                                                <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#1e293b', marginBottom: 4 }}>{profile.name}</h3>
                                                <span style={{ display: 'inline-block', fontSize: '0.75rem', fontWeight: 700, background: '#eff6ff', color: '#2563eb', padding: '4px 10px', borderRadius: 20 }}>
                                                    {profile.role}
                                                </span>
                                            </div>
                                        </div>
                                        
                                        <button style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 4 }}>
                                            <MoreHorizontal size={20} />
                                        </button>
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
                                        <div style={{ background: '#f8fafc', padding: '12px 8px', borderRadius: 12, textAlign: 'center', border: '1px solid #e2e8f0' }}>
                                            <div style={{ fontSize: '0.65rem', fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', marginBottom: 4 }}>Assigned</div>
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                                                <FileText size={12} color="#64748b" />
                                                <span style={{ fontSize: '1rem', fontWeight: 800, color: '#1e293b' }}>{Number(profile.assigned) || 0}</span>
                                            </div>
                                        </div>
                                        <div style={{ background: '#f0fdf4', padding: '12px 8px', borderRadius: 12, textAlign: 'center', border: '1px solid #dcfce7' }}>
                                            <div style={{ fontSize: '0.65rem', fontWeight: 800, color: '#22c55e', textTransform: 'uppercase', marginBottom: 4 }}>Resolved</div>
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                                                <CheckCircle size={12} color="#22c55e" />
                                                <span style={{ fontSize: '1rem', fontWeight: 800, color: '#166534' }}>{Number(profile.resolved) || 0}</span>
                                            </div>
                                        </div>
                                        <div style={{ background: '#fff7ed', padding: '12px 8px', borderRadius: 12, textAlign: 'center', border: '1px solid #ffedd5' }}>
                                            <div style={{ fontSize: '0.65rem', fontWeight: 800, color: '#f97316', textTransform: 'uppercase', marginBottom: 4 }}>Pending</div>
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                                                <Clock size={12} color="#f97316" />
                                                <span style={{ fontSize: '1rem', fontWeight: 800, color: '#9a3412' }}>{Number(profile.pending) || 0}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, borderTop: '1px solid #e2e8f0', paddingTop: 20 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#64748b' }}>
                                            <Mail size={16} />
                                            <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>{profile.email}</span>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#64748b' }}>
                                            <MapPin size={16} />
                                            <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>{profile.location}</span>
                                        </div>
                                    </div>
                                    
                                    <div style={{ display: 'flex', marginTop: 24 }}>
                                        <button 
                                            className="btn-premium" 
                                            style={{ flex: 1, padding: '10px 0', fontSize: '0.9rem', background: '#2563eb', color: '#fff' }}
                                            onClick={() => handleAssignClick(profile)}
                                        >
                                            Assign New Task
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {isAddModalOpen && (
                        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.5)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }} onClick={() => setIsAddModalOpen(false)}>
                            <div style={{ background: '#fff', width: 500, borderRadius: 24, padding: 40, boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' }} onClick={e => e.stopPropagation()}>
                                <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#1e293b', marginBottom: 24 }}>Add New Profile</h2>
                                <form onSubmit={handleAddProfile} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                        <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#475569' }}>Full Name</label>
                                        <input required className="input-premium" style={{ height: 48 }} value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="e.g. John Doe" />
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                        <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#475569' }}>Role</label>
                                        <input required className="input-premium" style={{ height: 48 }} value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})} placeholder="e.g. Technician" />
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                        <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#475569' }}>Location</label>
                                        <input required className="input-premium" style={{ height: 48 }} value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} placeholder="City, Zone" />
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                        <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#475569' }}>Email</label>
                                        <input required type="email" className="input-premium" style={{ height: 48 }} value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} placeholder="john@civicsense.gov" />
                                    </div>
                                    <div style={{ display: 'flex', gap: 16, marginTop: 12 }}>
                                        <button type="button" onClick={() => setIsAddModalOpen(false)} style={{ flex: 1, padding: '12px', borderRadius: 12, border: '1px solid #e2e8f0', background: '#fff', fontWeight: 700, cursor: 'pointer' }}>Cancel</button>
                                        <button type="submit" style={{ flex: 1, padding: '12px', borderRadius: 12, border: 'none', background: '#2563eb', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>Save Profile</button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    )}

                    {isTaskSelectionModalOpen && (
                        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.5)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }} onClick={() => setIsTaskSelectionModalOpen(false)}>
                            <div style={{ background: '#f8fafc', width: 900, borderRadius: 24, padding: 40, boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' }} onClick={e => e.stopPropagation()}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
                                    <div>
                                        <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#1e293b' }}>Select Task for {selectedProfile?.name}</h2>
                                        <p style={{ color: '#64748b' }}>Select an unassigned grievance to begin officer allocation.</p>
                                    </div>
                                    <button onClick={() => setIsTaskSelectionModalOpen(false)} style={{ background: '#fff', border: '1px solid #e2e8f0', width: 40, height: 40, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                                        <X size={20} color="#94a3b8" />
                                    </button>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16, maxHeight: 500, overflowY: 'auto', paddingRight: 8 }}>
                                    {UNASSIGNED_COMPLAINTS.map((task) => (
                                        <div 
                                            key={task.id} 
                                            onClick={() => handleTaskSelect(task)}
                                            style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, padding: 24, cursor: 'pointer', transition: 'all 0.2s', position: 'relative' }}
                                            onMouseOver={(e) => { e.currentTarget.style.borderColor = '#2563eb'; e.currentTarget.style.transform = 'translateY(-2px)' }}
                                            onMouseOut={(e) => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.transform = 'none' }}
                                        >
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                                                <span style={{ fontSize: '0.7rem', fontWeight: 800, background: '#f1f5f9', color: '#64748b', padding: '4px 10px', borderRadius: 6 }}>{task.id}</span>
                                                <span style={{ fontSize: '0.7rem', fontWeight: 800, background: '#eff6ff', color: '#2563eb', padding: '4px 10px', borderRadius: 20 }}>{task.type}</span>
                                            </div>
                                            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#1e293b', marginBottom: 8 }}>{task.title}</h3>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                                                <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Reporter: <span style={{ fontWeight: 700, color: '#1e293b' }}>{task.creator}</span></div>
                                                <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Location: <span style={{ fontWeight: 700, color: '#1e293b' }}>{task.area}</span></div>
                                            </div>
                                            <div style={{ position: 'absolute', right: 24, bottom: 24, color: '#2563eb' }}>
                                                <ChevronRight size={20} />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {isConfirmModalOpen && (
                        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.5)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }} onClick={() => !isSuccess && setIsConfirmModalOpen(false)}>
                            <div style={{ background: '#fff', width: 450, borderRadius: 24, padding: 40, textAlign: 'center', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' }} onClick={e => e.stopPropagation()}>
                                {!isSuccess ? (
                                    <>
                                        <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#eff6ff', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
                                            <FileText size={32} />
                                        </div>
                                        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#1e293b', marginBottom: 12 }}>Finalize Assignment</h2>
                                        <p style={{ color: '#64748b', marginBottom: 8 }}>Task: <strong>{selectedTask?.title}</strong></p>
                                        <p style={{ color: '#64748b', marginBottom: 32 }}>Officer: <strong>{selectedProfile?.name}</strong></p>
                                        <div style={{ display: 'flex', gap: 16 }}>
                                            <button onClick={() => setIsConfirmModalOpen(false)} style={{ flex: 1, padding: '12px', borderRadius: 12, border: '1px solid #e2e8f0', background: '#fff', fontWeight: 700, cursor: 'pointer' }}>No, Cancel</button>
                                            <button onClick={confirmAssignment} style={{ flex: 1, padding: '12px', borderRadius: 12, border: 'none', background: '#2563eb', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>Yes, Assign</button>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#f0fdf4', color: '#22c55e', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
                                            <CheckCircle size={32} />
                                        </div>
                                        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#1e293b', marginBottom: 8 }}>Task Assigned!</h2>
                                        <p style={{ color: '#64748b' }}><strong>{selectedTask?.title}</strong> has been successfully allocated to {selectedProfile?.name}.</p>
                                    </>
                                )}
                            </div>
                        </div>
                    )}
                </main>
            </div>
        </AdminGuard>
    );
}
