import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogOut, Mic2, LayoutDashboard } from 'lucide-react';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const token = localStorage.getItem('jwt');

  const handleLogout = () => {
    localStorage.removeItem('jwt');
    navigate('/login');
  };

  if (location.pathname === '/login' || location.pathname === '/register') {
    return null;
  }

  return (
    <nav className="nav">
      <div className="nav-title" onClick={() => navigate('/dashboard')} style={{ cursor: 'pointer' }}>
        <Mic2 size={24} color="#bb86fc" />
        <span style={{fontWeight: 800}}>AuraTTS</span>
      </div>
      {token && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button 
            className="glass-button secondary" 
            style={{ width: 'auto', padding: '0.4rem 0.8rem', background: 'rgba(255,255,255,0.05)' }} 
            onClick={() => navigate('/dashboard')}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <LayoutDashboard size={14} /> Dashboard
            </div>
          </button>
          <button className="glass-button" style={{width: 'auto', padding: '0.5rem 1rem'}} onClick={handleLogout}>
            <div style={{display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
              <LogOut size={16} /> Logout
            </div>
          </button>
        </div>
      )}
    </nav>
  );
}
