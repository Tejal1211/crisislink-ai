import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/common/Navbar'
import { getAllEmergencies, assignResponder, resolveEmergency, getResponders, generateAdminSummary } from '../services/api'
import toast from 'react-hot-toast'

const TABS = ['Dashboard', 'Live Alerts', 'Responders', 'AI Summary']

const StatusBadge = ({ status }) => {
  const map = { active: 'badge-active', responding: 'badge-responding', resolved: 'badge-resolved' }
  return <span className={`${map[status] || 'badge-active'} capitalize`}>{status}</span>
}

const SeverityBadge = ({ severity }) => {
  const map = {
    critical: 'severity-critical',
    high: 'severity-high',
    medium: 'severity-medium',
    low: 'severity-low',
  }
  return <span className={`text-xs px-2 py-0.5 rounded-full font-semibold border ${map[severity] || map.medium} capitalize`}>{severity}</span>
}

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('Dashboard')
  const [emergencies, setEmergencies] = useState([])
  const [filtered, setFiltered] = useState([])
  const [responders, setResponders] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterType, setFilterType] = useState('all')
  const [assignModal, setAssignModal] = useState(null)
  const [resolveModal, setResolveModal] = useState(null)
  const [actionLoading, setActionLoading] = useState(false)
  const [aiSummary, setAiSummary] = useState(null)
  const [summaryLoading, setSummaryLoading] = useState(false)

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const [emRes, respRes] = await Promise.all([getAllEmergencies(), getResponders()])
      setEmergencies(emRes.data.emergencies || [])
      setFiltered(emRes.data.emergencies || [])
      setResponders(respRes.data.responders || [])
    } catch (err) {
      toast.error('Failed to load data: ' + err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  // Auto-refresh every 30s
  useEffect(() => {
    const interval = setInterval(fetchData, 30000)
    return () => clearInterval(interval)
  }, [fetchData])

  // Filter logic
  useEffect(() => {
    let data = [...emergencies]
    if (search) data = data.filter(e =>
      e.userName?.toLowerCase().includes(search.toLowerCase()) ||
      e.type?.toLowerCase().includes(search.toLowerCase()) ||
      e.id?.toLowerCase().includes(search.toLowerCase())
    )
    if (filterStatus !== 'all') data = data.filter(e => e.status === filterStatus)
    if (filterType !== 'all') data = data.filter(e => e.type === filterType)
    setFiltered(data)
  }, [search, filterStatus, filterType, emergencies])

  const handleAssign = async (responderId, responderName) => {
    setActionLoading(true)
    try {
      await assignResponder(assignModal.id, { responderId, responderName })
      toast.success(`Assigned ${responderName} successfully`)
      setAssignModal(null)
      fetchData()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setActionLoading(false)
    }
  }

  const handleResolve = async () => {
    setActionLoading(true)
    try {
      await resolveEmergency(resolveModal.id, { resolution: 'Resolved by admin' })
      toast.success('Emergency resolved')
      setResolveModal(null)
      fetchData()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setActionLoading(false)
    }
  }

  const handleAISummary = async () => {
    setSummaryLoading(true)
    try {
      const res = await generateAdminSummary({ emergencies: emergencies.slice(0, 10) })
      setAiSummary(res.data.summary)
    } catch (err) {
      toast.error('AI summary failed: ' + err.message)
    } finally {
      setSummaryLoading(false)
    }
  }

  const stats = {
    total: emergencies.length,
    active: emergencies.filter(e => e.status === 'active').length,
    responding: emergencies.filter(e => e.status === 'responding').length,
    resolved: emergencies.filter(e => e.status === 'resolved').length,
    critical: emergencies.filter(e => e.severity === 'critical').length,
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">Admin Dashboard</h1>
            <p className="text-slate-500 text-sm">Real-time emergency management</p>
          </div>
          <div className="flex gap-3">
            <Link to="/monitoring" className="btn-outline text-sm">🗺️ Live Map</Link>
            <Link to="/analytics" className="btn-primary text-sm">📊 Analytics</Link>
            <button onClick={fetchData} className="btn-ghost text-sm">🔄 Refresh</button>
          </div>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
          {[
            { label: 'Total', value: stats.total, color: 'bg-slate-100 text-slate-800', icon: '📋' },
            { label: 'Active', value: stats.active, color: 'bg-crisis-50 text-crisis-700', icon: '🔴' },
            { label: 'Responding', value: stats.responding, color: 'bg-amber-50 text-amber-700', icon: '🟡' },
            { label: 'Resolved', value: stats.resolved, color: 'bg-green-50 text-green-700', icon: '🟢' },
            { label: 'Critical', value: stats.critical, color: 'bg-red-100 text-red-800', icon: '⚠️' },
          ].map((s) => (
            <div key={s.label} className={`card ${s.color} border-0`}>
              <div className="text-2xl mb-1">{s.icon}</div>
              <div className="font-display text-3xl font-bold">{loading ? '—' : s.value}</div>
              <div className="text-sm font-medium mt-0.5 opacity-80">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-white border border-slate-200 rounded-2xl p-1.5 mb-6 overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 min-w-max px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                activeTab === tab ? 'bg-brand-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Dashboard overview tab */}
        {activeTab === 'Dashboard' && (
          <div className="animate-fade-in space-y-5">
            <div className="card">
              <h3 className="font-display font-bold text-slate-900 mb-4">🔴 Active Emergencies ({stats.active + stats.responding})</h3>
              {loading ? (
                <div className="flex justify-center py-8"><div className="w-8 h-8 border-[3px] border-slate-200 border-t-crisis-600 rounded-full animate-spin" /></div>
              ) : (
                <div className="space-y-3">
                  {emergencies.filter(e => e.status !== 'resolved').slice(0, 5).map(e => (
                    <div key={e.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-crisis-50 border border-crisis-200 rounded-lg flex items-center justify-center text-lg">
                          {e.type === 'Fire' ? '🔥' : e.type === 'Medical' ? '🏥' : '🚨'}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900 text-sm">{e.type} — {e.userName}</p>
                          <p className="text-xs text-slate-500">{new Date(e.timestamp).toLocaleString()}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <SeverityBadge severity={e.severity} />
                        <StatusBadge status={e.status} />
                        <button onClick={() => setAssignModal(e)} className="btn-primary text-xs px-3 py-1.5">Assign</button>
                        <button onClick={() => setResolveModal(e)} className="btn-danger text-xs px-3 py-1.5">Resolve</button>
                      </div>
                    </div>
                  ))}
                  {emergencies.filter(e => e.status !== 'resolved').length === 0 && (
                    <p className="text-center text-slate-400 py-6">No active emergencies 🎉</p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Live Alerts tab */}
        {activeTab === 'Live Alerts' && (
          <div className="animate-fade-in">
            {/* Filters */}
            <div className="card mb-4">
              <div className="flex flex-wrap gap-3">
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by user, type, ID..." className="input-field flex-1 min-w-48" />
                <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="input-field w-36">
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="responding">Responding</option>
                  <option value="resolved">Resolved</option>
                </select>
                <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="input-field w-36">
                  <option value="all">All Types</option>
                  {['Fire', 'Medical', 'Theft', 'Harassment', 'Security Threat', 'Disaster', 'Other'].map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
            </div>

            <div className="card overflow-hidden p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      {['ID', 'User', 'Type', 'Severity', 'Status', 'Responder', 'Time', 'Actions'].map(h => (
                        <th key={h} className="text-left px-4 py-3 font-semibold text-slate-600 text-xs uppercase tracking-wider whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {loading ? (
                      <tr><td colSpan={8} className="text-center py-12 text-slate-400">Loading alerts...</td></tr>
                    ) : filtered.length === 0 ? (
                      <tr><td colSpan={8} className="text-center py-12 text-slate-400">No alerts found</td></tr>
                    ) : filtered.map((e) => (
                      <tr key={e.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-4 py-3 font-mono text-xs text-slate-500">{e.id?.slice(0, 8)}...</td>
                        <td className="px-4 py-3 font-medium text-slate-900 whitespace-nowrap">{e.userName || 'Unknown'}</td>
                        <td className="px-4 py-3 whitespace-nowrap">{e.type}</td>
                        <td className="px-4 py-3"><SeverityBadge severity={e.severity} /></td>
                        <td className="px-4 py-3"><StatusBadge status={e.status} /></td>
                        <td className="px-4 py-3 text-xs text-slate-500">{e.responderAssigned?.name || '—'}</td>
                        <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">{new Date(e.timestamp).toLocaleTimeString()}</td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2">
                            {e.status !== 'resolved' && (
                              <>
                                <button onClick={() => setAssignModal(e)} className="text-xs bg-brand-50 text-brand-700 hover:bg-brand-100 px-2 py-1 rounded-lg font-semibold transition-colors">Assign</button>
                                <button onClick={() => setResolveModal(e)} className="text-xs bg-green-50 text-green-700 hover:bg-green-100 px-2 py-1 rounded-lg font-semibold transition-colors">Resolve</button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-4 py-3 border-t border-slate-100 bg-slate-50 text-xs text-slate-500">
                Showing {filtered.length} of {emergencies.length} alerts
              </div>
            </div>
          </div>
        )}

        {/* Responders tab */}
        {activeTab === 'Responders' && (
          <div className="animate-fade-in">
            <div className="card">
              <h3 className="font-display font-bold text-slate-900 mb-4">Responder Status</h3>
              {responders.length === 0 ? (
                <div className="text-center py-12 text-slate-400">
                  <p className="text-4xl mb-3">🦺</p>
                  <p>No responders registered yet</p>
                  <p className="text-sm mt-1">Responders appear here when they log in with the Responder role</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {responders.map((r) => (
                    <div key={r.id} className="p-4 border border-slate-200 rounded-xl hover:shadow-sm transition-shadow">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-brand-600 rounded-full flex items-center justify-center text-white font-bold">
                          {r.name?.[0] || 'R'}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900 text-sm">{r.name || 'Responder'}</p>
                          <div className="flex items-center gap-1">
                            <span className={`w-2 h-2 rounded-full ${r.availability !== false ? 'bg-green-500' : 'bg-red-500'}`} />
                            <p className="text-xs text-slate-500">{r.availability !== false ? 'Available' : 'On duty'}</p>
                          </div>
                        </div>
                      </div>
                      {r.currentEmergency && (
                        <p className="mt-2 text-xs text-amber-600 bg-amber-50 rounded-lg px-2 py-1">🚨 Handling: {r.currentEmergency.slice(0, 10)}...</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* AI Summary tab */}
        {activeTab === 'AI Summary' && (
          <div className="animate-fade-in card">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-display font-bold text-slate-900">🤖 AI Situation Summary</h3>
              <button onClick={handleAISummary} disabled={summaryLoading || emergencies.length === 0} className="btn-primary text-sm flex items-center gap-2">
                {summaryLoading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : '🤖'}
                Generate Summary
              </button>
            </div>

            {!aiSummary && !summaryLoading && (
              <div className="text-center py-12 text-slate-400">
                <p className="text-4xl mb-3">🤖</p>
                <p className="font-medium text-slate-500">Click "Generate Summary" to get AI analysis of current emergencies</p>
              </div>
            )}

            {summaryLoading && (
              <div className="flex flex-col items-center py-12 gap-3">
                <div className="w-10 h-10 border-[3px] border-slate-200 border-t-brand-600 rounded-full animate-spin" />
                <p className="text-slate-500 text-sm">Gemini AI analyzing situation...</p>
              </div>
            )}

            {aiSummary && (
              <div className="space-y-5 animate-slide-up">
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl">
                  <h4 className="font-semibold text-blue-900 mb-2">Situation Overview</h4>
                  <p className="text-blue-800 text-sm leading-relaxed">{aiSummary.overview}</p>
                </div>

                {aiSummary.criticalAlerts?.length > 0 && (
                  <div className="p-4 bg-crisis-50 border border-crisis-200 rounded-xl">
                    <h4 className="font-semibold text-crisis-800 mb-2">⚠️ Critical Alerts</h4>
                    <ul className="space-y-1">
                      {aiSummary.criticalAlerts.map((a, i) => (
                        <li key={i} className="text-crisis-700 text-sm flex items-start gap-2"><span>▸</span>{a}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {aiSummary.recommendations?.length > 0 && (
                  <div className="p-4 bg-green-50 border border-green-200 rounded-xl">
                    <h4 className="font-semibold text-green-900 mb-2">✅ Recommendations</h4>
                    <ul className="space-y-1">
                      {aiSummary.recommendations.map((r, i) => (
                        <li key={i} className="text-green-700 text-sm flex items-start gap-2"><span>▸</span>{r}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {aiSummary.patterns && (
                  <div className="p-4 bg-purple-50 border border-purple-200 rounded-xl">
                    <h4 className="font-semibold text-purple-900 mb-2">📊 Patterns Detected</h4>
                    <p className="text-purple-800 text-sm">{aiSummary.patterns}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Assign Modal */}
      {assignModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 animate-slide-up">
            <h3 className="font-display font-bold text-slate-900 mb-1">Assign Responder</h3>
            <p className="text-slate-500 text-sm mb-5">Emergency: <span className="font-semibold text-slate-800">{assignModal.type}</span> by {assignModal.userName}</p>

            {responders.filter(r => r.availability !== false).length === 0 ? (
              <p className="text-slate-500 text-sm text-center py-4">No available responders at this time</p>
            ) : (
              <div className="space-y-2 mb-5 max-h-64 overflow-y-auto">
                {responders.filter(r => r.availability !== false).map((r) => (
                  <button key={r.id} onClick={() => handleAssign(r.id, r.name)} disabled={actionLoading}
                    className="w-full flex items-center gap-3 p-3 border border-slate-200 rounded-xl hover:border-brand-300 hover:bg-brand-50 transition-all text-left disabled:opacity-50">
                    <div className="w-9 h-9 bg-brand-600 rounded-full flex items-center justify-center text-white font-bold text-sm">{r.name?.[0] || 'R'}</div>
                    <div>
                      <p className="font-semibold text-slate-900 text-sm">{r.name}</p>
                      <p className="text-xs text-green-600">● Available</p>
                    </div>
                    {actionLoading && <div className="ml-auto w-4 h-4 border-2 border-brand-300 border-t-brand-600 rounded-full animate-spin" />}
                  </button>
                ))}
              </div>
            )}

            <button onClick={() => setAssignModal(null)} className="w-full btn-ghost border border-slate-200">Cancel</button>
          </div>
        </div>
      )}

      {/* Resolve Modal */}
      {resolveModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 animate-slide-up text-center">
            <div className="text-4xl mb-3">✅</div>
            <h3 className="font-display font-bold text-slate-900 mb-2">Resolve Emergency?</h3>
            <p className="text-slate-500 text-sm mb-6">This will mark the <strong>{resolveModal.type}</strong> emergency as resolved and free the assigned responder.</p>
            <div className="flex gap-3">
              <button onClick={() => setResolveModal(null)} className="flex-1 btn-ghost border border-slate-200">Cancel</button>
              <button onClick={handleResolve} disabled={actionLoading} className="flex-1 btn-primary flex items-center justify-center gap-2">
                {actionLoading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Confirm Resolve'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
