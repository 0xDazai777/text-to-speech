import { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Copy, Trash, ChevronRight, Volume2, Sparkles, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function SpeechToText() {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState('');
  const [copySuccess, setCopySuccess] = useState(false);
  const navigate = useNavigate();
  
  const recognitionRef = useRef(null);
  const isListeningRef = useRef(false);

  useEffect(() => {
    isListeningRef.current = isListening;
  }, [isListening]);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }
        
        setTranscript(prev => prev + finalTranscript);
      };

      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        if (event.error === 'network') {
          setError('Network error: This often happens if you use a browser like Brave/Chromium without Google Speech API support, or due to connection issues. Try official Google Chrome or Edge.');
          setIsListening(false);
        } else if (event.error === 'not-allowed') {
          setError('Microphone access denied. Please allow microphone access in your browser.');
          setIsListening(false);
        } else if (event.error === 'no-speech') {
          // Ignore no-speech errors. Web Speech API throws this after a few seconds of silence.
          // By returning early, we don't set isListening to false, allowing onend to automatically restart it.
          return;
        } else {
          setError(`Speech recognition error: ${event.error}`);
          setIsListening(false);
        }
      };

      recognition.onend = () => {
        // Use the ref since this callback captures the initial render's variables
        if (isListeningRef.current) {
          try {
            recognition.start();
          } catch(e) {
            console.error('Failed to restart recognition', e);
            setIsListening(false);
          }
        }
      };

      recognitionRef.current = recognition;
    } else {
      setError('Your browser does not support Speech Recognition. Please try official Google Chrome or Edge.');
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      setError('');
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(transcript);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const handleClear = () => {
    setTranscript('');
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
        Dashboard <ChevronRight size={14} /> Speech to Text
      </button>

      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <div className="glass-card" style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h2 style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <Mic className={isListening ? 'text-primary pulse' : 'text-primary'} /> Real-time Speech to Text
          </h2>

          {error && <div className="error-text" style={{ marginBottom: '1rem' }}>{error}</div>}

          <div 
            style={{ 
              minHeight: '250px', 
              background: 'rgba(0,0,0,0.2)', 
              borderRadius: '12px', 
              padding: '1.5rem',
              textAlign: 'left',
              marginBottom: '2rem',
              position: 'relative',
              fontSize: '1.1rem',
              lineHeight: '1.6',
              border: '1px solid rgba(255,255,255,0.05)',
              overflowY: 'auto',
              maxHeight: '400px'
            }}
          >
            {transcript || (
              <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>
                {isListening ? 'Listening...' : 'Your transcribed text will appear here...'}
              </span>
            )}
            {isListening && (
              <div style={{ display: 'flex', gap: '4px', marginTop: '1rem' }}>
                <span className="dot" style={{ background: 'var(--primary)', width: '6px', height: '6px', borderRadius: '50%' }}></span>
                <span className="dot" style={{ background: 'var(--primary)', width: '6px', height: '6px', borderRadius: '50%', animationDelay: '0.2s' }}></span>
                <span className="dot" style={{ background: 'var(--primary)', width: '6px', height: '6px', borderRadius: '50%', animationDelay: '0.4s' }}></span>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
            <button 
              className={`glass-button ${isListening ? 'active' : ''}`}
              style={{ 
                width: 'auto', 
                padding: '0.75rem 2rem', 
                background: isListening ? '#f44336' : 'var(--primary)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
              onClick={toggleListening}
            >
              {isListening ? <MicOff size={20} /> : <Mic size={20} />}
              {isListening ? 'Stop Listening' : 'Start Listening'}
            </button>

            <button 
              className="glass-button" 
              style={{ width: 'auto', padding: '0.75rem 1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
              onClick={handleCopy}
              disabled={!transcript}
            >
              <Copy size={20} />
              {copySuccess ? 'Copied!' : 'Copy Text'}
            </button>

            <button 
              className="glass-button" 
              style={{ width: 'auto', padding: '0.75rem 1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
              onClick={handleClear}
              disabled={!transcript}
            >
              <Trash size={20} />
              Clear
            </button>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
          <div style={{ background: 'rgba(138, 43, 226, 0.1)', padding: '0.75rem', borderRadius: '12px' }}>
            <Sparkles className="text-primary" size={24} />
          </div>
          <div>
            <h4 style={{ marginBottom: '0.5rem' }}>Tips for better accuracy</h4>
            <ul style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', paddingLeft: '1.25rem', lineHeight: '1.6' }}>
              <li>Speak clearly and at a normal pace.</li>
              <li>Minimize background noise for better results.</li>
              <li>Use a high-quality external microphone if available.</li>
              <li>This feature works best in latest Google Chrome or Microsoft Edge.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
