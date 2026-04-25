/**
 * App.jsx — Root Component
 * Manages routing between pages, dark/light mode, and shared state.
 */

import React, { useState, useEffect } from 'react'
import Sidebar from './components/Sidebar'
import UploadPage from './pages/UploadPage'
import Dashboard from './pages/Dashboard'
import ChatPage from './pages/ChatPage'
import { useReport } from './hooks/useReport'

export default function App() {
  const [activePage, setActivePage] = useState('upload')
  const [darkMode, setDarkMode] = useState(true)

  // Apply dark/light class to <html>
  useEffect(() => {
    document.documentElement.classList.toggle('light', !darkMode)
  }, [darkMode])

  // Shared report state and actions
  const {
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
  } = useReport()

  // Navigate to dashboard after upload success
  useEffect(() => {
    if (reportState.uploadResult && !reportState.isUploading) {
      // slight delay for UX
      const t = setTimeout(() => {}, 1500)
      return () => clearTimeout(t)
    }
  }, [reportState.uploadResult])

  const handleReset = async () => {
    await reset()
    setActivePage('upload')
  }

  return (
    <div className={`flex min-h-screen ${darkMode ? '' : 'light'}`}
      style={{ background: 'var(--bg-primary)' }}>

      {/* Sidebar */}
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        hasReport={hasReport}
        reportName={reportState.filename}
        onReset={handleReset}
        darkMode={darkMode}
        toggleDarkMode={() => setDarkMode(!darkMode)}
      />

      {/* Main content — offset by sidebar width */}
      <main className="flex-1 ml-64 min-h-screen relative">

        {/* Subtle background noise/gradient */}
        <div className="fixed inset-0 ml-64 pointer-events-none"
          style={{
            background: darkMode
              ? 'radial-gradient(ellipse 80% 50% at 60% 0%, rgba(20,184,166,0.06) 0%, transparent 60%)'
              : 'radial-gradient(ellipse 80% 50% at 60% 0%, rgba(20,184,166,0.04) 0%, transparent 60%)',
          }}
        />

        {/* Page routing */}
        <div className="relative z-10 h-full">
          {activePage === 'upload' && (
            <UploadPage
              reportState={reportState}
              upload={upload}
              hasReport={hasReport}
              setActivePage={setActivePage}
            />
          )}

          {activePage === 'dashboard' && (
            <Dashboard
              analysisState={analysisState}
              loadAnalysis={loadAnalysis}
              setActivePage={setActivePage}
            />
          )}

          {activePage === 'chat' && (
            <ChatPage
              chatState={chatState}
              sendMessage={sendMessage}
              setUseRag={setUseRag}
              clearChat={clearChat}
              hasReport={hasReport}
            />
          )}
        </div>
      </main>
    </div>
  )
}
