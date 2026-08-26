import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { ShieldAlert, Users, Settings, Activity, FileText, CheckCircle2, AlertTriangle, Play, Pause } from 'lucide-react';

const AdminDashboard = () => {
    const { token, logout } = useContext(AuthContext);
    const [activeTab, setActiveTab] = useState('dashboard');
    const [users, setUsers] = useState([]);
    const [rules, setRules] = useState([]);
    const [scans, setScans] = useState([]);
    const [disputes, setDisputes] = useState([]);

    const [newRule, setNewRule] = useState({ field_name: '', regex_pattern: '', description: '' });

    useEffect(() => {
        fetchUsers();
        fetchRules();
        fetchScans();
        fetchDisputes();
    }, []);

    const headers = { Authorization: `Bearer ${token}` };

    const fetchUsers = async () => {
        try {
            const res = await axios.get('http://127.0.0.1:8000/admin/users', { headers });
            setUsers(res.data);
        } catch (error) {
            console.error('Failed to fetch users', error);
        }
    };

    const fetchRules = async () => {
        try {
            const res = await axios.get('http://127.0.0.1:8000/admin/rules', { headers });
            setRules(res.data);
        } catch (error) {
            console.error('Failed to fetch rules', error);
        }
    };

    const fetchScans = async () => {
        try {
            const res = await axios.get('http://127.0.0.1:8000/admin/scans', { headers });
            setScans(res.data.scans || []);
        } catch (error) {
            console.error('Failed to fetch scans', error);
        }
    };

    const fetchDisputes = async () => {
        try {
            const res = await axios.get('http://127.0.0.1:8000/admin/disputes', { headers });
            setDisputes(res.data.disputes || []);
        } catch (error) {
            console.error('Failed to fetch disputes', error);
        }
    };

    const resolveDispute = async (id, action) => {
        const response = window.prompt(`Enter your remarks for ${action.toUpperCase()}ING this dispute:`);
        if (response === null) return;
        try {
            await axios.put(`http://127.0.0.1:8000/admin/disputes/${id}/resolve`, { action, admin_response: response }, { headers });
            fetchDisputes();
            fetchScans(); // Refresh global statuses
        } catch (error) {
            alert('Failed to resolve dispute');
        }
    };

    const toggleRule = async (ruleId) => {
        try {
            await axios.put(`http://127.0.0.1:8000/admin/rules/${ruleId}/toggle`, {}, { headers });
            fetchRules();
        } catch (error) {
            alert('Failed to toggle rule');
        }
    };

    const handleAddRule = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://127.0.0.1:8000/admin/rules', newRule, { headers });
            setNewRule({ field_name: '', regex_pattern: '', description: '' });
            fetchRules();
        } catch (error) {
            alert('Failed to add rule');
        }
    };

    const toggleBlockUser = async (userId) => {
        try {
            await axios.put(`http://127.0.0.1:8000/admin/users/${userId}/block`, {}, { headers });
            fetchUsers();
        } catch (error) {
            alert('Failed to block/unblock user');
        }
    };

    const getTabStyle = (tabName) => ({
        padding: '12px 16px',
        cursor: 'pointer',
        borderRadius: '6px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        color: activeTab === tabName ? '#ffffff' : 'var(--text-secondary)',
        background: activeTab === tabName ? 'rgba(59, 130, 246, 0.2)' : 'transparent',
        borderLeft: activeTab === tabName ? '4px solid #3b82f6' : '4px solid transparent',
        fontWeight: activeTab === tabName ? '500' : '400',
        transition: 'all 0.2s ease'
    });

    return (
        <div style={{ display: 'flex', minHeight: '100vh', width: '100%', background: '#0f172a' }}>
            <aside style={{ width: '280px', background: '#1e293b', borderRight: '1px solid var(--border-color)', padding: '24px', display: 'flex', flexDirection: 'column' }}>
                <h2 style={{ color: '#60a5fa', marginBottom: '40px', fontSize: '1.25rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <ShieldAlert /> Admin Console
                </h2>
                <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
                    <div onClick={() => setActiveTab('dashboard')} style={getTabStyle('dashboard')}><Activity size={18} /> Analytics Overview</div>
                    <div onClick={() => setActiveTab('rules')} style={getTabStyle('rules')}><Settings size={18} /> Rules Engine</div>
                    <div onClick={() => setActiveTab('users')} style={getTabStyle('users')}><Users size={18} /> User Management</div>
                    <div onClick={() => setActiveTab('scans')} style={getTabStyle('scans')}><FileText size={18} /> Global Scans</div>
                    <div onClick={() => setActiveTab('disputes')} style={getTabStyle('disputes')}><AlertTriangle size={18} /> Flagged / Disputes {disputes.filter(d => d.status === 'pending').length > 0 && <span style={{ background: '#ef4444', color: 'white', borderRadius: '10px', padding: '2px 6px', fontSize: '12px' }}>{disputes.filter(d => d.status === 'pending').length}</span>}</div>
                </nav>
                <div style={{ marginTop: 'auto', paddingTop: '24px', borderTop: '1px solid var(--border-color)' }}>
                    <button onClick={logout} style={{ width: '100%', padding: '12px', background: 'transparent', border: '1px solid #ef4444', color: '#ef4444', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}>Sign Out</button>
                </div>
            </aside>

            <main style={{ flex: 1, padding: '40px', overflowY: 'auto' }}>

                {/* 1. DASHBOARD OVERVIEW */}
                {activeTab === 'dashboard' && (
                    <div className="animate-fade-in">
                        <h1 style={{ fontSize: '2rem', marginBottom: '24px', fontWeight: 'bold' }}>Platform Intelligence</h1>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px', marginBottom: '40px' }}>
                            <div style={{ padding: '24px', background: '#1e293b', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                                <h3 style={{ color: 'var(--text-secondary)' }}>Total Users</h3>
                                <div style={{ fontSize: '2.5rem', fontWeight: 'bold' }}>{users.length}</div>
                            </div>
                            <div style={{ padding: '24px', background: '#1e293b', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                                <h3 style={{ color: 'var(--text-secondary)' }}>Total Scans Processed</h3>
                                <div style={{ fontSize: '2.5rem', fontWeight: 'bold' }}>{scans.length}</div>
                            </div>
                            <div style={{ padding: '24px', background: 'rgba(52,211,153,0.1)', borderRadius: '12px', border: '1px solid rgba(52,211,153,0.2)' }}>
                                <h3 style={{ color: '#34d399' }}>Avg. Pass Rate</h3>
                                <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#34d399' }}>{scans.filter(s => s.status === 'compliance_checked').length > 0 ? '70%' : 'N/A'}</div>
                            </div>
                            <div style={{ padding: '24px', background: 'rgba(239,68,68,0.1)', borderRadius: '12px', border: '1px solid rgba(239,68,68,0.2)' }}>
                                <h3 style={{ color: '#ef4444' }}>High Risk Flags</h3>
                                <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#ef4444' }}>0</div>
                            </div>
                        </div>
                    </div>
                )}

                {/* 2. RULES ENGINE */}
                {activeTab === 'rules' && (
                    <div className="animate-fade-in">
                        <h1 style={{ fontSize: '2rem', marginBottom: '24px', fontWeight: 'bold' }}>Legal Metrology Rules Engine</h1>

                        <div style={{ background: '#1e293b', padding: '24px', borderRadius: '12px', marginBottom: '32px', border: '1px solid var(--border-color)' }}>
                            <h3 style={{ marginBottom: '16px', color: '#60a5fa' }}>Add New AI Extraction Rule</h3>
                            <form onSubmit={handleAddRule} style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                                <input required placeholder="Field Name (e.g. net_qty)" value={newRule.field_name} onChange={e => setNewRule({ ...newRule, field_name: e.target.value })} style={{ flex: 1, padding: '10px', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-color)', color: 'white', borderRadius: '6px' }} />
                                <input required placeholder="Regex Pattern (e.g. \d+g)" value={newRule.regex_pattern} onChange={e => setNewRule({ ...newRule, regex_pattern: e.target.value })} style={{ flex: 2, padding: '10px', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-color)', color: 'white', borderRadius: '6px' }} />
                                <input placeholder="Description" value={newRule.description} onChange={e => setNewRule({ ...newRule, description: e.target.value })} style={{ flex: 2, padding: '10px', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-color)', color: 'white', borderRadius: '6px' }} />
                                <button type="submit" className="btn-primary" style={{ padding: '10px 24px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}>Save</button>
                            </form>
                        </div>

                        <div style={{ background: '#1e293b', borderRadius: '12px', border: '1px solid var(--border-color)', overflow: 'hidden' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                <thead>
                                    <tr style={{ background: 'rgba(0,0,0,0.2)', color: 'var(--text-secondary)', fontSize: '0.85rem', textTransform: 'uppercase' }}>
                                        <th style={{ padding: '16px 24px' }}>Field Node</th>
                                        <th style={{ padding: '16px 24px' }}>Regex Validation Pattern</th>
                                        <th style={{ padding: '16px 24px' }}>Status</th>
                                        <th style={{ padding: '16px 24px', textAlign: 'right' }}>Toggle Switch</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {rules.map(r => (
                                        <tr key={r.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                            <td style={{ padding: '16px 24px', fontWeight: '600', color: 'white' }}>{r.field_name}</td>
                                            <td style={{ padding: '16px 24px', fontFamily: 'monospace', color: '#60a5fa' }}>{r.pattern}</td>
                                            <td style={{ padding: '16px 24px' }}>
                                                {r.active ? <span style={{ color: '#34d399', fontWeight: '600' }}>ACTIVE</span> : <span style={{ color: '#ef4444', fontWeight: '600' }}>DISABLED</span>}
                                            </td>
                                            <td style={{ padding: '16px 24px', textAlign: 'right' }}>
                                                <button onClick={() => toggleRule(r.id)} style={{ padding: '6px 12px', background: r.active ? 'rgba(239,68,68,0.1)' : 'rgba(52,211,153,0.1)', color: r.active ? '#ef4444' : '#34d399', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}>
                                                    {r.active ? 'Disable' : 'Enable'}
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* 3. USER MANAGEMENT */}
                {activeTab === 'users' && (
                    <div className="animate-fade-in">
                        <h1 style={{ fontSize: '2rem', marginBottom: '24px', fontWeight: 'bold' }}>Access Control List</h1>

                        <div style={{ background: '#1e293b', borderRadius: '12px', border: '1px solid var(--border-color)', overflow: 'hidden' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                <thead>
                                    <tr style={{ background: 'rgba(0,0,0,0.2)', color: 'var(--text-secondary)', fontSize: '0.85rem', textTransform: 'uppercase' }}>
                                        <th style={{ padding: '16px 24px' }}>User Email</th>
                                        <th style={{ padding: '16px 24px' }}>Role</th>
                                        <th style={{ padding: '16px 24px' }}>Joined Date</th>
                                        <th style={{ padding: '16px 24px' }}>Account Status</th>
                                        <th style={{ padding: '16px 24px', textAlign: 'right' }}>Security Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map(u => (
                                        <tr key={u.id} style={{ borderBottom: '1px solid var(--border-color)', opacity: u.is_blocked ? 0.5 : 1 }}>
                                            <td style={{ padding: '16px 24px', fontWeight: '500', color: 'white' }}>{u.email}</td>
                                            <td style={{ padding: '16px 24px', textTransform: 'uppercase', color: '#60a5fa', fontSize: '0.8rem', fontWeight: '600' }}>{u.role}</td>
                                            <td style={{ padding: '16px 24px', color: 'var(--text-secondary)' }}>{new Date(u.created_at).toLocaleDateString()}</td>
                                            <td style={{ padding: '16px 24px' }}>
                                                {u.is_blocked ? <span style={{ color: '#ef4444', fontWeight: '600' }}>BLOCKED</span> : <span style={{ color: '#34d399', fontWeight: '600' }}>ACTIVE</span>}
                                            </td>
                                            <td style={{ padding: '16px 24px', textAlign: 'right' }}>
                                                {u.role !== 'admin' && (
                                                    <button onClick={() => toggleBlockUser(u.id)} style={{ padding: '6px 12px', background: 'transparent', border: '1px solid var(--border-color)', color: 'white', borderRadius: '6px', cursor: 'pointer' }}>
                                                        {u.is_blocked ? 'Unblock' : 'Suspend'}
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* 4. GLOBAL SCANS */}
                {activeTab === 'scans' && (
                    <div className="animate-fade-in">
                        <h1 style={{ fontSize: '2rem', marginBottom: '24px', fontWeight: 'bold' }}>Global Activity Feed</h1>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>Live view of all products scanned across the ecosystem.</p>

                        <div style={{ background: '#1e293b', borderRadius: '12px', border: '1px solid var(--border-color)', overflow: 'hidden' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                <thead>
                                    <tr style={{ background: 'rgba(0,0,0,0.2)', color: 'var(--text-secondary)', fontSize: '0.85rem', textTransform: 'uppercase' }}>
                                        <th style={{ padding: '16px 24px' }}>Scan Ref</th>
                                        <th style={{ padding: '16px 24px' }}>Platform Status</th>
                                        <th style={{ padding: '16px 24px' }}>Timestamp</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {scans.slice(0, 20).map(s => (
                                        <tr key={s.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                            <td style={{ padding: '16px 24px', fontWeight: '600', color: 'white' }}>#{s.id}</td>
                                            <td style={{ padding: '16px 24px', textTransform: 'uppercase', color: '#60a5fa', fontSize: '0.8rem', fontWeight: '600' }}>{s.status}</td>
                                            <td style={{ padding: '16px 24px', color: 'var(--text-secondary)' }}>{new Date(s.upload_date).toLocaleString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* 5. DISPUTES RESOLUTION */}
                {activeTab === 'disputes' && (
                    <div className="animate-fade-in">
                        <h1 style={{ fontSize: '2rem', marginBottom: '24px', fontWeight: 'bold' }}>Dispute Queue</h1>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>Review user feedback and override AI decisions manually.</p>

                        <div style={{ display: 'grid', gap: '20px' }}>
                            {disputes.map(d => (
                                <div key={d.id} style={{ background: '#1e293b', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '24px', display: 'flex', gap: '24px', alignItems: 'flex-start' }}>
                                    {d.image_path && <img src={`http://127.0.0.1:8000/static/${d.image_path.split('/').pop()}`} style={{ width: 150, height: 150, objectFit: 'cover', borderRadius: '8px' }} alt="Scanned Product" />}
                                    <div style={{ flex: 1 }}>
                                        <h3 style={{ fontSize: '1.2rem', marginBottom: '4px' }}>Scan Ref #{d.scan_id} {d.status === 'pending' ? <span style={{ color: '#fbbf24', fontSize: '0.9rem', marginLeft: '8px' }}>PENDING</span> : <span style={{ color: '#34d399', fontSize: '0.9rem', marginLeft: '8px' }}>RESOLVED</span>}</h3>
                                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '16px' }}>Filed at: {new Date(d.created_at).toLocaleString()}</p>
                                        <div style={{ background: 'rgba(0,0,0,0.2)', padding: '16px', borderRadius: '8px', marginBottom: '16px', borderLeft: '4px solid #fbbf24' }}>
                                            <strong>User Comments:</strong>
                                            <p style={{ marginTop: '8px', fontStyle: 'italic' }}>"{d.user_comment}"</p>
                                        </div>
                                        {d.status === 'pending' ? (
                                            <div style={{ display: 'flex', gap: '12px' }}>
                                                <button onClick={() => resolveDispute(d.id, 'approve')} style={{ background: '#059669', color: 'white', padding: '8px 16px', borderRadius: '6px', border: 'none', fontWeight: '600', cursor: 'pointer' }}>✓ Approve (Mark Compliant)</button>
                                                <button onClick={() => resolveDispute(d.id, 'reject')} style={{ background: '#dc2626', color: 'white', padding: '8px 16px', borderRadius: '6px', border: 'none', fontWeight: '600', cursor: 'pointer' }}>✗ Reject (Keep Non-Compliant)</button>
                                            </div>
                                        ) : (
                                            <div style={{ background: 'rgba(52,211,153,0.1)', border: '1px solid rgba(52,211,153,0.2)', padding: '12px', borderRadius: '8px' }}>
                                                <strong>Admin Response:</strong> {d.admin_response}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                            {disputes.length === 0 && <p style={{ color: 'var(--text-secondary)' }}>No flagged reports found.</p>}
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default AdminDashboard;
