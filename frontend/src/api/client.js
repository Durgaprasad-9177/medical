/**
 * API Client
 * Centralized axios instance for all backend communication.
 */

import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 120000, // 2 min for large PDF processing
  headers: { 'Content-Type': 'application/json' },
})

// ─── Request interceptor ──────────────────────────────────────────────────────
api.interceptors.request.use(
  (config) => config,
  (error) => Promise.reject(error)
)

// ─── Response interceptor ─────────────────────────────────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.detail ||
      error.response?.data?.message ||
      error.message ||
      'An unexpected error occurred'
    return Promise.reject(new Error(message))
  }
)

// ─── API Methods ──────────────────────────────────────────────────────────────

/** Check backend status and whether a report is loaded */
export const getStatus = () => api.get('/status')

/** Upload a PDF medical report */
export const uploadReport = (file, onUploadProgress) => {
  const formData = new FormData()
  formData.append('file', file)
  return api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress,
  })
}

/** Fetch full analysis (lab values, charts, AI summary) */
export const getAnalysis = () => api.get('/analysis')

/** Ask a question (RAG or general) */
export const askQuestion = (question, useRag = true) =>
  api.post('/ask', { question, use_rag: useRag })

/** Reset / clear the current report */
export const resetReport = () => api.delete('/reset')

export default api
