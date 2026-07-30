import React from 'react';
import { Shield, Zap, BarChart3, ChevronRight, HeartPulse } from 'lucide-react';

const LandingPage = ({ onStart }) => {
  return (
    <div className="hero">
      <div className="hero-bg"></div>
      
      <svg className="ecg-svg" viewBox="0 0 1000 200">
        <path 
          className="ecg-path"
          d="M0,100 L100,100 L110,80 L120,120 L130,100 L200,100 L210,40 L220,160 L230,100 L300,100 L310,95 L320,105 L330,100 L400,100 L410,20 L420,180 L430,100 L500,100 L510,80 L520,120 L530,100 L600,100 L610,40 L620,160 L630,100 L700,100 L710,95 L720,105 L730,100 L800,100 L810,20 L820,180 L830,100 L900,100 L1000,100"
        />
      </svg>

      <div className="container" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', alignItems: 'center', gap: '60px' }}>
        <div className="hero-content animate-fade-up">
          <div className="badge badge-risk-low" style={{ marginBottom: '20px' }}>
            <Shield size={14} /> AI-Powered Health Security
          </div>
          <h1 className="hero-title">
            Predict Your <span className="grad-text">Heart Health</span> With Precision.
          </h1>
          <p className="hero-subtitle">
            CardioAI uses advanced Random Forest machine learning to analyze 13 critical health markers, 
            providing you with an instant risk assessment and actionable insights.
          </p>
          <div style={{ display: 'flex', gap: '20px' }}>
            <button className="btn-primary" onClick={onStart}>
              Begin Analysis <ChevronRight size={20} />
            </button>
            <button className="btn-secondary">Learn More</button>
          </div>
          
          <div className="stat-grid">
            <div className="stat-card">
              <span className="stat-value">83.6%</span>
              <span className="stat-label">Accuracy</span>
            </div>
            <div className="stat-card">
              <span className="stat-value">2ms</span>
              <span className="stat-label">Inference</span>
            </div>
            <div className="stat-card">
              <span className="stat-value">13+</span>
              <span className="stat-label">Markers</span>
            </div>
          </div>
        </div>

        <div className="hero-visual animate-float">
          <div className="glass-card hero-image-container" style={{ padding: '40px', textAlign: 'center' }}>
            <HeartPulse size={120} color="#00d4b8" style={{ filter: 'drop-shadow(0 0 20px rgba(0,212,184,0.4))' }} />
            <div style={{ marginTop: '30px' }}>
              <div className="grad-text" style={{ fontSize: '1.5rem', fontWeight: 800 }}>Real-time Monitoring</div>
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem' }}>Neural Analysis Active</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
