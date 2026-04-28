import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const AlertIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
  </svg>
)

export default function Navbar({ minimal = false }) {
  const { user, userProfile, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [dropOpen, setDropOpen] = useState(false)

  const isActive = (path) => location.pathname === path

  return (
    <nav className="bg-white border-b border-slate-100 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-crisis-600 rounded-lg flex items-center justify-center">
              <AlertIcon />
            </div>
            <span className="font-display font-bold text-xl text-slate-900">CrisisLink <span className="text-crisis-600">AI</span></span>
          </Link>

          {/* Desktop nav */}
          {!minimal && (
            <div className="hidden md:flex items-center gap-1">
              {!user ? (
                <>
                  <Link to="/" className={`btn-ghost text-sm ${isActive('/') ? 'text-brand-600' : ''}`}>Home</Link>
                  <a href="/#features" className="btn-ghost text-sm">Features</a>
                  <a href="/#contact" className="btn-ghost text-sm">Contact</a>
                </>
              ) : (
                <>
                  <Link to="/home" className={`btn-ghost text-sm ${isActive('/home') ? 'text-brand-600' : ''}`}>Home</Link>
                  <Link to="/dashboard" className={`btn-ghost text-sm ${isActive('/dashboard') ? 'text-brand-600' : ''}`}>Dashboard</Link>
                  <Link to="/monitoring" className={`btn-ghost text-sm ${isActive('/monitoring') ? 'text-brand-600' : ''}`}>Monitoring</Link>
                  {userProfile?.role === 'admin' && (
                    <Link to="/admin" className={`btn-ghost text-sm ${isActive('/admin') ? 'text-brand-600' : ''}`}>Admin</Link>
                  )}
                </>
              )}
            </div>
          )}

          {/* Right side */}
          <div className="flex items-center gap-3">
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setDropOpen(!dropOpen)}
                  className="flex items-center gap-2 bg-slate-50 hover:bg-slate-100 rounded-xl px-3 py-2 transition-colors"
                >
                  <div className="w-7 h-7 bg-brand-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
                    {userProfile?.name?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <span className="text-sm font-medium text-slate-700 hidden sm:block max-w-24 truncate">
                    {userProfile?.name || 'User'}
                  </span>
                  <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                {dropOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-slate-100 py-1 animate-slide-up">
                    <div className="px-4 py-2 border-b border-slate-100">
                      <p className="text-xs text-slate-500">Signed in as</p>
                      <p className="text-sm font-semibold text-slate-800 truncate">{userProfile?.email}</p>
                      <span className="inline-block mt-1 text-xs bg-brand-50 text-brand-700 px-2 py-0.5 rounded-full font-medium capitalize">{userProfile?.role}</span>
                    </div>
                    <Link to="/dashboard" className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50" onClick={() => setDropOpen(false)}>Dashboard</Link>
                    {userProfile?.role === 'admin' && (
                      <Link to="/admin" className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50" onClick={() => setDropOpen(false)}>Admin Panel</Link>
                    )}
                    <button onClick={() => { logout(); setDropOpen(false); navigate('/') }}
                      className="w-full text-left px-4 py-2 text-sm text-crisis-600 hover:bg-crisis-50">
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="btn-ghost text-sm">Login</Link>
                <Link to="/register" className="btn-primary text-sm">Get Started</Link>
              </div>
            )}

            {/* Mobile menu btn */}
            <button className="md:hidden btn-ghost p-2" onClick={() => setMenuOpen(!menuOpen)}>
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d={menuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden border-t border-slate-100 py-3 space-y-1 animate-slide-up">
            {user ? (
              <>
                <Link to="/home" className="block btn-ghost text-sm" onClick={() => setMenuOpen(false)}>Home</Link>
                <Link to="/dashboard" className="block btn-ghost text-sm" onClick={() => setMenuOpen(false)}>Dashboard</Link>
                <Link to="/monitoring" className="block btn-ghost text-sm" onClick={() => setMenuOpen(false)}>Monitoring</Link>
              </>
            ) : (
              <>
                <Link to="/" className="block btn-ghost text-sm" onClick={() => setMenuOpen(false)}>Home</Link>
                <Link to="/login" className="block btn-ghost text-sm" onClick={() => setMenuOpen(false)}>Login</Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  )
}
