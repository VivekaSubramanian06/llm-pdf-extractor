import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FileText, Activity, Zap } from 'lucide-react';
import { getCohereStatus } from '../utils/api';

export default function Navbar() {
  const location = useLocation();
  const [status, setStatus] = useState(null);

  const fetchStatus = () => {
    getCohereStatus()
      .then(r => setStatus(r.data))
      .catch(() => setStatus({ connected: false }));
  };

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  const navStyle = {
    background: 'rgba(17,17,24,0.9)',
    backdropFilter: 'blur(20px)',
    borderBottom: '1px solid #2a2a3a',
    padding: '0 2rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: '64px',
    position: 'sticky',
    top: 0,
    zIndex: 100,
  };

  const logoStyle = {
    display: 'flex', alignItems: 'center', gap: '10px',
    textDecoration: 'none', color: '#e8e8f0',
    fontFamily: "'Space Mono', monospace", fontWeight: 700, fontSize: '1.1rem',
  };

  const linkStyle = (path) => ({
    color: location.pathname === path ? '#6366f1' : '#7070a0',
    textDecoration: 'none', fontWeight: 500, fontSize: '0.9rem',
    padding: '6px 14px', borderRadius: '8px',
    background: location.pathname === path ? 'rgba(99,102,241,0.12)' : 'transparent',
    transition: 'all 0.2s',
  });

  const isConnected = status?.connected;

  return (
    <nav style={navStyle}>
      <Link to="/" style={logoStyle}>
        <div style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', borderRadius: 10, padding: 6, display: 'flex' }}>
          <FileText size={20} color="white" />
        </div>
        PDF<span style={{ color: '#6366f1' }}>·</span>LLM
      </Link>

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Link to="/" style={linkStyle('/')}>Documents</Link>
        <Link to="/upload" style={linkStyle('/upload')}>Upload</Link>
      </div>

      <div style={{
        display: 'flex', alignItems: 'center', gap: '8px',
        background: '#1a1a25', border: '1px solid #2a2a3a',
        borderRadius: 8, padding: '6px 12px', fontSize: '0.8rem',
        fontFamily: "'Space Mono', monospace", color: '#7070a0',
      }}>
        <div style={{
          width: 8, height: 8, borderRadius: '50%',
          background: isConnected ? '#10b981' : '#ef4444',
          boxShadow: isConnected ? '0 0 6px #10b981' : '0 0 6px #ef4444',
        }} />
        <Zap size={12} />
        Cohere {isConnected ? (
          <span style={{ color: '#10b981' }}>{status.model}</span>
        ) : (
          <span style={{ color: '#ef4444' }}>
            {status === null ? 'checking...' : 'disconnected'}
          </span>
        )}
      </div>
    </nav>
  );
}
