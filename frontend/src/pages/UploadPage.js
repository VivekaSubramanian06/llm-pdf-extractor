import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { useNavigate } from 'react-router-dom';
import { Upload, FileText, CheckCircle, AlertCircle, Loader } from 'lucide-react';
import toast from 'react-hot-toast';
import { uploadPDF } from '../utils/api';

export default function UploadPage() {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploaded, setUploaded] = useState(false);
  const [docId, setDocId] = useState(null);

  const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
    if (rejectedFiles.length > 0) {
      toast.error('Only PDF files are accepted');
      return;
    }
    setFile(acceptedFiles[0]);
    setUploaded(false);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
  });

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setProgress(0);

    const formData = new FormData();
    formData.append('pdf', file);

    try {
      const res = await uploadPDF(formData, setProgress);
      setDocId(res.data.document._id);
      setUploaded(true);
      toast.success('PDF uploaded successfully! AI analysis running...');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const s = {
    page: { padding: '3rem 2rem', maxWidth: 700, margin: '0 auto' },
    heading: {
      fontFamily: "'Space Mono', monospace",
      fontSize: '2rem',
      fontWeight: 700,
      marginBottom: '0.5rem',
      background: 'linear-gradient(135deg, #e8e8f0, #6366f1)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
    },
    sub: { color: '#7070a0', marginBottom: '3rem', fontSize: '0.95rem' },
    dropzone: {
      border: `2px dashed ${isDragActive ? '#6366f1' : '#2a2a3a'}`,
      borderRadius: 16,
      padding: '3rem 2rem',
      textAlign: 'center',
      background: isDragActive ? 'rgba(99,102,241,0.06)' : '#111118',
      cursor: 'pointer',
      transition: 'all 0.3s',
      outline: 'none',
    },
    fileCard: {
      background: '#1a1a25',
      border: '1px solid #2a2a3a',
      borderRadius: 12,
      padding: '1rem 1.5rem',
      marginTop: '1.5rem',
      display: 'flex',
      alignItems: 'center',
      gap: '1rem',
    },
    btn: {
      background: uploading ? '#2a2a3a' : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
      color: '#fff',
      border: 'none',
      borderRadius: 10,
      padding: '0.9rem 2.5rem',
      fontSize: '1rem',
      fontWeight: 600,
      cursor: uploading ? 'not-allowed' : 'pointer',
      marginTop: '1.5rem',
      width: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '0.5rem',
      transition: 'all 0.2s',
    },
    progress: {
      background: '#2a2a3a',
      borderRadius: 8,
      height: 6,
      marginTop: '1rem',
      overflow: 'hidden',
    },
    progressBar: {
      height: '100%',
      width: `${progress}%`,
      background: 'linear-gradient(90deg, #6366f1, #8b5cf6)',
      borderRadius: 8,
      transition: 'width 0.3s',
    },
    successCard: {
      background: 'rgba(16,185,129,0.1)',
      border: '1px solid rgba(16,185,129,0.3)',
      borderRadius: 12,
      padding: '1.5rem',
      marginTop: '1.5rem',
      textAlign: 'center',
    },
  };

  return (
    <div style={s.page}>
      <h1 style={s.heading}>Upload PDF</h1>
      <p style={s.sub}>Upload a PDF document to extract text and analyze it with a local LLM</p>

      <div {...getRootProps()} style={s.dropzone}>
        <input {...getInputProps()} />
        <div style={{ color: isDragActive ? '#6366f1' : '#7070a0', marginBottom: 12 }}>
          <Upload size={48} strokeWidth={1} />
        </div>
        <p style={{ color: isDragActive ? '#6366f1' : '#e8e8f0', fontWeight: 600, marginBottom: 6 }}>
          {isDragActive ? 'Drop your PDF here' : 'Drag & drop a PDF'}
        </p>
        <p style={{ color: '#7070a0', fontSize: '0.85rem' }}>or click to browse · Max 10MB</p>
      </div>

      {file && !uploaded && (
        <div style={s.fileCard}>
          <div style={{
            background: 'rgba(99,102,241,0.15)',
            borderRadius: 8,
            padding: 10,
            color: '#6366f1',
          }}>
            <FileText size={20} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{file.name}</div>
            <div style={{ color: '#7070a0', fontSize: '0.8rem' }}>
              {(file.size / 1024 / 1024).toFixed(2)} MB
            </div>
          </div>
        </div>
      )}

      {uploading && (
        <div style={s.progress}>
          <div style={s.progressBar} />
        </div>
      )}

      {file && !uploaded && (
        <button style={s.btn} onClick={handleUpload} disabled={uploading}>
          {uploading ? (
            <><Loader size={16} className="spin" />Processing...</>
          ) : (
            <><Upload size={16} />Upload & Analyze</>
          )}
        </button>
      )}

      {uploaded && (
        <div style={s.successCard}>
          <CheckCircle size={32} color="#10b981" style={{ marginBottom: 8 }} />
          <p style={{ fontWeight: 600, marginBottom: 6 }}>Upload Successful!</p>
          <p style={{ color: '#7070a0', fontSize: '0.9rem', marginBottom: 16 }}>
            AI is generating summary and keywords in the background.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            <button
              onClick={() => navigate(`/document/${docId}`)}
              style={{ ...s.btn, margin: 0, width: 'auto' }}
            >
              View Document
            </button>
            <button
              onClick={() => { setFile(null); setUploaded(false); setDocId(null); }}
              style={{ ...s.btn, margin: 0, width: 'auto', background: '#2a2a3a' }}
            >
              Upload Another
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
