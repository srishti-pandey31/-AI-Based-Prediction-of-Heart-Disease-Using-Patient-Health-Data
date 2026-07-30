import React, { useMemo } from 'react';
import { 
  AlertTriangle, CheckCircle, BarChart, 
  RefreshCcw, ExternalLink, ShieldCheck, 
  XCircle, Thermometer, Database
} from 'lucide-react';
import { 
  ResponsiveContainer, BarChart as ReBarChart, 
  Bar as ReBar, XAxis, YAxis, Tooltip, 
  Cell, Legend 
} from 'recharts';

const ResultDashboard = ({ result, onRestart }) => {
  const isHighRisk = result.prediction === 1;
  const probability = result.probability;
  const confidence = result.confidence;

  const shapData = useMemo(() => {
    if (!result.shap_values) return [];
    return result.shap_values
      .sort((a, b) => Math.abs(b.value) - Math.abs(a.value))
      .slice(0, 8);
  }, [result]);

  return (
    <div className="result-section">
      <div className="container">
        <div className="result-card glass-card animate-fade-up">
          <div className="result-header">
            <div>
              <h2 className="result-title">
                Analysis <span className="grad-text">Complete</span>
              </h2>
              <p className="result-subtitle">Based on UCI Cleveland dataset & Random Forest inference</p>
            </div>
            <div className={`badge ${isHighRisk ? 'badge-risk-high' : 'badge-risk-low'}`} style={{ fontSize: '1.2rem', padding: '12px 24px' }}>
              {isHighRisk ? <AlertTriangle size={24} /> : <CheckCircle size={24} />}
              {isHighRisk ? 'High Risk Detected' : 'Low Risk Detected'}
            </div>
          </div>

          <div className="risk-summary">
            <div className="risk-stat">
              <span className="risk-stat-label">Prediction Prob.</span>
              <span className={`risk-stat-value ${isHighRisk ? 'high' : 'low'}`}>{probability}%</span>
            </div>
            <div className="risk-stat">
              <span className="risk-stat-label">Model Confidence</span>
              <span className="risk-stat-value">{confidence}%</span>
            </div>
            <div className="risk-stat">
              <span className="risk-stat-label">Model Engine</span>
              <span className="risk-stat-value" style={{ fontSize: '1.1rem' }}>{result.model_used}</span>
            </div>
          </div>

          <div className="dashboard-title">
            <BarChart size={24} color="#00d4b8" />
            Feature Impact Visualization (SHAP Analysis)
          </div>

          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <ReBarChart data={shapData} layout="vertical" margin={{ left: 40, right: 30 }}>
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" stroke="rgba(255,255,255,0.5)" fontSize={12} width={100} />
                <Tooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="chart-tooltip">
                          <p className="chart-tooltip-label">{payload[0].payload.name}</p>
                          <p className="chart-tooltip-value">Impact: {payload[0].value > 0 ? '+' : ''}{payload[0].value}</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <ReBar dataKey="value" radius={[0, 4, 4, 0]} barSize={20}>
                  {shapData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.value > 0 ? '#e74c3c' : '#2ecc71'} />
                  ))}
                </ReBar>
              </ReBarChart>
            </ResponsiveContainer>
          </div>

          <div className="factors-grid">
            <div className="factor-list-container negative">
              <h3 className="factor-list-title"><AlertTriangle size={20} color="#e74c3c" /> Risk Indicators</h3>
              <div className="factor-list">
                {result.risk_factors.length > 0 ? result.risk_factors.map((f, i) => (
                  <div key={i} className="factor-item"><XCircle size={16} color="#e74c3c" /> {f}</div>
                )) : (
                  <div className="factor-item" style={{ opacity: 0.5 }}>No major risk indicators found.</div>
                )}
              </div>
            </div>

            <div className="factor-list-container positive">
              <h3 className="factor-list-title"><ShieldCheck size={20} color="#2ecc71" /> Protective Factors</h3>
              <div className="factor-list">
                {result.protective.length > 0 ? result.protective.map((f, i) => (
                  <div key={i} className="factor-item"><CheckCircle size={16} color="#2ecc71" /> {f}</div>
                )) : (
                  <div className="factor-item" style={{ opacity: 0.5 }}>Few protective factors identified.</div>
                )}
              </div>
            </div>
          </div>

          <div className="btn-group">
            <button className="btn-primary" onClick={onRestart}>
              <RefreshCcw size={18} /> New Analysis
            </button>
            <button className="btn-secondary">
              <ExternalLink size={18} /> Download PDF Report
            </button>
          </div>

          <div style={{ marginTop: '60px', padding: '24px', background: 'rgba(10, 15, 29, 0.4)', borderRadius: '16px', fontSize: '0.85rem', color: 'rgba(255,255,255,0.4)', textAlign: 'center' }}>
            <p><strong>Disclaimer:</strong> This tool is for research purposes only and does not constitute medical advice. Consult a cardiologist for professional help.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultDashboard;
