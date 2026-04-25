/**
 * Chart Components
 * All Recharts-based visualizations for the medical dashboard.
 */

import React from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line, ReferenceLine,
} from 'recharts'

// ── Color palette ─────────────────────────────────────────────────────────────

const COLORS = {
  normal: '#22c55e',
  abnormal: '#ef4444',
  accent: '#14b8a6',
  accentAlt: '#0891b2',
  grid: 'rgba(255,255,255,0.05)',
  axis: '#475569',
}

// ── Custom Tooltip ─────────────────────────────────────────────────────────────

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  const item = payload[0]?.payload || {}

  return (
    <div className="rounded-xl px-4 py-3 text-sm shadow-2xl"
      style={{
        background: 'rgba(10,15,30,0.95)',
        border: '1px solid rgba(255,255,255,0.1)',
        backdropFilter: 'blur(20px)',
        maxWidth: '220px',
      }}>
      <p className="font-semibold text-white mb-1">{label}</p>
      <p style={{ color: item.isAbnormal ? '#f87171' : '#4ade80' }}>
        Value: <strong>{item.value} {item.unit}</strong>
      </p>
      {item.referenceRange && (
        <p style={{ color: '#94a3b8' }}>Ref: {item.referenceRange}</p>
      )}
      <span className="inline-block mt-1 px-2 py-0.5 rounded text-xs font-medium"
        style={{
          background: item.isAbnormal ? 'rgba(239,68,68,0.15)' : 'rgba(34,197,94,0.15)',
          color: item.isAbnormal ? '#f87171' : '#4ade80',
        }}>
        {item.isAbnormal ? '⚠ Abnormal' : '✓ Normal'}
      </span>
    </div>
  )
}

// ── Lab Values Bar Chart ───────────────────────────────────────────────────────

export function LabBarChart({ data }) {
  if (!data?.length) return <EmptyState label="No lab values to display" />

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 60 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={COLORS.grid} vertical={false} />
        <XAxis
          dataKey="name"
          tick={{ fill: COLORS.axis, fontSize: 10 }}
          angle={-40}
          textAnchor="end"
          interval={0}
          height={70}
        />
        <YAxis tick={{ fill: COLORS.axis, fontSize: 11 }} />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
        <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={40}>
          {data.map((entry, i) => (
            <Cell
              key={i}
              fill={entry.isAbnormal ? COLORS.abnormal : COLORS.accent}
              fillOpacity={entry.isAbnormal ? 1 : 0.85}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

// ── Normal vs Abnormal Pie Chart ───────────────────────────────────────────────

const PIE_COLORS = [COLORS.normal, COLORS.abnormal]

const PieLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
  if (percent < 0.05) return null
  const RADIAN = Math.PI / 180
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5
  const x = cx + radius * Math.cos(-midAngle * RADIAN)
  const y = cy + radius * Math.sin(-midAngle * RADIAN)
  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central"
      fontSize={13} fontWeight="600">
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  )
}

export function DistributionPieChart({ data }) {
  if (!data?.length) return <EmptyState label="No distribution data" />

  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="45%"
          innerRadius={65}
          outerRadius={100}
          paddingAngle={3}
          dataKey="value"
          labelLine={false}
          label={PieLabel}
        >
          {data.map((entry, i) => (
            <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} stroke="transparent" />
          ))}
        </Pie>
        <Legend
          iconType="circle"
          iconSize={8}
          formatter={(val) => <span style={{ color: '#94a3b8', fontSize: 13 }}>{val}</span>}
        />
        <Tooltip
          formatter={(value, name) => [value + ' tests', name]}
          contentStyle={{
            background: 'rgba(10,15,30,0.95)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '12px',
            color: '#fff',
          }}
        />
      </PieChart>
    </ResponsiveContainer>
  )
}

// ── Health Score Gauge ─────────────────────────────────────────────────────────

export function HealthGauge({ score }) {
  const clampedScore = Math.max(0, Math.min(100, score || 0))
  const angle = -225 + (clampedScore / 100) * 270

  const getColor = (s) => {
    if (s >= 75) return '#22c55e'
    if (s >= 50) return '#f59e0b'
    return '#ef4444'
  }

  const getRiskLabel = (s) => {
    if (s >= 75) return { label: 'Low Risk', color: '#22c55e' }
    if (s >= 50) return { label: 'Moderate Risk', color: '#f59e0b' }
    return { label: 'High Risk', color: '#ef4444' }
  }

  const color = getColor(clampedScore)
  const { label, color: labelColor } = getRiskLabel(clampedScore)
  const circumference = 2 * Math.PI * 70
  const dashOffset = circumference - (clampedScore / 100) * circumference * 0.75

  return (
    <div className="flex flex-col items-center justify-center py-4">
      <div className="relative" style={{ width: 180, height: 140 }}>
        <svg width="180" height="150" viewBox="0 0 180 150">
          {/* Background arc */}
          <path
            d="M 20 130 A 70 70 0 1 1 160 130"
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth="12"
            strokeLinecap="round"
          />
          {/* Score arc */}
          <path
            d="M 20 130 A 70 70 0 1 1 160 130"
            fill="none"
            stroke={color}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={`${(clampedScore / 100) * 314 * 0.75} 999`}
            style={{ filter: `drop-shadow(0 0 8px ${color}60)`, transition: 'all 1s ease' }}
          />
          {/* Score text */}
          <text x="90" y="115" textAnchor="middle" fill="white" fontSize="30" fontWeight="700"
            fontFamily="Syne, sans-serif">
            {clampedScore}
          </text>
          <text x="90" y="132" textAnchor="middle" fill="#64748b" fontSize="11">
            Health Score
          </text>
        </svg>
      </div>
      <span className="mt-1 px-4 py-1.5 rounded-full text-sm font-semibold"
        style={{ background: `${labelColor}20`, color: labelColor, border: `1px solid ${labelColor}30` }}>
        {label}
      </span>
    </div>
  )
}

// ── Trend Line Chart (for sequential values) ──────────────────────────────────

export function TrendLineChart({ data }) {
  if (!data?.length) return <EmptyState label="No trend data available" />

  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={COLORS.grid} />
        <XAxis dataKey="name" tick={{ fill: COLORS.axis, fontSize: 10 }} angle={-30} textAnchor="end" height={50} />
        <YAxis tick={{ fill: COLORS.axis, fontSize: 11 }} />
        <Tooltip content={<CustomTooltip />} />
        <Line
          type="monotone"
          dataKey="value"
          stroke={COLORS.accent}
          strokeWidth={2.5}
          dot={(props) => {
            const { cx, cy, payload } = props
            return (
              <circle key={cx} cx={cx} cy={cy} r={5}
                fill={payload.isAbnormal ? COLORS.abnormal : COLORS.accent}
                stroke="rgba(10,15,30,0.8)"
                strokeWidth={2}
              />
            )
          }}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}

// ── Empty State ───────────────────────────────────────────────────────────────

function EmptyState({ label }) {
  return (
    <div className="flex items-center justify-center h-40 text-sm" style={{ color: '#475569' }}>
      {label}
    </div>
  )
}
