import { useState, useEffect, useRef } from 'react'
import Navbar from '../components/common/Navbar'
import { useAuth } from '../context/AuthContext'
import { createEmergency, getMyEmergencies, analyzeEmergency } from '../services/api'
import toast from 'react-hot-toast'

const EMERGENCY_TYPES = ['Fire', 'Medical', 'Theft', 'Harassment', 'Security Threat', 'Disaster', 'Other']
const SEVERITIES = ['low', 'medium', 'high', 'critical']

const StatusBadge = ({ status }) => {
  const map = { active: 'badge-active', responding: 'badge-responding', resolved: 'badge-resolved' }
  return <span className={`${map[status] || 'badge-active'} capitalize`}>{status}</span>
}

const tabs = [
  { id: 'sos', label: '🆘 SOS', },
  { id: 'report', label: '📋 Report', },
  { id: 'history', label: '📁 History', },
  { id: 'chat', label: '💬 Support', },
]

export default function UserDashboard() {
  const { userProfile } = useAuth()
  const [activeTab, setActiveTab] = useState('sos')

  // SOS state
  const [sosType, setSosType] = useState('Medical')
  const [sosLoading, setSosLoading] = useState(false)
  const [sosSubmitted, setSosSubmitted] = useState(false)

  // Report state
  const [report, setReport] = useState({ type: 'Fire', description: '', severity: 'medium' })
  const [photo, setPhoto] = useState(null)
  const [reportLoading, setReportLoading] = useState(false)
  const [aiAnalysis, setAiAnalysis] = useState(null)
  const [aiLoading, setAiLoading] = useState(false)
  const [location, setLocation] = useState(null)

  // History state
  const [emergencies, setEmergencies] = useState([])
  const [historyLoading, setHistoryLoading] = useState(false)

  // Chat state
  const [chatMessages, setChatMessages] = useState([
    { from: 'support', text: 'Hello! I\'m the CrisisLink AI support assistant. How can I help you today?', time: new Date() }
  ])
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const chatEndRef = useRef(null)

  useEffect(() => {
    if (activeTab === 'history') fetchHistory()
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude, address: 'Current Location' }),
        () => setLocation({ lat: 19.0760, lng: 72.8777, address: 'Mumbai, India' })
      )
    }
  }, [activeTab])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages])

  const fetchHistory = async () => {
    setHistoryLoading(true)
    try {
      const res = await getMyEmergencies()
      setEmergencies(res.data.emergencies || [])
    } catch (err) {
      toast.error('Failed to load history')
    } finally {
      setHistoryLoading(false)
    }
  }

  const handleSOS = async () => {
    setSosLoading(true)
    try {
      const formData = new FormData()
      formData.append('type', sosType)
      formData.append('description', `URGENT SOS — ${sosType} emergency reported by ${userProfile?.name}`)
      formData.append('severity', 'critical')
      formData.append('location', JSON.stringify(location || { lat: 0, lng: 0, address: 'Unknown' }))
      await createEmergency(formData)
      setSosSubmitted(true)
      toast.success('🚨 SOS Alert sent! Responders notified.')
      setTimeout(() => setSosSubmitted(false), 5000)
    } catch (err) {
      toast.error(err.message || 'SOS failed')
    } finally {
      setSosLoading(false)
    }
  }

  const handleAIAnalyze = async () => {
    if (!report.description) return toast.error('Enter a description first')
    setAiLoading(true)
    try {
      const res = await analyzeEmergency({ text: report.description, type: report.type })
      setAiAnalysis(res.data.analysis)
      if (res.data.analysis.severity) {
        setReport(prev => ({ ...prev, severity: res.data.analysis.severity }))
      }
      toast.success('AI analysis complete')
    } catch {
      toast.error('AI analysis failed')
    } finally {
      setAiLoading(false)
    }
  }

  const handleReportSubmit = async (e) => {
    e.preventDefault()
    if (!report.description) return toast.error('Please describe the emergency')
    setReportLoading(true)
    try {
      const formData = new FormData()
      formData.append('type', report.type)
      formData.append('description', report.description)
      formData.append('severity', report.severity)
      formData.append('location', JSON.stringify(location || { lat: 0, lng: 0, address: 'Unknown' }))
      if (photo) formData.append('photo', photo)
      await createEmergency(formData)
      toast.success('Report submitted successfully!')
      setReport({ type: 'Fire', description: '', severity: 'medium' })
      setPhoto(null)
      setAiAnalysis(null)
    } catch (err) {
      toast.error(err.message || 'Submission failed')
    } finally {
      setReportLoading(false)
    }
  }

  const handleChatSend = async () => {
    if (!chatInput.trim()) return
    const userMsg = { from: 'user', text: chatInput, time: new Date() }
    setChatMessages(prev => [...prev, userMsg])
    const question = chatInput
    setChatInput('')
    setChatLoading(true)
    try {
      const res = await analyzeEmergency({ text: question, context: 'User asking for emergency support guidance' })
      const advice = res.data.analysis?.immediateAdvice?.join(' — ') || 'Please stay calm and contact emergency services if needed.'
      setChatMessages(prev => [...prev, { from: 'support', text: advice, time: new Date() }])
    } catch {
      setChatMessages(prev => [...prev, { from: 'support', text: 'I apologize, I\'m having trouble connecting. Please call emergency services directly.', time: new Date() }])
    } finally {
      setChatLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <div className="mb-6">
          <h1 className="font-display text-2xl font-bold text-slate-900">Your Dashboard</h1>
          <p className="text-slate-500 text-sm mt-1">Report emergencies, track requests, get AI-powered help</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-white border border-slate-200 rounded-2xl p-1.5 mb-6 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 min-w-max px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                activeTab === tab.id
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* SOS Tab */}
        {activeTab === 'sos' && (
          <div className="card animate-fade-in">
            <div className="text-center mb-8">
              <h2 className="font-display text-2xl font-bold text-slate-900 mb-2">Emergency SOS</h2>
              <p className="text-slate-500">Press and hold to send immediate emergency alert with your GPS location</p>
            </div>

            {/* Emergency type selector */}
            <div className="mb-8">
              <p className="text-sm font-semibold text-slate-700 mb-3">Select Emergency Type</p>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {EMERGENCY_TYPES.map((type) => (
                  <button
                    key={type}
                    onClick={() => setSosType(type)}
                    className={`py-2.5 px-3 rounded-xl text-sm font-semibold border-2 transition-all duration-150 ${
                      sosType === type
                        ? 'border-crisis-500 bg-crisis-50 text-crisis-700'
                        : 'border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    {type === 'Fire' ? '🔥' : type === 'Medical' ? '🏥' : type === 'Theft' ? '🔓' : type === 'Harassment' ? '⚠️' : type === 'Security Threat' ? '🛡️' : type === 'Disaster' ? '🌊' : '🚨'} {type}
                  </button>
                ))}
              </div>
            </div>

            {/* GPS status */}
            <div className={`flex items-center gap-2 text-sm mb-8 p-3 rounded-xl ${location ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'}`}>
              <span>{location ? '📍' : '⏳'}</span>
              {location ? `Location acquired: ${location.address}` : 'Acquiring GPS location...'}
            </div>

            {sosSubmitted ? (
              <div className="text-center py-8 animate-fade-in">
                <div className="text-6xl mb-4">✅</div>
                <h3 className="font-display text-xl font-bold text-safe-600 mb-2">SOS Alert Sent!</h3>
                <p className="text-slate-500">Emergency services have been notified. Help is on the way.</p>
                <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-xl">
                  <p className="text-green-700 text-sm font-medium">Stay calm • Stay safe • Help is coming</p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <button
                  onClick={handleSOS}
                  disabled={sosLoading}
                  className="sos-btn w-36 h-36 bg-crisis-600 hover:bg-crisis-700 text-white rounded-full font-display text-2xl font-bold transition-all duration-200 hover:scale-105 active:scale-95 disabled:opacity-70 shadow-2xl shadow-crisis-600/40 flex flex-col items-center justify-center gap-1"
                >
                  {sosLoading ? (
                    <div className="w-10 h-10 border-4 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <span className="text-3xl">🆘</span>
                      <span className="text-lg">SOS</span>
                    </>
                  )}
                </button>
                <p className="text-slate-400 text-sm mt-4">Tap to send {sosType} emergency alert</p>
              </div>
            )}
          </div>
        )}

        {/* Report Tab */}
        {activeTab === 'report' && (
          <div className="card animate-fade-in">
            <h2 className="font-display text-xl font-bold text-slate-900 mb-5">Report an Incident</h2>
            <form onSubmit={handleReportSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Emergency Type</label>
                  <select value={report.type} onChange={(e) => setReport({ ...report, type: e.target.value })} className="input-field">
                    {EMERGENCY_TYPES.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Severity</label>
                  <select value={report.severity} onChange={(e) => setReport({ ...report, severity: e.target.value })} className="input-field">
                    {SEVERITIES.map((s) => <option key={s} value={s} className="capitalize">{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Description</label>
                <textarea
                  value={report.description}
                  onChange={(e) => setReport({ ...report, description: e.target.value })}
                  rows={4}
                  placeholder="Describe the emergency in detail..."
                  className="input-field resize-none"
                  required
                />
              </div>

              {/* AI Analyze button */}
              <div className="flex gap-3">
                <button type="button" onClick={handleAIAnalyze} disabled={aiLoading || !report.description}
                  className="flex items-center gap-2 bg-purple-50 hover:bg-purple-100 border border-purple-200 text-purple-700 font-semibold px-4 py-2.5 rounded-xl text-sm transition-all disabled:opacity-50">
                  {aiLoading ? <div className="w-4 h-4 border-2 border-purple-300 border-t-purple-700 rounded-full animate-spin" /> : '🤖'}
                  Analyze with AI
                </button>
              </div>

              {/* AI Analysis result */}
              {aiAnalysis && (
                <div className="p-4 bg-purple-50 border border-purple-200 rounded-xl animate-slide-up">
                  <h4 className="font-semibold text-purple-900 mb-3 flex items-center gap-2">🤖 AI Analysis Result</h4>
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div className="bg-white rounded-lg p-3 border border-purple-100">
                      <p className="text-xs text-slate-500 mb-1">Detected Severity</p>
                      <p className="font-bold text-purple-700 capitalize">{aiAnalysis.severity}</p>
                    </div>
                    <div className="bg-white rounded-lg p-3 border border-purple-100">
                      <p className="text-xs text-slate-500 mb-1">Fake Alert Risk</p>
                      <p className="font-bold text-purple-700">{aiAnalysis.fakeAlertProbability}%</p>
                    </div>
                  </div>
                  {aiAnalysis.immediateAdvice?.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-purple-800 mb-2">Immediate Actions:</p>
                      <ul className="space-y-1">
                        {aiAnalysis.immediateAdvice.map((a, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-purple-700">
                            <span className="text-purple-400 mt-0.5">▸</span>{a}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Attach Photo (Optional)</label>
                <input type="file" accept="image/*" onChange={(e) => setPhoto(e.target.files[0])}
                  className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-brand-50 file:text-brand-700 file:font-semibold hover:file:bg-brand-100 cursor-pointer" />
              </div>

              <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl flex items-center gap-2 text-sm text-blue-700">
                <span>📍</span>
                {location ? `GPS: ${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}` : 'Acquiring GPS location...'}
              </div>

              <button type="submit" disabled={reportLoading} className="btn-primary w-full py-3 flex items-center justify-center gap-2">
                {reportLoading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : '📤 Submit Report'}
              </button>
            </form>
          </div>
        )}

        {/* History Tab */}
        {activeTab === 'history' && (
          <div className="card animate-fade-in">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-xl font-bold text-slate-900">My Emergency History</h2>
              <button onClick={fetchHistory} className="btn-ghost text-sm">🔄 Refresh</button>
            </div>
            {historyLoading ? (
              <div className="flex justify-center py-12"><div className="w-8 h-8 border-[3px] border-slate-200 border-t-brand-600 rounded-full animate-spin" /></div>
            ) : emergencies.length === 0 ? (
              <div className="text-center py-12 text-slate-400">
                <p className="text-4xl mb-3">📭</p>
                <p className="font-medium text-slate-500">No reports submitted yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {emergencies.map((e) => (
                  <div key={e.id} className="p-4 border border-slate-100 rounded-xl hover:bg-slate-50 transition-colors">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold text-slate-900 text-sm">{e.type}</span>
                          <span className={`text-xs px-2 py-0.5 rounded-full font-semibold border ${
                            e.severity === 'critical' ? 'severity-critical' : e.severity === 'high' ? 'severity-high' : e.severity === 'medium' ? 'severity-medium' : 'severity-low'
                          }`}>{e.severity}</span>
                        </div>
                        <p className="text-slate-500 text-xs line-clamp-2 mb-2">{e.description}</p>
                        {e.responderAssigned && (
                          <p className="text-xs text-brand-600 font-medium">🦺 Responder: {e.responderAssigned.name}</p>
                        )}
                        <p className="text-slate-400 text-xs mt-1">{new Date(e.timestamp).toLocaleString()}</p>
                      </div>
                      <StatusBadge status={e.status} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Chat Tab */}
        {activeTab === 'chat' && (
          <div className="card animate-fade-in flex flex-col h-[500px]">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-100 mb-4">
              <div className="w-10 h-10 bg-brand-600 rounded-xl flex items-center justify-center text-white text-lg">🤖</div>
              <div>
                <p className="font-semibold text-slate-900 text-sm">CrisisLink AI Support</p>
                <p className="text-xs text-green-500 flex items-center gap-1"><span className="w-1.5 h-1.5 bg-green-500 rounded-full" />AI-powered assistant</p>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto space-y-3 mb-4 pr-1">
              {chatMessages.map((msg, i) => (
                <div key={i} className={`flex ${msg.from === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-xs sm:max-w-sm px-4 py-3 rounded-2xl text-sm ${
                    msg.from === 'user'
                      ? 'bg-brand-600 text-white rounded-br-sm'
                      : 'bg-slate-100 text-slate-800 rounded-bl-sm'
                  }`}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {chatLoading && (
                <div className="flex justify-start">
                  <div className="bg-slate-100 px-4 py-3 rounded-2xl rounded-bl-sm">
                    <div className="flex gap-1">
                      {[...Array(3)].map((_, i) => <div key={i} className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />)}
                    </div>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>
            <div className="flex gap-2">
              <input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleChatSend()}
                placeholder="Ask for emergency guidance..."
                className="input-field flex-1"
                disabled={chatLoading}
              />
              <button onClick={handleChatSend} disabled={chatLoading || !chatInput.trim()} className="btn-primary px-4">Send</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
