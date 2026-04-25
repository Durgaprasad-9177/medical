/**
 * Sidebar Navigation Component
 * Fixed left sidebar with navigation links and report status indicator.
 */

import React from 'react'
import {
  Upload, LayoutDashboard, MessageSquare, Activity,
  FileText, Trash2, Moon, Sun, ChevronRight
} from 'lucide-react'
import clsx from 'clsx'

const NAV_ITEMS = [
  { id: 'upload', label: 'Upload Report', icon: Upload },
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'chat', label: 'AI Chat', icon: MessageSquare },
]

export default function Sidebar({ activePage, setActivePage, hasReport, reportName, onReset, darkMode, toggleDarkMode }) {
  return (
    <aside className="fixed left-0 top-0 h-screen w-64 flex flex-col z-40"
      style={{
        background: 'linear-gradient(180deg, rgba(10,15,30,0.98) 0%, rgba(15,23,42,0.98) 100%)',
        borderRight: '1px solid rgba(255,255,255,0.06)',
        backdropFilter: 'blur(20px)',
      }}>

      {/* Logo */}
      <div className="px-6 pt-8 pb-6">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #14b8a6, #0891b2)' }}>
            <Activity size={18} className="text-white" />
          </div>
          <div>
            <h1 className="font-display font-bold text-white text-lg leading-tight">MedAssist</h1>
            <p className="text-xs" style={{ color: '#14b8a6' }}>AI Report Analyzer</p>
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className="mx-4 h-px" style={{ background: 'rgba(255,255,255,0.06)' }} />

      {/* Report status badge */}
      {hasReport && (
        <div className="mx-4 mt-4 px-3 py-2.5 rounded-xl"
          style={{ background: 'rgba(20,184,166,0.1)', border: '1px solid rgba(20,184,166,0.2)' }}>
          <div className="flex items-center gap-2">
            <FileText size={14} style={{ color: '#14b8a6' }} />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium" style={{ color: '#14b8a6' }}>Report Loaded</p>
              <p className="text-xs truncate" style={{ color: '#5eead4' }}>{reportName}</p>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-3 mt-4 space-y-1">
        <p className="px-3 mb-2 text-xs font-semibold uppercase tracking-widest"
          style={{ color: 'rgba(148,163,184,0.4)' }}>Navigation</p>

        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activePage === id
          const isDisabled = (id === 'dashboard' || id === 'chat') && !hasReport && id !== 'upload'

          return (
            <button
              key={id}
              onClick={() => !isDisabled && setActivePage(id)}
              disabled={isDisabled}
              className={clsx(
                'w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all duration-200 group relative',
                isActive
                  ? 'text-white'
                  : isDisabled
                  ? 'opacity-30 cursor-not-allowed text-slate-500'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              )}
              style={isActive ? {
                background: 'linear-gradient(135deg, rgba(20,184,166,0.15), rgba(8,145,178,0.1))',
                border: '1px solid rgba(20,184,166,0.2)',
                color: '#5eead4',
              } : {}}
            >
              <Icon size={18} className={clsx(isActive ? '' : 'group-hover:text-teal-400')}
                style={isActive ? { color: '#14b8a6' } : {}} />
              <span>{label}</span>
              {isActive && (
                <ChevronRight size={14} className="ml-auto" style={{ color: '#14b8a6' }} />
              )}
              {id === 'upload' && !hasReport && !isActive && (
                <span className="ml-auto w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
              )}
            </button>
          )
        })}
      </nav>

      {/* Bottom actions */}
      <div className="px-4 pb-6 space-y-2">
        <div className="h-px mx-0 mb-3" style={{ background: 'rgba(255,255,255,0.06)' }} />

        {/* Dark/Light toggle */}
        <button
          onClick={toggleDarkMode}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-400 hover:text-slate-200 hover:bg-white/5 transition-all"
        >
          {darkMode ? <Sun size={16} /> : <Moon size={16} />}
          <span>{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
        </button>

        {/* Reset */}
        {hasReport && (
          <button
            onClick={onReset}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all"
            style={{ color: '#ef4444' }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(239,68,68,0.08)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
          >
            <Trash2 size={16} />
            <span>Clear Report</span>
          </button>
        )}

        {/* Version */}
        <p className="text-center text-xs pt-2" style={{ color: 'rgba(148,163,184,0.3)' }}>
          MedAssist AI v1.0.0
        </p>
      </div>
    </aside>
  )
}
