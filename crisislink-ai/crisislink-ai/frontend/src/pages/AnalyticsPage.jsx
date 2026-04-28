import { useEffect, useState } from 'react'
import Navbar from '../components/common/Navbar'
import { getAnalytics } from '../services/api'
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend,
  LineChart, Line, AreaChart, Area,
} from 'recharts'
import toast from 'react-hot-toast'

const COLORS = ['#3b82f6', '#ef4444', '#22c55e', '#f59e0b', '#8b5cf6', '#06b6d4', '#ec4899']
const SEVERITY_COLORS = { low: '#22c55e', medium: '#f59e0b', high: '#ef4444', critical: '#dc2626' }

const StatCard = ({ title, value, subtitle, icon, color }) => (
  <div className={`card border-l-4 ${color}`}>
    <div className="flex items-start justify-between">
      <div>
        <p className="text-slate-500 text-sm font-medium mb-1">{title}</p>
        <p className="font-display text-3xl font-bold text-slate-900">{value}</p>
        {subtitle && <p className="text-slate-400 text-xs mt-1">{subtitle}</p>}
      </div>
      <span className="text-3xl">{icon}</span>
    </div>
  </div>
)

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-lg text-sm">
        <p className="font-semibold text-slate-800 mb-1">{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color }} className="font-medium">{p.name}: {p.value}</p>
        ))}
      </div>
    )
  }
  return null
}

export default function AnalyticsPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await getAnalytics()
        setData(res.data.analytics)
      } catch (err) {
        toast.error('Failed to load analytics: ' + err.message)
      } finally {
        setLoading(false)
      }
    }
    fetch()
  }, [])

  if (loading) return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="flex items-center justify-center min-h-[80vh]">
        <div className="text-center">
          <div className="w-12 h-12 border-[3px] border-slate-200 border-t-brand-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-500 font-medium">Loading analytics...</p>
        </div>
      </div>
    </div>
  )

  if (!data) return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="flex items-center justify-center min-h-[80vh]">
        <div className="text-center">
          <p className="text-4xl mb-3">📊</p>
          <p className="text-slate-500">No analytics data available yet</p>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="font-display text-2xl font-bold text-slate-900">Analytics & Insights</h1>
          <p className="text-slate-500 text-sm mt-1">Real-time emergency data analysis</p>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard title="Total Emergencies" value={data.total} icon="📋" color="border-brand-500" subtitle="All time" />
          <StatCard title="Active Alerts" value={data.activeAlerts} icon="🔴" color="border-crisis-500" subtitle="Needs attention" />
          <StatCard title="Resolved Today" value={data.resolvedToday} icon="✅" color="border-green-500" subtitle="24h period" />
          <StatCard title="Avg Response Time" value={`${data.avgResponseTime || 0}m`} icon="⏱️" color="border-amber-500" subtitle="Minutes to resolve" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Incident Type Pie Chart */}
          <div className="card">
            <h3 className="font-display font-bold text-slate-900 mb-5">Incident Type Breakdown</h3>
            {data.typeBreakdown?.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie data={data.typeBreakdown} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                    {data.typeBreakdown.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(v) => [v, 'Incidents']} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-60 text-slate-400 text-sm">No data yet</div>
            )}
          </div>

          {/* Severity Stats */}
          <div className="card">
            <h3 className="font-display font-bold text-slate-900 mb-5">Severity Distribution</h3>
            {data.severityBreakdown?.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={data.severityBreakdown} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fontFamily: 'DM Sans' }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]} fill="#3b82f6">
                    {data.severityBreakdown.map((entry, i) => (
                      <Cell key={i} fill={SEVERITY_COLORS[entry.name] || '#3b82f6'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-60 text-slate-400 text-sm">No data yet</div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Monthly Trend */}
          <div className="card">
            <h3 className="font-display font-bold text-slate-900 mb-5">Monthly Emergency Trend</h3>
            {data.monthlyTrend?.length > 0 ? (
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={data.monthlyTrend} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                  <defs>
                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fontFamily: 'DM Sans' }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="count" name="Emergencies" stroke="#3b82f6" fill="url(#colorCount)" strokeWidth={2} dot={{ r: 4, fill: '#3b82f6' }} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-60 text-slate-400 text-sm">Not enough data for trend analysis</div>
            )}
          </div>

          {/* Status Breakdown */}
          <div className="card">
            <h3 className="font-display font-bold text-slate-900 mb-5">Resolution Status</h3>
            {data.statusBreakdown?.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={data.statusBreakdown} layout="vertical" margin={{ top: 5, right: 10, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 12 }} />
                    <YAxis type="category" dataKey="name" tick={{ fontSize: 12, fontFamily: 'DM Sans' }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="value" radius={[0, 6, 6, 0]} fill="#22c55e">
                      {data.statusBreakdown.map((entry) => (
                        <Cell key={entry.name} fill={entry.name === 'active' ? '#ef4444' : entry.name === 'responding' ? '#f59e0b' : '#22c55e'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
                <div className="grid grid-cols-3 gap-2 mt-4">
                  {data.statusBreakdown.map((s) => (
                    <div key={s.name} className="text-center p-2 bg-slate-50 rounded-xl">
                      <p className="font-display text-xl font-bold text-slate-900">{s.value}</p>
                      <p className="text-xs text-slate-500 capitalize">{s.name}</p>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex items-center justify-center h-60 text-slate-400 text-sm">No data yet</div>
            )}
          </div>
        </div>

        {/* Hotspots */}
        {data.locationHotspots?.length > 0 && (
          <div className="card">
            <h3 className="font-display font-bold text-slate-900 mb-4">High Risk Zones</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {data.locationHotspots.slice(0, 10).map((loc, i) => (
                <div key={i} className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-center">
                  <p className="text-xs font-mono text-slate-600">{loc.lat?.toFixed(3)}, {loc.lng?.toFixed(3)}</p>
                  <p className="text-xs font-semibold text-slate-800 mt-1">{loc.type}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-semibold border mt-1 inline-block ${
                    loc.severity === 'critical' ? 'severity-critical' : loc.severity === 'high' ? 'severity-high' : 'severity-medium'
                  }`}>{loc.severity}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
