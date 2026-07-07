import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/Navbar';
import DocumentsPage from './pages/DocumentsPage';
import UploadPage from './pages/UploadPage';
import DocumentDetailPage from './pages/DocumentDetailPage';

export default function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#1a1a25',
            color: '#e8e8f0',
            border: '1px solid #2a2a3a',
            fontFamily: "'DM Sans', sans-serif",
            fontSize: '0.9rem',
          },
          success: { iconTheme: { primary: '#10b981', secondary: '#0a0a0f' } },
          error: { iconTheme: { primary: '#ef4444', secondary: '#0a0a0f' } },
        }}
      />
      <Navbar />
      <Routes>
        <Route path="/" element={<DocumentsPage />} />
        <Route path="/upload" element={<UploadPage />} />
        <Route path="/document/:id" element={<DocumentDetailPage />} />
      </Routes>
    </BrowserRouter>
  );
}
