/**
 * useReport Hook
 * Global state hook for report data, upload status, and analysis.
 * Shared across all pages via prop drilling or context.
 */

import { useState, useCallback } from 'react'
import { uploadReport, getAnalysis, askQuestion, resetReport } from '../api/client'

export function useReport() {
  const [reportState, setReportState] = useState({
    file: null,
    filename: null,
    isUploading: false,
    uploadProgress: 0,
    isProcessing: false,
    uploadResult: null,
    error: null,
  })

  const [analysisState, setAnalysisState] = useState({
    data: null,
    isLoading: false,
    error: null,
  })

  const [chatState, setChatState] = useState({
    messages: [],
    isLoading: false,
    useRag: true,
  })

  // ── Upload ────────────────────────────────────────────────────────────────

  const upload = useCallback(async (file) => {
    setReportState((s) => ({
      ...s,
      file,
      isUploading: true,
      uploadProgress: 0,
      error: null,
      uploadResult: null,
    }))

    try {
      const response = await uploadReport(file, (progressEvent) => {
        const pct = Math.round((progressEvent.loaded * 100) / progressEvent.total)
        setReportState((s) => ({ ...s, uploadProgress: pct }))
      })

      setReportState((s) => ({
        ...s,
        isUploading: false,
        uploadProgress: 100,
        filename: file.name,
        uploadResult: response.data,
      }))

      // Auto-load analysis after upload
      await loadAnalysis()
      return response.data
    } catch (err) {
      setReportState((s) => ({
        ...s,
        isUploading: false,
        error: err.message,
      }))
      throw err
    }
  }, [])

  // ── Analysis ──────────────────────────────────────────────────────────────

  const loadAnalysis = useCallback(async () => {
    setAnalysisState((s) => ({ ...s, isLoading: true, error: null }))
    try {
      const response = await getAnalysis()
      setAnalysisState({ data: response.data, isLoading: false, error: null })
      return response.data
    } catch (err) {
      setAnalysisState((s) => ({ ...s, isLoading: false, error: err.message }))
      throw err
    }
  }, [])

  // ── Chat ──────────────────────────────────────────────────────────────────

  const sendMessage = useCallback(async (question) => {
    const userMsg = { role: 'user', content: question, id: Date.now() }
    setChatState((s) => ({
      ...s,
      messages: [...s.messages, userMsg],
      isLoading: true,
    }))

    try {
      const response = await askQuestion(question, chatState.useRag)
      const { answer, mode, has_report } = response.data

      const assistantMsg = {
        role: 'assistant',
        content: answer,
        mode,
        has_report,
        id: Date.now() + 1,
      }

      setChatState((s) => ({
        ...s,
        messages: [...s.messages, assistantMsg],
        isLoading: false,
      }))
    } catch (err) {
      const errorMsg = {
        role: 'assistant',
        content: `Sorry, I encountered an error: ${err.message}`,
        isError: true,
        id: Date.now() + 1,
      }
      setChatState((s) => ({
        ...s,
        messages: [...s.messages, errorMsg],
        isLoading: false,
      }))
    }
  }, [chatState.useRag])

  const setUseRag = useCallback((val) => {
    setChatState((s) => ({ ...s, useRag: val }))
  }, [])

  const clearChat = useCallback(() => {
    setChatState((s) => ({ ...s, messages: [] }))
  }, [])

  // ── Reset ─────────────────────────────────────────────────────────────────

  const reset = useCallback(async () => {
    await resetReport()
    setReportState({
      file: null, filename: null, isUploading: false,
      uploadProgress: 0, isProcessing: false, uploadResult: null, error: null,
    })
    setAnalysisState({ data: null, isLoading: false, error: null })
    setChatState({ messages: [], isLoading: false, useRag: true })
  }, [])

  const hasReport = !!analysisState.data

  return {
    reportState,
    analysisState,
    chatState,
    upload,
    loadAnalysis,
    sendMessage,
    setUseRag,
    clearChat,
    reset,
    hasReport,
  }
}
