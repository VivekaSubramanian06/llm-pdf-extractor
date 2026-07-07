import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FileText, Trash2, Eye, Clock, Hash, AlertCircle, Plus, Loader } from 'lucide-react';
import toast from 'react-hot-toast';
import { getAllDocuments, deleteDocument } from '../utils/api';

export default function DocumentsPage() {
  const navigate = useNavigate();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  const fetchDocuments = async () => {
    try {
      const res = await getAllDocuments();
      setDocuments(res.data.documents);
    } catch {
      toast.error('Failed to load documents');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
    const interval = setInterval(fetchDocuments, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleDelete = async (id, name, e) => {
    e.stopPropagation();
    if (!window.confirm(`Delete "${name}"?`)) return;
    setDeletingId(id);
    try {
      await deleteDocument(id);
      setDocuments(prev => prev.filter(d => d._id !== id));
      toast.success('Document deleted');
    } catch {
      toast.error('Delete failed');
    } finally {
      setDeletingId(null);
    }
  };

  const statusColors = {
    ready: { bg: 'rgba(16,185,129,0.12)', color: '#10b981', border: 'rgba(16,185,129,0.3)' },
    processing: { bg: 'rgba(245,158,11,0.12)', color: '#f59e0b', border: 'rgba(245,158,11,0.3)' },
    error: { bg: 'rgba(239,68,68,0.12)', color: '#ef4444', border: 'rgba(239,68,68,0.3)' },
  };

  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1024 / 1024).toFixed(2) + ' MB';
  };

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const s = {
    page: { padding: '3rem 2rem', maxWidth: 900, margin: '0 auto' },
    header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2.5rem' },
    heading: {
      fontFamily: "'Space Mono', monospace",
      fontSize: '2rem',
      fontWeight: 700,
      background: 'linear-gradient(135deg, #e8e8f0, #6366f1)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
    },
    subheading: { color: '#7070a0', fontSize: '0.9rem', marginTop: 4 },
    uploadBtn: {
      background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
      color: '#fff',
      border: 'none',
      borderRadius: 10,
      padding: '0.7rem 1.5rem',
      fontWeight: 600,
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: 6,
      fontSize: '0.9rem',
    },
    card: {
      background: '#111118',
      border: '1px solid #2a2a3a',
      borderRadius: 14,
      padding: '1.5rem',
      marginBottom: '1rem',
      cursor: 'pointer',
      transition: 'all 0.2s',
      display: 'flex',
      alignItems: 'flex-start',
      gap: '1.25rem',
    },
    icon: {
      background: 'rgba(99,102,241,0.12)',
      border: '1px solid rgba(99,102,241,0.2)',
      borderRadius: 10,
      padding: 10,
      color: '#6366f1',
      flexShrink: 0,
    },
    empty: {
      textAlign: 'center',
      padding: '5rem 2rem',
      color: '#7070a0',
    },
  };

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
      <Loader size={32} color="#6366f1" style={{ animation: 'spin 1s linear infinite' }} />
    </div>
  );

  return (
    <div style={s.page}>
      <div style={s.header}>
        <div>
          <h1 style={s.heading}>My Documents</h1>
          <p style={s.subheading}>{documents.length} document{documents.length !== 1 ? 's' : ''} uploaded</p>
        </div>
        <button style={s.uploadBtn} onClick={() => navigate('/upload')}>
          <Plus size={16} /> Upload PDF
        </button>
      </div>

      {documents.length === 0 ? (
        <div style={s.empty}>
          <FileText size={64} strokeWidth={1} style={{ marginBottom: 16, opacity: 0.4 }} />
          <p style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 8 }}>No documents yet</p>
          <p style={{ fontSize: '0.9rem', marginBottom: 24 }}>Upload a PDF to get started</p>
          <button style={s.uploadBtn} onClick={() => navigate('/upload')}>
            <Plus size={16} /> Upload your first PDF
          </button>
        </div>
      ) : (
        documents.map(doc => {
          const sc = statusColors[doc.status] || statusColors.processing;
          return (
            <div
              key={doc._id}
              style={s.card}
              onClick={() => navigate(`/document/${doc._id}`)}
              onMouseEnter={e => { e.currentTarget.style.borderColor = '#4f46e5'; e.currentTarget.style.background = '#13131e'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = '#2a2a3a'; e.currentTarget.style.background = '#111118'; }}
            >
              <div style={s.icon}><FileText size={22} /></div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 8 }}>
                  <div style={{ fontWeight: 600, fontSize: '1rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {doc.originalName}
                  </div>
                  <span style={{
                    fontSize: '0.75rem', fontWeight: 600, padding: '3px 10px',
                    borderRadius: 20, background: sc.bg, color: sc.color,
                    border: `1px solid ${sc.border}`, flexShrink: 0,
                    display: 'flex', alignItems: 'center', gap: 4,
                  }}>
                    {doc.status === 'processing' && <Loader size={10} />}
                    {doc.status}
                  </span>
                </div>

                <div style={{ display: 'flex', gap: '1.5rem', color: '#7070a0', fontSize: '0.8rem', flexWrap: 'wrap' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Hash size={12} /> {doc.pageCount} pages
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <FileText size={12} /> {formatSize(doc.fileSize)}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Clock size={12} /> {formatDate(doc.createdAt)}
                  </span>
                  {doc.keywords && doc.keywords.length > 0 && (
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                      {doc.keywords.slice(0, 3).map((kw, i) => (
                        <span key={i} style={{
                          background: '#1a1a25', border: '1px solid #2a2a3a',
                          borderRadius: 20, padding: '2px 8px', fontSize: '0.72rem', color: '#7070a0',
                        }}>{kw}</span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                <button
                  onClick={e => { e.stopPropagation(); navigate(`/document/${doc._id}`); }}
                  style={{ background: '#1a1a25', border: '1px solid #2a2a3a', borderRadius: 8, padding: '6px 10px', cursor: 'pointer', color: '#6366f1' }}
                  title="View"
                >
                  <Eye size={15} />
                </button>
                <button
                  onClick={e => handleDelete(doc._id, doc.originalName, e)}
                  disabled={deletingId === doc._id}
                  style={{ background: '#1a1a25', border: '1px solid #2a2a3a', borderRadius: 8, padding: '6px 10px', cursor: 'pointer', color: '#ef4444' }}
                  title="Delete"
                >
                  {deletingId === doc._id ? <Loader size={15} /> : <Trash2 size={15} />}
                </button>
              </div>
            </div>
          );
        })
      )}

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
