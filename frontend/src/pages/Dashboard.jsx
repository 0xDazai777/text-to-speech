import { useNavigate } from 'react-router-dom';
import { Volume2, Mic, Settings, Sparkles, ChevronRight, Activity, Clock } from 'lucide-react';

export default function Dashboard() {
  const navigate = useNavigate();
  const userName = "User"; // Could be fetched from JWT or state

  const tools = [
    {
      id: 'tts',
      title: 'Text to Speech',
      description: 'Convert any text into natural sounding AI voices with adjustable speed and multiple accents.',
      icon: <Volume2 className="text-primary" size={32} />,
      path: '/tts',
      color: '#8a2be2'
    },
    {
      id: 'stt',
      title: 'Speech to Text',
      description: 'Transcribe your speech to text in real-time using advanced browser-based recognition.',
      icon: <Mic className="text-secondary" size={32} />,
      path: '/stt',
      color: '#00d2ff'
    },
    {
      id: 'settings',
      title: 'Settings',
      description: 'Manage your account preferences, API keys, and application look and feel.',
      icon: <Settings className="text-muted" size={32} />,
      path: '/settings',
      color: '#666',
      disabled: true
    }
  ];

  return (
    <div className="fade-in" style={{ width: '100%', maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ marginBottom: '3rem', textAlign: 'center' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem', fontWeight: 800 }}>
          Welcome back, <span className="text-primary">{userName}</span> <Sparkles className="text-primary" style={{ display: 'inline' }} />
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>
          What would you like to build today?
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
        {tools.map((tool) => (
          <div 
            key={tool.id} 
            className={`glass-card tool-card ${tool.disabled ? 'disabled' : ''}`}
            onClick={() => !tool.disabled && navigate(tool.path)}
            style={{ 
              cursor: tool.disabled ? 'not-allowed' : 'pointer',
              transition: 'transform 0.3s ease, box-shadow 0.3s ease',
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            <div style={{ 
              position: 'absolute', top: '-20px', right: '-20px', 
              width: '100px', height: '100px', background: tool.color, 
              filter: 'blur(60px)', opacity: 0.1, zIndex: 0 
            }} />
            
            <div style={{ position: 'relative', zIndex: 1 }}>
              <div style={{ marginBottom: '1.5rem' }}>{tool.icon}</div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.75rem', fontWeight: 700 }}>{tool.title}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                {tool.description}
              </p>
              
              {!tool.disabled && (
                <div style={{ display: 'flex', alignItems: 'center', color: 'var(--primary)', fontWeight: 600, fontSize: '0.875rem' }}>
                  Open Tool <ChevronRight size={16} />
                </div>
              )}
              {tool.disabled && (
                <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
                  Coming Soon
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <Activity size={18} className="text-primary" /> Recent Activity
          </h4>
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
              <span>Text to Speech Generation</span>
              <span style={{ color: 'var(--text-muted)' }}>2 mins ago</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
              <span>New Voice Profile Created</span>
              <span style={{ color: 'var(--text-muted)' }}>1 hour ago</span>
            </div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <Clock size={18} className="text-secondary" /> Usage Stats
          </h4>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '1rem', height: '60px' }}>
             {[40, 70, 45, 90, 65, 80, 50].map((h, i) => (
               <div key={i} style={{ flex: 1, background: 'var(--primary)', height: `${h}%`, borderRadius: '4px 4px 0 0', opacity: 0.3 + (h/100)*0.7 }} />
             ))}
          </div>
          <p style={{ marginTop: '1rem', fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center' }}>
            Synthesis activity over the last 7 days
          </p>
        </div>
      </div>
    </div>
  );
}
