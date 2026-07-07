import axios from 'axios';

const API = axios.create({ baseURL: '/api' });

export const uploadPDF = (formData, onProgress) =>
  API.post('/pdf/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (e) => onProgress && onProgress(Math.round((e.loaded * 100) / e.total)),
  });

export const getAllDocuments = () => API.get('/pdf');
export const getDocument = (id) => API.get(`/pdf/${id}`);
export const deleteDocument = (id) => API.delete(`/pdf/${id}`);
export const getCohereStatus = () => API.get('/pdf/status/cohere');

export const askQuestion = (id, question) =>
  API.post(`/query/${id}/ask`, { question });

export const getQueryHistory = (id) => API.get(`/query/${id}/history`);

export const extractData = (id, extractionType, customPrompt) =>
  API.post(`/query/${id}/extract`, { extractionType, customPrompt });
