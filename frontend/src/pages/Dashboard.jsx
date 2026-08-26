import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { PlusCircle, Search, Activity, Camera, AlertTriangle, FileText, Download, CheckCircle2 } from 'lucide-react';
import ImageUpload from '../ImageUpload';

const Dashboard = () => {
  const { token, role } = useContext(AuthContext);
  const [dashboardData, setDashboardData] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchDashboard();
  }, [token, activeTab]);

  const fetchDashboard = async () => {
    try {
      const res = await axios.get('http://127.0.0.1:8000/dashboard/me', { headers: { Authorization: `Bearer ${token}` } });
      setDashboardData(res.data.dashboard);
    } catch (error) {
      console.error('Failed to fetch dashboard data', error);
    }
  };

  const handleDownloadPDF = async (scanId) => {
    try {
      const response = await axios.get(`http://127.0.0.1:8000/report/${scanId}`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob' // Important for file download
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Compliance_Report_${scanId}.pdf`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('PDF download failed', error);
      alert("Failed to download PDF report.");
    }
  };

  const handleDispute = async (scanId) => {
    const comment = window.prompt("Why do you think this product is compliant? (Dispute details)");
    if (!comment) return;
    try {
      await axios.post(`http://127.0.0.1:8000/scans/${scanId}/dispute`, { user_comment: comment }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert("Dispute submitted successfully! An Admin will review it.");
      fetchDashboard();
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.detail || "Failed to submit dispute");
    }
  };


  // Calculate Quick Stats
  const totalScans = dashboardData.length;
  const compliantCount = dashboardData.filter(scan => {
    if (!scan.compliance_summary || Object.keys(scan.compliance_summary).length === 0) return false;
    return Object.values(scan.compliance_summary).every(s => s === 'pass');
  }).length;
  const nonCompliantCount = totalScans - compliantCount;

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '4px' }}>Welcome Back, User!</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Here is the compliance overview for your products.</p>
        </div>
        <button onClick={() => setActiveTab('scan')} className="btn-primary" style={{ display: 'flex', gap: '8px', padding: '12px 24px', fontSize: '1rem' }}>
          <Camera size={20} /> Scan New Product
        </button>
      </div>

      <div style={{ display: 'flex', gap: '24px', marginBottom: '40px', borderBottom: '1px solid var(--border-color)', overflowX: 'auto' }}>
        {[{ id: 'overview', icon: <Search size={18} />, label: 'Dashboard Overview' }, { id: 'scan', icon: <PlusCircle size={18} />, label: 'Scan New Product' }, { id: 'history', icon: <FileText size={18} />, label: 'Scan History' }].map(item => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              background: 'none', border: 'none',
              color: activeTab === item.id ? 'white' : 'var(--text-secondary)',
              padding: '0 0 16px 0',
              borderBottom: activeTab === item.id ? '2px solid #3b82f6' : '2px solid transparent',
              cursor: 'pointer', fontSize: '1rem', fontWeight: '500', transition: 'all 0.2s'
            }}
          >
            {item.icon} {item.label}
          </button>
        ))}
      </div>

      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="animate-fade-in">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', marginBottom: '40px' }}>
            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', padding: '24px', borderRadius: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px', color: 'var(--text-secondary)' }}>
                <h3 style={{ fontSize: '1rem' }}>Total Scans</h3>
                <Activity size={20} />
              </div>
              <div style={{ fontSize: '2.5rem', fontWeight: 'bold' }}>{totalScans}</div>
            </div>

            <div style={{ background: 'rgba(52,211,153,0.05)', border: '1px solid rgba(52,211,153,0.2)', padding: '24px', borderRadius: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px', color: '#34d399' }}>
                <h3 style={{ fontSize: '1rem' }}>Compliant Products</h3>
                <CheckCircle2 size={20} />
              </div>
              <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#34d399' }}>{compliantCount}</div>
            </div>

            <div style={{ background: 'rgba(239,68,68,0.05)', border: '1px solid rgba(239,68,68,0.2)', padding: '24px', borderRadius: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px', color: '#ef4444' }}>
                <h3 style={{ fontSize: '1rem' }}>Non-Compliant</h3>
                <AlertTriangle size={20} />
              </div>
              <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#ef4444' }}>{nonCompliantCount}</div>
            </div>
          </div>

          <h2 style={{ fontSize: '1.25rem', marginBottom: '16px', fontWeight: '500' }}>Recent Scans</h2>
          <div style={{ background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid var(--border-color)', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-secondary)', fontSize: '0.85rem', textTransform: 'uppercase' }}>
                  <th style={{ padding: '16px 24px' }}>Scan ID</th>
                  <th style={{ padding: '16px 24px' }}>Date</th>
                  <th style={{ padding: '16px 24px' }}>AI Processing Status</th>
                  <th style={{ padding: '16px 24px' }}>Compliance</th>
                  <th style={{ padding: '16px 24px' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {dashboardData.slice(0, 5).map(scan => {
                  const isCompliant = scan.compliance_summary && Object.keys(scan.compliance_summary).length > 0 && Object.values(scan.compliance_summary).every(s => s === 'pass');
                  return (
                    <tr key={scan.scan_id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <td style={{ padding: '16px 24px', fontWeight: '500' }}>#SCAN-{scan.scan_id}</td>
                      <td style={{ padding: '16px 24px', color: 'var(--text-secondary)' }}>{new Date(scan.upload_date).toLocaleString()}</td>
                      <td style={{ padding: '16px 24px' }}>
                        <span style={{ padding: '4px 8px', borderRadius: '4px', fontSize: '0.75rem', background: 'rgba(255,255,255,0.1)' }}>{scan.status.toUpperCase()}</span>
                      </td>
                      <td style={{ padding: '16px 24px' }}>
                        {isCompliant ? (
                          <span style={{ color: '#34d399', fontWeight: '600' }}>Compliant</span>
                        ) : (
                          <span style={{ color: '#ef4444', fontWeight: '600' }}>Non-Compliant</span>
                        )}
                      </td>
                      <td style={{ padding: '16px 24px' }}>
                        <button onClick={() => setActiveTab('history')} style={{ background: 'transparent', border: '1px solid var(--border-color)', color: 'white', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' }}>View</button>
                      </td>
                    </tr>
                  );
                })}
                {dashboardData.length === 0 && (
                  <tr><td colSpan="5" style={{ padding: '48px', textAlign: 'center', color: 'var(--text-secondary)' }}>No scans found. Start by scanning a new product.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SCAN TAB */}
      {activeTab === 'scan' && (
        <div className="animate-fade-in" style={{ maxWidth: '800px', margin: '0 auto' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '8px' }}>Scan New Product</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>Upload a clear image of the packaged commodity label for AI compliance checking.</p>
          <ImageUpload />
        </div>
      )}

      {/* HISTORY & REPORT DETAIL */}
      {activeTab === 'history' && (
        <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '24px' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '8px' }}>Detailed Scan History</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {dashboardData.map(scan => {
              const isCompliant = scan.compliance_summary && Object.keys(scan.compliance_summary).length > 0 && Object.values(scan.compliance_summary).every(s => s === 'pass');
              return (
                <div key={scan.scan_id} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h3 style={{ fontSize: '1.2rem', marginBottom: '4px' }}>Scan Ref: #{scan.scan_id}</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{new Date(scan.upload_date).toLocaleString()}</p>
                    <div style={{ marginTop: '12px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      {Object.entries(scan.compliance_summary || {}).map(([key, val]) => (
                        <span key={key} style={{ padding: '2px 8px', borderRadius: '4px', fontSize: '0.75rem', background: val === 'pass' ? 'rgba(52,211,153,0.1)' : (val === 'issue' ? 'rgba(250,204,21,0.1)' : 'rgba(239,68,68,0.1)'), color: val === 'pass' ? '#34d399' : (val === 'issue' ? '#facc15' : '#ef4444') }}>
                          {key.replace('_', ' ')}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '12px' }}>
                    <span style={{ fontSize: '1.1rem', fontWeight: 'bold', color: isCompliant ? '#34d399' : (scan.status === 'disputed' ? '#fbbf24' : '#ef4444') }}>
                      {scan.status === 'disputed' ? '🕒 DISPUTED (PENDING)' : (isCompliant ? '✅ COMPLIANT' : '⚠️ NON-COMPLIANT')}
                    </span>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      {!isCompliant && scan.status !== 'disputed' && (
                        <button onClick={() => handleDispute(scan.scan_id)} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(250,204,21,0.2)', color: '#facc15', padding: '8px 16px', borderRadius: '8px', border: '1px solid rgba(250,204,21,0.5)', fontWeight: '500', cursor: 'pointer' }}>
                          File Dispute
                        </button>
                      )}
                      <button onClick={() => handleDownloadPDF(scan.scan_id)} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'white', color: 'black', padding: '8px 16px', borderRadius: '8px', border: 'none', fontWeight: '500', cursor: 'pointer' }}>
                        <Download size={16} /> Download PDF
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
};

export default Dashboard;

