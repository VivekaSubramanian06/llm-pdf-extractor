import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, FileText, Send, Tag, BookOpen,
  Hash, Loader, Copy, ChevronDown, ChevronUp, Database
} from 'lucide-react';
import toast from 'react-hot-toast';
import { getDocument, askQuestion, extractData } from '../utils/api';

export default function DocumentDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [doc, setDoc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [question, setQuestion] = useState('');
  const [asking, setAsking] = useState(false);
  const [answers, setAnswers] = useState([]);
  const [showText, setShowText] = useState(false);
  const [activeTab, setActiveTab] = useState('qa'); // qa | extract | text
  const [extractType, setExtractType] = useState('dates');
  const [customPrompt, setCustomPrompt] = useState('');
  const [extracting, setExtracting] = useState(false);
  const [extractResult, setExtractResult] = useState('');
  const chatEndRef = useRef(null);

  useEffect(() => {
    fetchDoc();
    // Poll while processing
    const interval = setInterval(() => {
      if (doc?.status !== 'ready') fetchDoc();
    }, 4000);
    return () => clearInterval(interval);
  }, [id]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [answers, asking]);

  const fetchDoc = async () => {
    try {
      const res = await getDocument(id);
      setDoc(res.data.document);
      if (res.data.document.queries) {
        setAnswers(res.data.document.queries.map(q => ({
          question: q.question,
          answer: q.answer,
        })));
      }
    } catch {
      toast.error('Document not found');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handleAsk = async (e) => {
    e?.preventDefault();
    if (!question.trim() || asking) return;
    const q = question.trim();
    setQuestion('');
    setAsking(true);
    setAnswers(prev => [...prev, { question: q, answer: null }]);

    try {
      const res = await askQuestion(id, q);
      setAnswers(prev => {
        const updated = [...prev];
        updated[updated.length - 1] = { question: q, answer: res.data.answer };
        return updated;
      });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to get answer');
      setAnswers(prev => prev.slice(0, -1));
    } finally {
      setAsking(false);
    }
  };

  const handleExtract = async () => {
    setExtracting(true);
    setExtractResult('');
    try {
      const res = await extractData(id, extractType, extractType === 'custom' ? customPrompt : undefined);
      setExtractResult(res.data.rawResult);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Extraction failed');
    } finally {
      setExtracting(false);
    }
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  const suggestedQuestions = [
    'What is the main topic of this document?',
    'Summarize the key points',
    'What are the conclusions?',
    'List all important dates mentioned',
    'Who are the key people mentioned?',
  ];

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
      <Loader size={32} color="#6366f1" style={{ animation: 'spin 1s linear infinite' }} />
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  if (!doc) return null;

  const s = {
    page: { padding: '2rem', maxWidth: 1100, margin: '0 auto' },
    back: {
      display: 'flex', alignItems: 'center', gap: 6,
      color: '#7070a0', cursor: 'pointer', fontSize: '0.9rem',
      background: 'none', border: 'none', marginBottom: '1.5rem',
      fontFamily: "'DM Sans', sans-serif",
    },
    grid: { display: 'grid', gridTemplateColumns: '300px 1fr', gap: '1.5rem' },
    sidebar: {
      display: 'flex', flexDirection: 'column', gap: '1rem',
    },
    card: {
      background: '#111118', border: '1px solid #2a2a3a',
      borderRadius: 14, padding: '1.25rem',
    },
    cardTitle: {
      fontFamily: "'Space Mono', monospace", fontSize: '0.75rem',
      color: '#7070a0', textTransform: 'uppercase', letterSpacing: 1,
      marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: 6,
    },
    tab: (active) => ({
      flex: 1, padding: '0.6rem', border: 'none', borderRadius: 8,
      background: active ? 'rgba(99,102,241,0.15)' : 'transparent',
      color: active ? '#6366f1' : '#7070a0',
      fontWeight: 600, fontSize: '0.82rem', cursor: 'pointer',
      fontFamily: "'DM Sans', sans-serif",
    }),
    chatArea: {
      background: '#111118', border: '1px solid #2a2a3a',
      borderRadius: 14, display: 'flex', flexDirection: 'column', height: 560,
    },
    chatMessages: {
      flex: 1, overflowY: 'auto', padding: '1.25rem', display: 'flex',
      flexDirection: 'column', gap: '1.25rem',
    },
    userBubble: {
      alignSelf: 'flex-end', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
      color: '#fff', borderRadius: '14px 14px 4px 14px', padding: '0.7rem 1.1rem',
      maxWidth: '70%', fontSize: '0.9rem', lineHeight: 1.5,
    },
    aiBubble: {
      alignSelf: 'flex-start', background: '#1a1a25', border: '1px solid #2a2a3a',
      color: '#e8e8f0', borderRadius: '14px 14px 14px 4px', padding: '0.8rem 1.1rem',
      maxWidth: '80%', fontSize: '0.9rem', lineHeight: 1.6, position: 'relative',
    },
    inputRow: {
      borderTop: '1px solid #2a2a3a', padding: '1rem',
      display: 'flex', gap: 10,
    },
    input: {
      flex: 1, background: '#1a1a25', border: '1px solid #2a2a3a',
      borderRadius: 10, padding: '0.75rem 1rem', color: '#e8e8f0',
      fontSize: '0.9rem', outline: 'none', fontFamily: "'DM Sans', sans-serif",
    },
    sendBtn: {
      background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
      border: 'none', borderRadius: 10, padding: '0.75rem 1.1rem',
      cursor: asking ? 'not-allowed' : 'pointer', color: '#fff',
      display: 'flex', alignItems: 'center', gap: 6,
    },
  };

  const statusColors = {
    ready: '#10b981', processing: '#f59e0b', error: '#ef4444',
  };

  return (
    <div style={s.page}>
      <button style={s.back} onClick={() => navigate('/')}>
        <ArrowLeft size={16} /> Back to Documents
      </button>

      <div style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
          <div style={{ background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 10, padding: 8, color: '#6366f1' }}>
            <FileText size={20} />
          </div>
          <div>
            <h1 style={{ fontFamily: "'Space Mono', monospace", fontSize: '1.3rem', fontWeight: 700 }}>
              {doc.originalName}
            </h1>
            <div style={{ display: 'flex', gap: 16, fontSize: '0.82rem', color: '#7070a0', marginTop: 3 }}>
              <span>{doc.pageCount} pages</span>
              <span>{(doc.fileSize / 1024).toFixed(1)} KB</span>
              <span style={{ color: statusColors[doc.status] }}>● {doc.status}</span>
            </div>
          </div>
        </div>
      </div>

      <div style={s.grid}>
        {/* Sidebar */}
        <div style={s.sidebar}>
          {/* Summary */}
          <div style={s.card}>
            <div style={s.cardTitle}><BookOpen size={12} /> Summary</div>
            {doc.status === 'processing' ? (
              <div style={{ color: '#7070a0', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Loader size={12} style={{ animation: 'spin 1s linear infinite' }} /> Generating...
              </div>
            ) : doc.summary ? (
              <p style={{ fontSize: '0.85rem', color: '#b0b0d0', lineHeight: 1.7 }}>{doc.summary}</p>
            ) : (
              <p style={{ fontSize: '0.85rem', color: '#7070a0' }}>No summary available</p>
            )}
          </div>

          {/* Keywords */}
          {doc.keywords && doc.keywords.length > 0 && (
            <div style={s.card}>
              <div style={s.cardTitle}><Tag size={12} /> Keywords</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {doc.keywords.map((kw, i) => (
                  <span key={i} style={{
                    background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)',
                    borderRadius: 20, padding: '4px 10px', fontSize: '0.78rem', color: '#8b8bff',
                  }}>{kw}</span>
                ))}
              </div>
            </div>
          )}

          {/* Stats */}
          <div style={s.card}>
            <div style={s.cardTitle}><Hash size={12} /> Stats</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.83rem' }}>
              {[
                ['Pages', doc.pageCount],
                ['Characters', doc.extractedText?.length?.toLocaleString() || 0],
                ['Questions Asked', doc.queries?.length || 0],
              ].map(([label, val]) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#7070a0' }}>{label}</span>
                  <span style={{ fontFamily: "'Space Mono', monospace", color: '#6366f1' }}>{val}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Suggested questions */}
          <div style={s.card}>
            <div style={s.cardTitle}>Try asking...</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {suggestedQuestions.map((sq, i) => (
                <button key={i} onClick={() => { setQuestion(sq); setActiveTab('qa'); }}
                  style={{
                    background: '#1a1a25', border: '1px solid #2a2a3a', borderRadius: 8,
                    padding: '6px 10px', cursor: 'pointer', color: '#b0b0d0',
                    fontSize: '0.8rem', textAlign: 'left', fontFamily: "'DM Sans', sans-serif",
                  }}
                >{sq}</button>
              ))}
            </div>
          </div>
        </div>

        {/* Main panel */}
        <div>
          {/* Tabs */}
          <div style={{ display: 'flex', gap: 4, background: '#111118', border: '1px solid #2a2a3a', borderRadius: 12, padding: 4, marginBottom: '1rem' }}>
            {[['qa', 'Q&A Chat'], ['extract', 'Data Extract'], ['text', 'Raw Text']].map(([key, label]) => (
              <button key={key} style={s.tab(activeTab === key)} onClick={() => setActiveTab(key)}>
                {label}
              </button>
            ))}
          </div>

          {/* Q&A Tab */}
          {activeTab === 'qa' && (
            <div style={s.chatArea}>
              <div style={s.chatMessages}>
                {answers.length === 0 && (
                  <div style={{ textAlign: 'center', color: '#7070a0', marginTop: '3rem' }}>
                    <Hash size={40} strokeWidth={1} style={{ marginBottom: 12, opacity: 0.4 }} />
                    <p style={{ fontWeight: 600 }}>Ask anything about this document</p>
                    <p style={{ fontSize: '0.85rem', marginTop: 4 }}>The LLM will answer based on the document content</p>
                  </div>
                )}
                {answers.map((item, i) => (
                  <React.Fragment key={i}>
                    <div style={s.userBubble}>{item.question}</div>
                    {item.answer === null ? (
                      <div style={{ ...s.aiBubble, color: '#7070a0' }}>
                        <Loader size={14} style={{ animation: 'spin 1s linear infinite' }} /> Thinking...
                      </div>
                    ) : (
                      <div style={s.aiBubble}>
                        {item.answer}
                        <button onClick={() => handleCopy(item.answer)}
                          style={{ position: 'absolute', top: 8, right: 8, background: 'none', border: 'none', cursor: 'pointer', color: '#7070a0' }}
                          title="Copy">
                          <Copy size={12} />
                        </button>
                      </div>
                    )}
                  </React.Fragment>
                ))}
                <div ref={chatEndRef} />
              </div>

              <form onSubmit={handleAsk} style={s.inputRow}>
                <input
                  style={s.input}
                  value={question}
                  onChange={e => setQuestion(e.target.value)}
                  placeholder={doc.status === 'ready' ? 'Ask a question about this document...' : 'Document is still processing...'}
                  disabled={asking || doc.status !== 'ready'}
                />
                <button type="submit" style={s.sendBtn} disabled={asking || !question.trim() || doc.status !== 'ready'}>
                  {asking ? <Loader size={16} style={{ animation: 'spin 1s linear infinite' }} /> : <Send size={16} />}
                </button>
              </form>
            </div>
          )}

          {/* Extract Tab */}
          {activeTab === 'extract' && (
            <div style={{ ...s.card, minHeight: 400 }}>
              <div style={s.cardTitle}><Database size={12} /> Structured Data Extraction</div>
              <p style={{ color: '#7070a0', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
                Use the LLM to extract specific types of data from the document.
              </p>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: '1rem' }}>
                {['dates', 'names', 'emails', 'phone_numbers', 'amounts', 'addresses', 'custom'].map(type => (
                  <button key={type} onClick={() => setExtractType(type)}
                    style={{
                      background: extractType === type ? 'rgba(99,102,241,0.2)' : '#1a1a25',
                      border: `1px solid ${extractType === type ? '#6366f1' : '#2a2a3a'}`,
                      borderRadius: 8, padding: '6px 14px', cursor: 'pointer',
                      color: extractType === type ? '#6366f1' : '#7070a0',
                      fontSize: '0.82rem', fontFamily: "'DM Sans', sans-serif",
                    }}>
                    {type.replace('_', ' ')}
                  </button>
                ))}
              </div>

              {extractType === 'custom' && (
                <textarea
                  value={customPrompt}
                  onChange={e => setCustomPrompt(e.target.value)}
                  placeholder="Enter your custom extraction prompt..."
                  style={{
                    width: '100%', background: '#1a1a25', border: '1px solid #2a2a3a',
                    borderRadius: 10, padding: '0.75rem', color: '#e8e8f0',
                    fontSize: '0.88rem', resize: 'vertical', minHeight: 80,
                    outline: 'none', fontFamily: "'DM Sans', sans-serif", marginBottom: '1rem',
                  }}
                />
              )}

              <button
                onClick={handleExtract}
                disabled={extracting || doc.status !== 'ready'}
                style={{
                  background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                  border: 'none', borderRadius: 10, padding: '0.75rem 2rem',
                  color: '#fff', fontWeight: 600, cursor: extracting ? 'not-allowed' : 'pointer',
                  display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.9rem',
                  marginBottom: '1.5rem',
                }}
              >
                {extracting ? <><Loader size={14} style={{ animation: 'spin 1s linear infinite' }} /> Extracting...</> : 'Extract Data'}
              </button>

              {extractResult && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <span style={{ fontSize: '0.82rem', color: '#7070a0' }}>Result</span>
                    <button onClick={() => handleCopy(extractResult)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6366f1', display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.8rem' }}>
                      <Copy size={12} /> Copy
                    </button>
                  </div>
                  <pre style={{
                    background: '#0a0a0f', border: '1px solid #2a2a3a', borderRadius: 10,
                    padding: '1rem', fontFamily: "'Space Mono', monospace", fontSize: '0.78rem',
                    color: '#06b6d4', overflowX: 'auto', whiteSpace: 'pre-wrap', lineHeight: 1.6,
                  }}>{extractResult}</pre>
                </div>
              )}
            </div>
          )}

          {/* Raw Text Tab */}
          {activeTab === 'text' && (
            <div style={s.card}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div style={s.cardTitle}><FileText size={12} /> Extracted Text</div>
                <button onClick={() => handleCopy(doc.extractedText)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6366f1', display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.8rem' }}>
                  <Copy size={12} /> Copy all
                </button>
              </div>
              <pre style={{
                background: '#0a0a0f', border: '1px solid #2a2a3a', borderRadius: 10,
                padding: '1.25rem', fontFamily: "'Space Mono', monospace", fontSize: '0.76rem',
                color: '#b0b0d0', maxHeight: 480, overflowY: 'auto', whiteSpace: 'pre-wrap',
                lineHeight: 1.7,
              }}>
                {doc.extractedText}
              </pre>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
