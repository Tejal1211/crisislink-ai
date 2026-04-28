import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Navbar from '../components/common/Navbar'
import { getMyEmergencies } from '../services/api'

const quickCards = [
  { title: 'SOS Emergency', desc: 'Send immediate distress signal', icon: '🆘', color: 'bg-crisis-50 border-crisis-200 hover:bg-crisis-100', iconBg: 'bg-crisis-600', link: '/dashboard', tab: 'sos' },
  { title: 'Report Incident', desc: 'Submit a detailed report', icon: '📋', color: 'bg-blue-50 border-blue-200 hover:bg-blue-100', iconBg: 'bg-brand-600', link: '/dashboard', tab: 'report' },
  { title: 'Nearby Help', desc: 'View responders near you', icon: '📍', color: 'bg-green-50 border-green-200 hover:bg-green-100', iconBg: 'bg-safe-600', link: '/monitoring', tab: '' },
  { title: 'My Requests', desc: 'Track your submissions', icon: '📁', color: 'bg-purple-50 border-purple-200 hover:bg-purple-100', iconBg: 'bg-purple-600', link: '/dashboard', tab: 'history' },
]

const StatusBadge = ({ status }) => {
  const map = {
    active: 'badge-active',
    responding: 'badge-responding',
    resolved: 'badge-resolved',
  }
  return <span className={map[status] || 'badge-active'}>{status}</span>
}

export default function HomePage() {
  const { userProfile } = useAuth()
  const [emergencies, setEmergencies] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await getMyEmergencies()
        setEmergencies(res.data.emergencies || [])
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const activeCount = emergencies.filter((e) => e.status === 'active' || e.status === 'responding').length
  const resolvedCount = emergencies.filter((e) => e.status === 'resolved').length

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome banner */}
        <div className="bg-gradient-to-r from-brand-600 to-blue-700 rounded-2xl p-6 sm:p-8 text-white mb-8 shadow-lg">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-blue-200 text-sm font-medium mb-1">Welcome back,</p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold">{userProfile?.name || 'User'} 👋</h1>
              <p className="text-blue-200 text-sm mt-1 capitalize">Role: {userProfile?.role}</p>
            </div>
            <div className="flex gap-4">
              <div className="bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-center">
                <div className="font-display text-2xl font-bold">{activeCount}</div>
                <div className="text-blue-200 text-xs">Active</div>
              </div>
              <div className="bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-center">
                <div className="font-display text-2xl font-bold">{resolvedCount}</div>
                <div className="text-blue-200 text-xs">Resolved</div>
              </div>
              <div className="bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-center">
                <div className="font-display text-2xl font-bold">{emergencies.length}</div>
                <div className="text-blue-200 text-xs">Total</div>
              </div>
            </div>
          </div>

          {/* Safety Status */}
          <div className="mt-5 flex items-center gap-2 bg-white/10 rounded-xl px-4 py-2.5 border border-white/20 w-fit">
            <span className="w-2.5 h-2.5 bg-green-400 rounded-full animate-pulse" />
            <span className="text-sm font-medium">System Operational — All services running normally</span>
          </div>
        </div>

        {/* Quick action cards */}
        <h2 className="font-display text-xl font-bold text-slate-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {quickCards.map((card) => (
            <Link
              key={card.title}
              to={card.link}
              className={`card border-2 ${card.color} transition-all duration-200 hover:-translate-y-1 hover:shadow-md cursor-pointer`}
            >
              <div className={`w-12 h-12 ${card.iconBg} rounded-xl flex items-center justify-center text-2xl mb-3 shadow-sm`}>
                {card.icon}
              </div>
              <h3 className="font-semibold text-slate-900 text-sm mb-1">{card.title}</h3>
              <p className="text-slate-500 text-xs leading-relaxed">{card.desc}</p>
            </Link>
          ))}
        </div>

        {/* Admin shortcut */}
        {userProfile?.role === 'admin' && (
          <div className="mb-8 p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🛡️</span>
              <div>
                <p className="font-semibold text-amber-900">Admin Access</p>
                <p className="text-amber-700 text-sm">Manage live alerts, assign responders, view analytics.</p>
              </div>
            </div>
            <Link to="/admin" className="btn-primary text-sm">Open Admin →</Link>
          </div>
        )}

        {/* Recent activity */}
        <div className="card">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display text-lg font-bold text-slate-900">Recent Activity</h2>
            <Link to="/dashboard" className="text-brand-600 text-sm font-semibold hover:underline">View All</Link>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-3 border-slate-200 border-t-brand-600 rounded-full animate-spin border-[3px]" />
            </div>
          ) : emergencies.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-4xl mb-3">📭</div>
              <p className="text-slate-500 font-medium">No emergency reports yet</p>
              <p className="text-slate-400 text-sm mt-1">Your submissions will appear here</p>
              <Link to="/dashboard" className="btn-primary mt-4 inline-block text-sm">Report Incident</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {emergencies.slice(0, 5).map((e) => (
                <div key={e.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-white rounded-lg border border-slate-200 flex items-center justify-center text-lg shadow-sm">
                      {e.type === 'Fire' ? '🔥' : e.type === 'Medical' ? '🏥' : e.type === 'Theft' ? '🔓' : '🚨'}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900 text-sm">{e.type}</p>
                      <p className="text-slate-500 text-xs">{new Date(e.timestamp).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-xs px-2 py-1 rounded-full font-semibold border ${
                      e.severity === 'critical' ? 'severity-critical' :
                      e.severity === 'high' ? 'severity-high' :
                      e.severity === 'medium' ? 'severity-medium' : 'severity-low'
                    }`}>{e.severity}</span>
                    <StatusBadge status={e.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
