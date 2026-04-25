/**
 * Dashboard Page
 * Full analysis view: health score, charts, lab values table, AI summary.
 */

import React, { useState } from 'react'
import {
  Activity, TrendingUp, AlertTriangle, CheckCircle2,
  ChevronDown, ChevronUp, Loader2, Info, BarChart2,
  PieChart, Heart, Brain, RefreshCw
} from 'lucide-react'
import { LabBarChart, DistributionPieChart, HealthGauge, TrendLineChart } from '../charts/Charts'
import clsx from 'clsx'

// ── Stat Card ─────────────────────────────────────────────────────────────────

function StatCard({ icon: Icon, label, value, color, subtext }) {
  return (
    <div className="p-5 rounded-2xl relative overflow-hidden"
      style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
      <div className="absolute top-0 right-0 w-20 h-20 rounded-full -mr-8 -mt-8 opacity-10"
        style={{ background: color }} />
      <div className="flex items-start gap-3">
        <div className="p-2.5 rounded-xl" style={{ background: `${color}20` }}>
          <Icon size={18} style={{ color }} />
        </div>
        <div>
          <p className="text-2xl font-bold font-display text-white">{value}</p>
          <p className="text-sm font-medium" style={{ color: '#94a3b8' }}>{label}</p>
          {subtext && <p className="text-xs mt-0.5" style={{ color: '#475569' }}>{subtext}</p>}
        </div>
      </div>
    </div>
  )
}

// ── Chart Section wrapper ─────────────────────────────────────────────────────

function ChartCard({ title, icon: Icon, children, className = '' }) {
  return (
    <div className={clsx('p-6 rounded-2xl', className)}
      style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)' }}>
      <div className="flex items-center gap-2 mb-5">
        <Icon size={16} style={{ color: '#14b8a6' }} />
        <h3 className="text-sm font-semibold text-white">{title}</h3>
      </div>
      {children}
    </div>
  )
}

// ── AI Summary Card ───────────────────────────────────────────────────────────

function AISummaryCard({ summary }) {
  const [expanded, setExpanded] = useState(false)
  if (!summary) return null

  const riskColors = {
    low: { bg: 'rgba(34,197,94,0.1)', border: 'rgba(34,197,94,0.2)', text: '#22c55e' },
    moderate: { bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.2)', text: '#f59e0b' },
    high: { bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.2)', text: '#ef4444' },
  }
  const risk = riskColors[summary.risk_level] || riskColors.low

  return (
    <div className="p-6 rounded-2xl animate-slide-up"
      style={{ background: 'rgba(20,184,166,0.04)', border: '1px solid rgba(20,184,166,0.12)' }}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Brain size={16} style={{ color: '#14b8a6' }} />
          <h3 className="text-sm font-semibold text-white">AI Analysis Summary</h3>
          <span className="text-xs px-2 py-0.5 rounded-full"
            style={{ background: 'rgba(20,184,166,0.15)', color: '#5eead4' }}>
            Powered by Groq LLM
          </span>
        </div>
        <span className="text-xs px-3 py-1 rounded-full font-medium"
          style={{ background: risk.bg, border: `1px solid ${risk.border}`, color: risk.text }}>
          {summary.risk_level?.toUpperCase()} RISK
        </span>
      </div>

      {/* Patient Summary */}
      <p className="text-sm leading-relaxed mb-5" style={{ color: '#cbd5e1' }}>
        {summary.patient_summary}
      </p>

      {/* Key Findings */}
      {summary.key_findings?.length > 0 && (
        <div className="mb-4">
          <p className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: '#5eead4' }}>
            Key Findings
          </p>
          <ul className="space-y-1.5">
            {summary.key_findings.map((f, i) => (
              <li key={i} className="flex items-start gap-2 text-sm" style={{ color: '#94a3b8' }}>
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: '#14b8a6' }} />
                {f}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Expanded content */}
      {expanded && (
        <div className="space-y-4 mt-4 pt-4"
          style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          {/* Abnormal values */}
          {summary.abnormal_values?.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: '#f87171' }}>
                Abnormal Values Explained
              </p>
              <ul className="space-y-1.5">
                {summary.abnormal_values.map((v, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm"
                    style={{ color: '#fca5a5', background: 'rgba(239,68,68,0.05)', padding: '6px 10px', borderRadius: '8px' }}>
                    <AlertTriangle size={13} className="mt-0.5 flex-shrink-0" style={{ color: '#ef4444' }} />
                    {v}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Health suggestions */}
          {summary.health_suggestions?.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: '#34d399' }}>
                Health Suggestions
              </p>
              <ul className="space-y-1.5">
                {summary.health_suggestions.map((s, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm" style={{ color: '#6ee7b7' }}>
                    <CheckCircle2 size={13} className="mt-0.5 flex-shrink-0" style={{ color: '#22c55e' }} />
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Follow up */}
          {summary.follow_up && (
            <div className="px-4 py-3 rounded-xl text-sm"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', color: '#94a3b8' }}>
              <span className="font-medium text-white">Follow-up: </span>{summary.follow_up}
            </div>
          )}

          <p className="text-xs italic" style={{ color: '#334155' }}>
            ⚕️ Disclaimer: This analysis is for informational purposes only. Always consult a qualified healthcare professional.
          </p>
        </div>
      )}

      <button
        onClick={() => setExpanded(!expanded)}
        className="mt-4 flex items-center gap-1.5 text-sm transition-colors hover:opacity-80"
        style={{ color: '#14b8a6' }}
      >
        {expanded ? <><ChevronUp size={15} /> Show less</> : <><ChevronDown size={15} /> Show full analysis</>}
      </button>
    </div>
  )
}

// ── Lab Values Table ───────────────────────────────────────────────────────────

function LabValuesTable({ labValues }) {
  const [showAll, setShowAll] = useState(false)
  const displayed = showAll ? labValues : labValues.slice(0, 10)

  if (!labValues?.length) return (
    <div className="text-center py-8 text-sm" style={{ color: '#475569' }}>
      No lab values detected in this report.
    </div>
  )

  return (
    <div>
      <div className="overflow-x-auto rounded-xl" style={{ border: '1px solid rgba(255,255,255,0.07)' }}>
        <table className="w-full text-sm">
          <thead>
            <tr style={{ background: 'rgba(255,255,255,0.04)', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
              {['Test Name', 'Value', 'Unit', 'Reference', 'Status'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wide"
                  style={{ color: '#64748b' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {displayed.map((v, i) => (
              <tr key={i}
                className="transition-colors hover:bg-white/[0.02]"
                style={{ borderBottom: i < displayed.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}>
                <td className="px-4 py-3 font-medium text-white">{v.name}</td>
                <td className="px-4 py-3 font-mono font-medium"
                  style={{ color: v.is_abnormal ? '#f87171' : '#4ade80' }}>
                  {v.value}
                </td>
                <td className="px-4 py-3" style={{ color: '#64748b' }}>{v.unit || '—'}</td>
                <td className="px-4 py-3" style={{ color: '#64748b' }}>{v.reference_range || '—'}</td>
                <td className="px-4 py-3">
                  <span className="px-2.5 py-1 rounded-full text-xs font-medium"
                    style={v.is_abnormal
                      ? { background: 'rgba(239,68,68,0.12)', color: '#f87171', border: '1px solid rgba(239,68,68,0.2)' }
                      : { background: 'rgba(34,197,94,0.12)', color: '#4ade80', border: '1px solid rgba(34,197,94,0.2)' }}>
                    {v.is_abnormal ? '⚠ Abnormal' : '✓ Normal'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {labValues.length > 10 && (
        <button
          onClick={() => setShowAll(!showAll)}
          className="mt-3 text-sm transition-colors"
          style={{ color: '#14b8a6' }}>
          {showAll ? 'Show less' : `Show all ${labValues.length} values`}
        </button>
      )}
    </div>
  )
}

// ── Dashboard Page ────────────────────────────────────────────────────────────

export default function Dashboard({ analysisState, loadAnalysis, setActivePage }) {
  const { data, isLoading, error } = analysisState

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center space-y-4">
          <Loader2 size={40} className="animate-spin mx-auto" style={{ color: '#14b8a6' }} />
          <p className="text-white font-medium">Loading analysis...</p>
        </div>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center space-y-4">
          <Info size={40} className="mx-auto" style={{ color: '#64748b' }} />
          <p className="text-white font-medium">No analysis available</p>
          <p style={{ color: '#64748b' }}>Upload a medical report to view the dashboard.</p>
          <button onClick={() => setActivePage('upload')}
            className="px-5 py-2.5 rounded-xl text-sm font-medium text-white"
            style={{ background: 'rgba(20,184,166,0.15)', border: '1px solid rgba(20,184,166,0.2)' }}>
            Upload Report
          </button>
        </div>
      </div>
    )
  }

  const { lab_values, chart_data, ai_summary, filename, page_count, total_values, abnormal_count } = data

  return (
    <div className="p-8 animate-fade-in space-y-6 pb-16">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="font-display text-3xl font-bold text-white mb-1">Analysis Dashboard</h2>
          <p style={{ color: '#64748b' }} className="text-sm">{filename} · {page_count} pages</p>
        </div>
        <button onClick={loadAnalysis}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm transition-all hover:bg-white/10"
          style={{ color: '#94a3b8', border: '1px solid rgba(255,255,255,0.08)' }}>
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={Activity} label="Total Tests" value={total_values} color="#14b8a6" subtext="Detected" />
        <StatCard icon={CheckCircle2} label="Normal" value={total_values - abnormal_count} color="#22c55e" subtext="Within range" />
        <StatCard icon={AlertTriangle} label="Abnormal" value={abnormal_count} color="#ef4444" subtext="Outside range" />
        <StatCard icon={Heart} label="Health Score" value={`${chart_data.gauge || 0}`} color="#f59e0b" subtext="out of 100" />
      </div>

      {/* AI Summary */}
      <AISummaryCard summary={ai_summary} />

      {/* Charts Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Health Gauge */}
        <ChartCard title="Health Score" icon={Heart}>
          <HealthGauge score={chart_data.gauge} />
        </ChartCard>

        {/* Pie */}
        <ChartCard title="Value Distribution" icon={PieChart}>
          <DistributionPieChart data={chart_data.pie} />
        </ChartCard>

        {/* Bar chart (spans 2 cols on xl) */}
        <div className="xl:col-span-3">
          <ChartCard title="Lab Values Overview" icon={BarChart2}>
            <LabBarChart data={chart_data.bar} />
          </ChartCard>
        </div>

        {/* Trend chart */}
        <div className="xl:col-span-3">
          <ChartCard title="Value Trend (Sequential)" icon={TrendingUp}>
            <TrendLineChart data={chart_data.bar} />
          </ChartCard>
        </div>
      </div>

      {/* Lab Values Table */}
      <div className="p-6 rounded-2xl"
        style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)' }}>
        <h3 className="text-sm font-semibold text-white mb-5 flex items-center gap-2">
          <Activity size={15} style={{ color: '#14b8a6' }} /> Detailed Lab Values
        </h3>
        <LabValuesTable labValues={lab_values} />
      </div>
    </div>
  )
}
