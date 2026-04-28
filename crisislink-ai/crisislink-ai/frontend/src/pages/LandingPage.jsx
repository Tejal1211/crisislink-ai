import { Link } from 'react-router-dom'
import Navbar from '../components/common/Navbar'

const features = [
  { icon: '🚨', title: 'Instant SOS Alerts', desc: 'One-tap emergency alerts with GPS location sent to responders in seconds.' },
  { icon: '🤖', title: 'AI Severity Detection', desc: 'Gemini AI analyzes reports and auto-classifies severity level in real-time.' },
  { icon: '🗺️', title: 'Live Map Tracking', desc: 'Google Maps integration shows responders, victims, and safe routes live.' },
  { icon: '📊', title: 'Analytics Dashboard', desc: 'Real-time charts for incident trends, response times, and hotspot zones.' },
  { icon: '🛡️', title: 'Fake Alert Detection', desc: 'AI identifies suspicious or duplicate alerts to prevent resource waste.' },
  { icon: '🌐', title: 'Multi-language Support', desc: 'Gemini-powered translation for emergency reports in any language.' },
]

const steps = [
  { step: '01', title: 'Report Emergency', desc: 'User submits SOS with type, description, photo, and GPS location.' },
  { step: '02', title: 'AI Analysis', desc: 'Gemini AI instantly analyzes severity and suggests response actions.' },
  { step: '03', title: 'Responder Dispatched', desc: 'Admin assigns nearest available responder via the live dashboard.' },
  { step: '04', title: 'Real-Time Tracking', desc: 'Both user and admin track responder progress on live Google Map.' },
]

const testimonials = [
  { name: 'Riya Sharma', role: 'Campus Safety Officer', quote: 'CrisisLink AI cut our average response time by 60%. The AI analysis is incredibly accurate.' },
  { name: 'Arjun Mehta', role: 'Emergency Coordinator', quote: 'The admin dashboard gives us complete situational awareness. Game-changing platform.' },
  { name: 'Priya Nair', role: 'Medical Responder', quote: 'Getting AI-analyzed alerts with severity scores helps us prioritize better than ever before.' },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-72 h-72 bg-blue-500 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-red-500 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-36 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-2 text-sm font-medium mb-8 backdrop-blur-sm">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            Hackathon 2025 — Rapid Crisis Response
          </div>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-7xl font-bold leading-tight mb-6">
            Smart Emergency Response<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-red-400">Powered by AI</span>
          </h1>
          <p className="text-lg sm:text-xl text-slate-300 max-w-2xl mx-auto mb-10 leading-relaxed">
            CrisisLink AI connects victims, responders, and admins in real-time. AI-analyzed alerts, live map tracking, and instant dispatch — all in one platform.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="bg-crisis-600 hover:bg-crisis-700 text-white font-bold px-8 py-4 rounded-2xl text-lg transition-all duration-200 shadow-lg hover:shadow-crisis-600/30 hover:scale-105">
              Get Started Free →
            </Link>
            <Link to="/login" className="bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold px-8 py-4 rounded-2xl text-lg transition-all duration-200 backdrop-blur-sm">
              Live Demo
            </Link>
          </div>
          {/* Stats */}
          <div className="grid grid-cols-3 gap-8 max-w-lg mx-auto mt-16 pt-12 border-t border-white/10">
            {[['< 30s', 'Alert Time'], ['99.9%', 'Uptime'], ['AI', 'Powered']].map(([val, label]) => (
              <div key={label}>
                <div className="font-display text-3xl font-bold text-white">{val}</div>
                <div className="text-slate-400 text-sm mt-1">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl font-bold text-slate-900 mb-4">Everything You Need in a Crisis</h2>
            <p className="text-slate-500 text-lg max-w-xl mx-auto">Built for speed, accuracy, and life-saving outcomes.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f) => (
              <div key={f.title} className="card hover:shadow-md transition-all duration-200 hover:-translate-y-1 group">
                <div className="text-4xl mb-4">{f.icon}</div>
                <h3 className="font-display text-lg font-bold text-slate-900 mb-2 group-hover:text-brand-600 transition-colors">{f.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl font-bold text-slate-900 mb-4">How It Works</h2>
            <p className="text-slate-500 text-lg">Four steps from crisis to resolution.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((s, i) => (
              <div key={s.step} className="relative text-center">
                {i < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-8 left-1/2 w-full h-0.5 bg-gradient-to-r from-brand-200 to-slate-100" />
                )}
                <div className="relative inline-flex items-center justify-center w-16 h-16 bg-brand-600 text-white font-display font-bold text-xl rounded-2xl mb-5 shadow-lg shadow-brand-600/20">
                  {s.step}
                </div>
                <h3 className="font-display font-bold text-slate-900 mb-2">{s.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Google Integrations */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-slate-400 text-sm font-semibold uppercase tracking-wider mb-8">Powered by Google Technologies</p>
          <div className="flex flex-wrap justify-center gap-6">
            {['Firebase Auth', 'Firestore', 'Firebase Storage', 'Google Maps API', 'Gemini AI', 'Cloud Functions'].map((tech) => (
              <div key={tech} className="bg-white border border-slate-200 rounded-xl px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm">
                {tech}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl font-bold text-slate-900 mb-4">Trusted by Responders</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div key={t.name} className="card hover:shadow-md transition-shadow">
                <div className="flex mb-4">
                  {[...Array(5)].map((_, i) => <span key={i} className="text-amber-400 text-lg">★</span>)}
                </div>
                <p className="text-slate-600 text-sm leading-relaxed mb-5 italic">"{t.quote}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-brand-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                    {t.name[0]}
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900 text-sm">{t.name}</p>
                    <p className="text-slate-400 text-xs">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-brand-600 to-blue-700 text-white text-center">
        <div className="max-w-3xl mx-auto px-4">
          <h2 className="font-display text-4xl font-bold mb-4">Ready to Save Lives?</h2>
          <p className="text-blue-100 text-lg mb-8">Join CrisisLink AI and transform your emergency response today.</p>
          <Link to="/register" className="bg-white text-brand-700 font-bold px-10 py-4 rounded-2xl text-lg hover:bg-blue-50 transition-colors shadow-lg inline-block">
            Start for Free →
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="bg-slate-900 text-slate-400 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-7 h-7 bg-crisis-600 rounded-lg flex items-center justify-center text-white text-xs">🚨</div>
            <span className="font-display font-bold text-white text-lg">CrisisLink AI</span>
          </div>
          <p className="text-sm mb-2">Built for Hackathon 2025 — Rapid Crisis Response Theme</p>
          <p className="text-xs text-slate-600">© 2025 CrisisLink AI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
