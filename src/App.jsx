import React, { useState } from 'react';
import Navbar from './components/Navbar';
import LandingPage from './components/LandingPage';
import PredictForm from './components/PredictForm';
import ResultDashboard from './components/ResultDashboard';
import './styles/globals.css';
import './styles/animations.css';
import './styles/components.css';
import './styles/navbar.css';
import './styles/landing.css';
import './styles/predict.css';
import './styles/result.css';
import './styles/dashboard.css';
import './styles/responsive.css';

function App() {
  const [view, setView] = useState('landing');
  const [result, setResult] = useState(null);

  const startAnalysis = () => {
    setView('predict');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const showResult = (data) => {
    if (data.mock) {
      // Fallback for demonstration if backend is not running
      setResult({
        prediction: 1,
        probability: 72.4,
        confidence: 81.2,
        risk_factors: ["High Cholesterol: 240 mg/dl", "Typical Angina present", "Age > 60"],
        protective: ["Active Exercise Profile", "No major vessel obstruction"],
        shap_values: [
          { name: "thal", value: 0.24 },
          { name: "ca", value: 0.18 },
          { name: "cp", value: 0.12 },
          { name: "oldpeak", value: 0.08 },
          { name: "thalach", value: -0.15 },
          { name: "age", value: 0.05 },
          { name: "sex", value: 0.03 }
        ],
        model_used: "Random Forest (Offline Demo)"
      });
    } else {
      setResult(data);
    }
    setView('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const restart = () => {
    setResult(null);
    setView('predict');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="App">
      <Navbar />
      
      {view === 'landing' && <LandingPage onStart={startAnalysis} />}
      {view === 'predict' && <PredictForm onResult={showResult} />}
      {view === 'result' && <ResultDashboard result={result} onRestart={restart} />}

      <footer className="section" style={{ borderTop: '1px solid var(--border)', marginTop: '80px', padding: '40px 0' }}>
        <div className="container" style={{ textAlign: 'center', opacity: 0.5, fontSize: '0.9rem' }}>
          <p>© 2026 CardioAI Research Project. Built with DeepMind Agentic AI.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
