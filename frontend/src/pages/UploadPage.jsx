/**
 * Upload Page
 * Drag-and-drop PDF upload with progress indicator and validation.
 */

import React, { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import {
  Upload, FileText, CheckCircle2, AlertCircle,
  Loader2, ArrowRight, RefreshCw, X
} from 'lucide-react'
import clsx from 'clsx'

export default function UploadPage({ reportState, upload, hasReport, setActivePage }) {
  const { isUploading, uploadProgress, error, uploadResult, filename } = reportState
  const [dragActive, setDragActive] = useState(false)

  const onDrop = useCallback(async (acceptedFiles, rejectedFiles) => {
    if (rejectedFiles.length > 0) return
    const file = acceptedFiles[0]
    if (file) {
      try {
        await upload(file)
      } catch (e) {
        // error is handled in hook state
      }
    }
  }, [upload])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    maxFiles: 1,
    disabled: isUploading,
    onDragEnter: () => setDragActive(true),
    onDragLeave: () => setDragActive(false),
  })

  const isSuccess = !!uploadResult && !error

  return (
    <div className="min-h-screen p-8 animate-fade-in">
      <div className="max-w-2xl mx-auto">

        {/* Header */}
        <div className="mb-10">
          <h2 className="font-display text-3xl font-bold text-white mb-2">
            Upload Medical Report
          </h2>
          <p style={{ color: '#94a3b8' }}>
            Upload your lab report or medical document (PDF) to begin AI-powered analysis.
          </p>
        </div>

        {/* Drop Zone */}
        <div
          {...getRootProps()}
          className={clsx(
            'relative rounded-2xl border-2 border-dashed transition-all duration-300 cursor-pointer overflow-hidden',
            isDragActive || dragActive
              ? 'border-teal-400 scale-[1.01]'
              : isSuccess
              ? 'border-green-500/40 cursor-default'
              : error
              ? 'border-red-500/40'
              : 'border-white/10 hover:border-teal-500/40',
            isUploading ? 'cursor-wait' : ''
          )}
          style={{
            background: isDragActive
              ? 'rgba(20,184,166,0.06)'
              : isSuccess
              ? 'rgba(34,197,94,0.04)'
              : 'rgba(255,255,255,0.02)',
            minHeight: '280px',
          }}
        >
          <input {...getInputProps()} />

          {/* Animated grid background */}
          <div className="absolute inset-0 grid-bg opacity-40" />

          <div className="relative flex flex-col items-center justify-center p-12 text-center">

            {/* State: Uploading */}
            {isUploading && (
              <div className="space-y-5 w-full max-w-xs">
                <div className="w-16 h-16 mx-auto rounded-2xl flex items-center justify-center"
                  style={{ background: 'rgba(20,184,166,0.15)', border: '1px solid rgba(20,184,166,0.2)' }}>
                  <Loader2 size={28} className="animate-spin" style={{ color: '#14b8a6' }} />
                </div>
                <div>
                  <p className="text-white font-medium mb-1">Processing your report...</p>
                  <p className="text-sm" style={{ color: '#64748b' }}>
                    Extracting text, building AI index
                  </p>
                </div>
                {/* Progress bar */}
                <div className="w-full h-1.5 rounded-full" style={{ background: 'rgba(255,255,255,0.08)' }}>
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${uploadProgress}%`,
                      background: 'linear-gradient(90deg, #14b8a6, #0891b2)',
                    }}
                  />
                </div>
                <p className="text-xs font-mono" style={{ color: '#14b8a6' }}>{uploadProgress}%</p>
              </div>
            )}

            {/* State: Success */}
            {isSuccess && !isUploading && (
              <div className="space-y-4">
                <div className="w-16 h-16 mx-auto rounded-2xl flex items-center justify-center"
                  style={{ background: 'rgba(34,197,94,0.15)', border: '1px solid rgba(34,197,94,0.2)' }}>
                  <CheckCircle2 size={28} style={{ color: '#22c55e' }} />
                </div>
                <div>
                  <p className="text-white font-semibold text-lg">Report Processed!</p>
                  <p className="text-sm mt-1" style={{ color: '#64748b' }}>{filename}</p>
                </div>
                <div className="flex gap-4 text-sm justify-center flex-wrap">
                  {[
                    { label: 'Pages', value: uploadResult.page_count },
                    { label: 'Lab Values', value: uploadResult.lab_values_found },
                    { label: 'Tables', value: uploadResult.tables_found },
                  ].map(({ label, value }) => (
                    <div key={label} className="px-3 py-1.5 rounded-lg text-center"
                      style={{ background: 'rgba(20,184,166,0.1)', border: '1px solid rgba(20,184,166,0.15)' }}>
                      <p className="font-bold text-white">{value}</p>
                      <p className="text-xs" style={{ color: '#5eead4' }}>{label}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* State: Error */}
            {error && !isUploading && (
              <div className="space-y-3">
                <div className="w-16 h-16 mx-auto rounded-2xl flex items-center justify-center"
                  style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.2)' }}>
                  <AlertCircle size={28} style={{ color: '#ef4444' }} />
                </div>
                <p className="text-white font-medium">Upload Failed</p>
                <p className="text-sm max-w-xs" style={{ color: '#ef4444' }}>{error}</p>
                <p className="text-sm" style={{ color: '#64748b' }}>Click to try again</p>
              </div>
            )}

            {/* State: Default */}
            {!isUploading && !isSuccess && !error && (
              <div className="space-y-4">
                <div className="w-16 h-16 mx-auto rounded-2xl flex items-center justify-center animate-float"
                  style={{ background: 'rgba(20,184,166,0.1)', border: '1px solid rgba(20,184,166,0.2)' }}>
                  <Upload size={28} style={{ color: '#14b8a6' }} />
                </div>
                <div>
                  <p className="text-white font-semibold text-lg">
                    {isDragActive ? 'Drop your PDF here' : 'Drag & drop your medical report'}
                  </p>
                  <p className="text-sm mt-1" style={{ color: '#64748b' }}>
                    or <span style={{ color: '#14b8a6' }}>click to browse</span> — PDF files only
                  </p>
                </div>
                <p className="text-xs px-4 py-2 rounded-full"
                  style={{ background: 'rgba(255,255,255,0.04)', color: '#475569', border: '1px solid rgba(255,255,255,0.06)' }}>
                  Lab reports, blood tests, diagnostic reports supported
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Actions after success */}
        {isSuccess && !isUploading && (
          <div className="mt-6 flex gap-3">
            <button
              onClick={() => setActivePage('dashboard')}
              className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl font-semibold text-sm text-white transition-all hover:opacity-90 active:scale-95"
              style={{ background: 'linear-gradient(135deg, #14b8a6, #0891b2)' }}
            >
              View Dashboard <ArrowRight size={16} />
            </button>
            <button
              onClick={() => setActivePage('chat')}
              className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl font-medium text-sm transition-all hover:bg-white/10"
              style={{ background: 'rgba(255,255,255,0.05)', color: '#94a3b8', border: '1px solid rgba(255,255,255,0.08)' }}
            >
              Ask AI Chat
            </button>
          </div>
        )}

        {/* Features list */}
        {!isSuccess && (
          <div className="mt-8 grid grid-cols-2 gap-3">
            {[
              { icon: '🔬', title: 'Lab Value Extraction', desc: 'Auto-detects test values and reference ranges' },
              { icon: '📊', title: 'Visual Dashboard', desc: 'Charts and abnormality detection' },
              { icon: '🤖', title: 'AI Analysis', desc: 'Groq LLM explains your results clearly' },
              { icon: '💬', title: 'RAG Chat', desc: 'Ask questions about your specific report' },
            ].map(({ icon, title, desc }) => (
              <div key={title} className="p-4 rounded-xl"
                style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div className="text-xl mb-2">{icon}</div>
                <p className="text-sm font-medium text-white">{title}</p>
                <p className="text-xs mt-0.5" style={{ color: '#64748b' }}>{desc}</p>
              </div>
            ))}
          </div>
        )}

        {/* Disclaimer */}
        <p className="mt-6 text-center text-xs" style={{ color: '#334155' }}>
          🔒 Your data is processed locally. For informational purposes only — not a substitute for medical advice.
        </p>
      </div>
    </div>
  )
}
