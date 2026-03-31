import { useState, useRef, useEffect } from 'react';
import { Play, Square, Loader2, Volume2, History, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function TextToSpeech() {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [audioUrl, setAudioUrl] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [history, setHistory] = useState([]);
  const [speed, setSpeed] = useState(1);
  const [voice, setVoice] = useState('en-US');

  const voices = [
    { id: 'en-US', name: 'English (US)' },
    { id: 'en-GB', name: 'English (UK)' },
    { id: 'en-AU', name: 'English (Australia)' },
    { id: 'en-IN', name: 'English (India)' },
    { id: 'fr-FR', name: 'French' },
    { id: 'es-ES', name: 'Spanish' },
    { id: 'de-DE', name: 'German' },
    { id: 'hi-IN', name: 'Hindi' }
  ];
  
  const audioRef = useRef(null);
  const canvasRef = useRef(null);
  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const sourceRef = useRef(null);
  const animationRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const saved = localStorage.getItem('tts_history');
    if (saved) {
      setHistory(JSON.parse(saved));
    }
    
    return () => {
      cancelAnimationFrame(animationRef.current);
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const saveHistory = (newText) => {
    const newHist = [newText, ...history.filter(t => t !== newText)].slice(0, 5);
    setHistory(newHist);
    localStorage.setItem('tts_history', JSON.stringify(newHist));
  };

  const initAudioVisualizer = () => {
    if (!audioCtxRef.current) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      audioCtxRef.current = new AudioContext();
      analyserRef.current = audioCtxRef.current.createAnalyser();
      analyserRef.current.fftSize = 256;
      
      sourceRef.current = audioCtxRef.current.createMediaElementSource(audioRef.current);
      sourceRef.current.connect(analyserRef.current);
      analyserRef.current.connect(audioCtxRef.current.destination);
    }
  };

  const drawVisualizer = () => {
    if (!canvasRef.current || !analyserRef.current) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    
    const bufferLength = analyserRef.current.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    
    ctx.clearRect(0, 0, width, height);

    const draw = () => {
      animationRef.current = requestAnimationFrame(draw);
      analyserRef.current.getByteFrequencyData(dataArray);
      
      ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
      ctx.fillRect(0, 0, width, height);
      
      const barWidth = (width / bufferLength) * 2.5;
      let x = 0;
      
      for (let i = 0; i < bufferLength; i++) {
        const barHeight = dataArray[i];
        
        // Glow effect
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#8a2be2';
        
        ctx.fillStyle = `rgb(${barHeight + 100}, 43, 226)`;
        
        // Center alignment
        const y = height / 2 - barHeight / 2;
        ctx.fillRect(x, y, barWidth, barHeight);
        
        x += barWidth + 2;
      }
    };
    
    draw();
  };

  const handleConvert = async () => {
    if (!text.trim()) return;
    
    setLoading(true);
    setError('');
    
    try {
      const token = localStorage.getItem('jwt');
      const res = await fetch('http://localhost:8080/api/tts/convert', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ text, voice })
      });
      
      if (!res.ok) throw new Error('Failed to generate audio');
      
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      
      setAudioUrl(url);
      saveHistory(text);
      
      setTimeout(() => {
        if (audioRef.current) {
          audioRef.current.playbackRate = parseFloat(speed);
        }
      }, 0);
      
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const togglePlay = async () => {
    if (!audioRef.current) return;
    
    try {
      if (audioCtxRef.current?.state === 'suspended') {
        await audioCtxRef.current.resume();
      }
      
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        initAudioVisualizer();
        drawVisualizer();
        await audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="fade-in">
      <button 
        onClick={() => navigate('/dashboard')}
        style={{ 
          background: 'none', border: 'none', color: 'var(--text-secondary)', 
          display: 'flex', alignItems: 'center', gap: '0.25rem', marginBottom: '1rem',
          cursor: 'pointer', fontSize: '0.875rem'
        }}
      >
        Dashboard <ChevronRight size={14} /> Text to Speech
      </button>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '2rem', width: '100%', maxWidth: '1200px' }}>
        
        <div className="glass-card">
          <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Volume2 className="text-primary" /> Text to Speech
          </h2>
          
          {error && <div className="error-text">{error}</div>}
          
          <textarea
            className="glass-input"
            style={{ minHeight: '150px', resize: 'vertical' }}
            placeholder="Enter text to convert to speech..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Voice / Language</label>
              <select 
                className="glass-input" 
                value={voice} 
                onChange={(e) => setVoice(e.target.value)}
                style={{ width: '100%', height: '42px', padding: '0 0.75rem' }}
              >
                {voices.map(v => (
                  <option key={v.id} value={v.id}>{v.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Playback Speed: {speed}x</label>
              <input 
                type="range" 
                min="0.5" max="2" step="0.25" 
                value={speed} 
                onChange={(e) => {
                  setSpeed(e.target.value);
                  if (audioRef.current) audioRef.current.playbackRate = parseFloat(e.target.value);
                }}
                style={{ width: '100%', marginTop: '12px' }}
              />
            </div>
          </div>

          <button 
            className="glass-button" 
            style={{ marginBottom: '1.5rem' }}
            onClick={handleConvert}
            disabled={loading || !text.trim()}
          >
            {loading ? <Loader2 className="loading-spinner" /> : 'Convert to Audio'}
          </button>

          {audioUrl && (
            <div style={{ marginTop: '2rem' }}>
              <audio 
                ref={audioRef} 
                src={audioUrl} 
                onEnded={() => {
                  setIsPlaying(false);
                  cancelAnimationFrame(animationRef.current);
                }}
                crossOrigin="anonymous" 
              />
              
              <div className="canvas-container">
                <canvas 
                  ref={canvasRef} 
                  width={800} 
                  height={150} 
                  style={{ width: '100%', height: '150px' }}
                />
                {!isPlaying && (
                  <div style={{ 
                    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, 
                    display: 'flex', justifyContent: 'center', alignItems: 'center',
                    background: 'rgba(0,0,0,0.4)' 
                  }}>
                    <button 
                      onClick={togglePlay}
                      style={{ 
                        background: 'var(--primary)', 
                        borderRadius: '50%', 
                        width: '60px', 
                        height: '60px',
                        display: 'flex', 
                        justifyContent: 'center', 
                        alignItems: 'center',
                        color: 'white'
                      }}
                    >
                      <Play size={24} fill="currentColor" />
                    </button>
                  </div>
                )}
                {isPlaying && (
                  <button 
                    onClick={togglePlay}
                    style={{
                      position: 'absolute',
                      bottom: '10px',
                      right: '10px',
                      background: 'rgba(255,255,255,0.2)',
                      backdropFilter: 'blur(5px)',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '8px',
                      color: 'white',
                      cursor: 'pointer'
                    }}
                  >
                    <Square size={20} fill="currentColor" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="glass-card" style={{ height: 'fit-content' }}>
          <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <History size={20} /> History
          </h3>
          {history.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>No history yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {history.map((item, i) => (
                <div 
                  key={i} 
                  className="history-item"
                  onClick={() => setText(item)}
                >
                  <div style={{ fontSize: '0.875rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {item}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
