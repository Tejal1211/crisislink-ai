import { useEffect, useRef, useState } from 'react'
import Navbar from '../components/common/Navbar'
import { getAllEmergencies, getResponders } from '../services/api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

const TEAM_TYPES = [
  { label: 'Medical Teams', icon: '🏥', color: '#22c55e' },
  { label: 'Fire Teams', icon: '🔥', color: '#ef4444' },
  { label: 'Security Guards', icon: '🛡️', color: '#3b82f6' },
  { label: 'Disaster Relief', icon: '🌊', color: '#f59e0b' },
]

export default function MonitoringPage() {
  const mapRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const markersRef = useRef([])
  const [emergencies, setEmergencies] = useState([])
  const [responders, setResponders] = useState([])
  const [loading, setLoading] = useState(true)
  const [mapLoaded, setMapLoaded] = useState(false)
  const [selectedEmergency, setSelectedEmergency] = useState(null)
  const { userProfile } = useAuth()

  const isAdmin = userProfile?.role === 'admin'

  useEffect(() => {
    const fetchData = async () => {
      try {
        const promises = [getResponders()]
        if (isAdmin) promises.unshift(getAllEmergencies())
        const results = await Promise.all(promises)
        if (isAdmin) {
          setEmergencies(results[0].data.emergencies || [])
          setResponders(results[1].data.responders || [])
        } else {
          setResponders(results[0].data.responders || [])
        }
      } catch (err) {
        toast.error('Failed to load map data')
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [isAdmin])

  useEffect(() => {
    const mapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY
    if (!mapsApiKey || mapsApiKey === 'your-google-maps-api-key') {
      setMapLoaded(false)
      return
    }

    if (window.google?.maps) {
      initMap()
      return
    }

    const script = document.createElement('script')
    script.src = `https://maps.googleapis.com/maps/api/js?key=${mapsApiKey}&libraries=geometry`
    script.async = true
    script.onload = initMap
    script.onerror = () => setMapLoaded(false)
    document.head.appendChild(script)
  }, [])

  const initMap = () => {
    if (!mapRef.current || !window.google?.maps) return
    const map = new window.google.maps.Map(mapRef.current, {
      center: { lat: 19.0760, lng: 72.8777 },
      zoom: 12,
      styles: [
        { featureType: 'poi', elementType: 'labels', stylers: [{ visibility: 'off' }] },
      ],
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: false,
    })
    mapInstanceRef.current = map
    setMapLoaded(true)
  }

  useEffect(() => {
    if (!mapLoaded || !mapInstanceRef.current) return
    const map = mapInstanceRef.current

    // Clear old markers
    markersRef.current.forEach(m => m.setMap(null))
    markersRef.current = []

    // Emergency markers
    emergencies.filter(e => e.location?.lat && e.status !== 'resolved').forEach(e => {
      const marker = new window.google.maps.Marker({
        position: { lat: e.location.lat, lng: e.location.lng },
        map,
        title: `${e.type} — ${e.userName}`,
        icon: {
          url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
            <svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
              <circle cx="16" cy="16" r="14" fill="${e.severity === 'critical' ? '#dc2626' : '#ef4444'}" stroke="white" strokeWidth="2"/>
              <text x="16" y="21" textAnchor="middle" fill="white" fontSize="14">🚨</text>
            </svg>`),
          scaledSize: new window.google.maps.Size(36, 36),
        },
      })

      marker.addListener('click', () => setSelectedEmergency(e))
      markersRef.current.push(marker)
    })

    // Responder markers
    responders.filter(r => r.liveLocation?.lat).forEach(r => {
      const marker = new window.google.maps.Marker({
        position: { lat: r.liveLocation.lat, lng: r.liveLocation.lng },
        map,
        title: r.name || 'Responder',
        icon: {
          url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
            <svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
              <circle cx="16" cy="16" r="14" fill="#2563eb" stroke="white" strokeWidth="2"/>
              <text x="16" y="21" textAnchor="middle" fill="white" fontSize="14">🦺</text>
            </svg>`),
          scaledSize: new window.google.maps.Size(36, 36),
        },
      })
      markersRef.current.push(marker)
    })
  }, [mapLoaded, emergencies, responders])

  const activeAlerts = emergencies.filter(e => e.status !== 'resolved')

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">Live Monitoring</h1>
            <p className="text-slate-500 text-sm">Real-time emergency map & resource tracking</p>
          </div>
          <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-sm font-medium text-slate-700">Live</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Map */}
          <div className="lg:col-span-3">
            <div className="card p-0 overflow-hidden h-[500px] relative">
              {import.meta.env.VITE_GOOGLE_MAPS_API_KEY && import.meta.env.VITE_GOOGLE_MAPS_API_KEY !== 'your-google-maps-api-key' ? (
                <div ref={mapRef} className="w-full h-full" />
              ) : (
                // Fallback map visualization when no API key
                <div className="w-full h-full bg-gradient-to-br from-blue-50 to-slate-100 flex flex-col items-center justify-center gap-4">
                  <div className="text-5xl">🗺️</div>
                  <div className="text-center">
                    <p className="font-display font-bold text-slate-700 text-lg">Google Maps Integration</p>
                    <p className="text-slate-500 text-sm mt-1 max-w-xs">Add your <code className="bg-slate-200 px-1 rounded text-xs">VITE_GOOGLE_MAPS_API_KEY</code> to enable live map tracking</p>
                  </div>
                  {/* Simulated map with markers */}
                  <div className="relative w-72 h-48 bg-blue-100 border-2 border-blue-200 rounded-xl overflow-hidden">
                    <div className="absolute inset-0 opacity-30">
                      {[...Array(8)].map((_, i) => (
                        <div key={i} className="absolute border border-blue-300" style={{ left: `${i * 12.5}%`, top: 0, bottom: 0, width: 1 }} />
                      ))}
                      {[...Array(6)].map((_, i) => (
                        <div key={i} className="absolute border border-blue-300" style={{ top: `${i * 16.6}%`, left: 0, right: 0, height: 1 }} />
                      ))}
                    </div>
                    {activeAlerts.slice(0, 3).map((e, i) => (
                      <div key={e.id} className="absolute w-7 h-7 bg-crisis-600 border-2 border-white rounded-full flex items-center justify-center text-sm shadow-lg cursor-pointer hover:scale-110 transition-transform"
                        style={{ left: `${20 + i * 25}%`, top: `${25 + i * 20}%` }}
                        onClick={() => setSelectedEmergency(e)}
                        title={`${e.type} — ${e.userName}`}
                      >🚨</div>
                    ))}
                    {responders.slice(0, 2).map((r, i) => (
                      <div key={r.id} className="absolute w-7 h-7 bg-brand-600 border-2 border-white rounded-full flex items-center justify-center text-sm shadow-lg"
                        style={{ left: `${55 + i * 20}%`, top: `${40 + i * 15}%` }}>🦺</div>
                    ))}
                  </div>
                  <p className="text-xs text-slate-400">Simulated view — Connect Google Maps API for live tracking</p>
                </div>
              )}

              {/* Legend */}
              <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm border border-slate-200 rounded-xl px-3 py-2 shadow-sm">
                <p className="text-xs font-semibold text-slate-700 mb-1.5">Map Legend</p>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-slate-600"><span>🚨</span> Active Emergency</div>
                  <div className="flex items-center gap-2 text-xs text-slate-600"><span>🦺</span> Responder</div>
                  <div className="flex items-center gap-2 text-xs text-slate-600"><span>🟢</span> Safe Zone</div>
                </div>
              </div>
            </div>

            {/* Selected emergency detail */}
            {selectedEmergency && (
              <div className="card mt-4 animate-slide-up border-l-4 border-crisis-500">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-slate-900 mb-1">🚨 {selectedEmergency.type} Emergency</h3>
                    <p className="text-slate-500 text-sm">{selectedEmergency.description?.slice(0, 100)}...</p>
                    <div className="flex items-center gap-3 mt-2 text-xs text-slate-500">
                      <span>👤 {selectedEmergency.userName}</span>
                      <span>⏰ {new Date(selectedEmergency.timestamp).toLocaleTimeString()}</span>
                      <span className={`px-2 py-0.5 rounded-full font-semibold border ${selectedEmergency.severity === 'critical' ? 'severity-critical' : 'severity-high'}`}>{selectedEmergency.severity}</span>
                    </div>
                  </div>
                  <button onClick={() => setSelectedEmergency(null)} className="btn-ghost p-1 text-slate-400">✕</button>
                </div>
              </div>
            )}
          </div>

          {/* Right panel */}
          <div className="space-y-4">
            {/* Active emergencies */}
            <div className="card">
              <h3 className="font-display font-bold text-slate-900 mb-3 text-sm">Active Emergencies</h3>
              {loading ? (
                <div className="flex justify-center py-4"><div className="w-6 h-6 border-2 border-slate-200 border-t-crisis-600 rounded-full animate-spin" /></div>
              ) : activeAlerts.length === 0 ? (
                <p className="text-slate-400 text-xs text-center py-3">No active emergencies</p>
              ) : (
                <div className="space-y-2">
                  {activeAlerts.slice(0, 5).map(e => (
                    <button key={e.id} onClick={() => setSelectedEmergency(e)}
                      className="w-full text-left p-2.5 bg-slate-50 hover:bg-crisis-50 rounded-xl transition-colors border border-transparent hover:border-crisis-200">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{e.type === 'Fire' ? '🔥' : e.type === 'Medical' ? '🏥' : '🚨'}</span>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-900 truncate">{e.type}</p>
                          <p className="text-xs text-slate-500 truncate">{e.userName}</p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Teams */}
            <div className="card">
              <h3 className="font-display font-bold text-slate-900 mb-3 text-sm">Response Teams</h3>
              <div className="space-y-2">
                {TEAM_TYPES.map((team) => (
                  <div key={team.label} className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl">
                    <div className="flex items-center gap-2">
                      <span>{team.icon}</span>
                      <span className="text-xs font-medium text-slate-700">{team.label}</span>
                    </div>
                    <span className="w-2 h-2 bg-green-500 rounded-full" />
                  </div>
                ))}
              </div>
            </div>

            {/* Stats */}
            <div className="card">
              <h3 className="font-display font-bold text-slate-900 mb-3 text-sm">Response Stats</h3>
              <div className="space-y-3">
                {[
                  { label: 'Avg Response Time', value: '4.2 min', icon: '⏱️' },
                  { label: 'Active Responders', value: `${responders.filter(r => r.availability !== false).length}`, icon: '🦺' },
                  { label: 'Zones Covered', value: '12', icon: '📍' },
                ].map(s => (
                  <div key={s.label} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-sm">{s.icon}</span>
                      <span className="text-xs text-slate-600">{s.label}</span>
                    </div>
                    <span className="text-sm font-bold text-slate-900">{s.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
