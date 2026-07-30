import React, { useState } from 'react';
import { ChevronRight, ChevronLeft, Info, Loader2 } from 'lucide-react';
import { FEATURE_META, FORM_STEPS } from '../utils/featureMeta';

const PredictForm = ({ onResult }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    age: '50', sex: '1', cp: '0', trestbps: '120', chol: '200', 
    fbs: '0', restecg: '0', thalach: '150', exang: '0', 
    oldpeak: '1.0', slope: '1', ca: '0', thal: '1'
  });
  const [apiError, setApiError] = useState(null);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: null }));
    if (apiError) setApiError(null);
  };

  const validateStep = () => {
    const stepFields = FORM_STEPS[currentStep].fields;
    const newErrors = {};
    stepFields.forEach(field => {
      const meta = FEATURE_META[field];
      if (meta.type === 'number') {
        const val = parseFloat(formData[field]);
        if (isNaN(val) || val < meta.min || val > meta.max) {
          newErrors[field] = `Value must be between ${meta.min} and ${meta.max}`;
        }
      }
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const nextStep = () => {
    if (validateStep()) {
      if (currentStep < FORM_STEPS.length - 1) {
        setCurrentStep(prev => prev + 1);
      } else {
        submitForm();
      }
    }
  };

  const prevStep = () => {
    if (currentStep > 0) setCurrentStep(prev => prev - 1);
  };

  const submitForm = async () => {
    setLoading(true);
    setApiError(null);
    try {
      const response = await fetch('/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Server error occurred');
      }
      
      onResult(data);
    } catch (err) {
      console.error("Submission error:", err);
      if (err.message.includes('broadcast')) {
        setApiError("Analysis Error: Model shape mismatch. Please contact support.");
      } else {
        setApiError(err.message || "An unexpected error occurred.");
      }
    } finally {
      setLoading(false);
    }
  };

  const renderField = (field) => {
    const meta = FEATURE_META[field];
    return (
      <div key={field} className="form-group">
        <label className="form-label">
          {meta.icon} {meta.label} {meta.unit && <span>({meta.unit})</span>}
          <div className="tooltip-trigger"><Info size={14} /></div>
        </label>
        {meta.type === 'select' ? (
          <select 
            className="form-select"
            value={formData[field]}
            onChange={(e) => handleInputChange(field, e.target.value)}
          >
            {meta.options.map(opt => (
              <option key={opt.v} value={opt.v}>{opt.l}</option>
            ))}
          </select>
        ) : (
          <input 
            type="number" 
            className="form-input"
            value={formData[field]}
            step={meta.step}
            onChange={(e) => handleInputChange(field, e.target.value)}
          />
        )}
        {errors[field] && <span className="error-msg">{errors[field]}</span>}
      </div>
    );
  };

  return (
    <div className="predict-section">
      <div className="container">
        <div className="predict-container glass-card">
          <div className="predict-header">
            <div className="badge badge-risk-low">Step {currentStep + 1} of 3</div>
            <h2 style={{ fontSize: '2rem', marginTop: '16px' }}>{FORM_STEPS[currentStep].label}</h2>
            <p style={{ color: 'rgba(255,255,255,0.5)' }}>Please fill in the following clinical parameters</p>
          </div>

          <div className="step-indicator">
            {FORM_STEPS.map((step, idx) => (
              <div key={step.id} className={`step-item ${idx === currentStep ? 'active' : ''}`}>
                <div className="step-number">{idx + 1}</div>
                <div className="step-label">{step.label}</div>
              </div>
            ))}
          </div>

          <div className="progress-bar-container">
            <div className="progress-bar" style={{ width: `${((currentStep + 1) / FORM_STEPS.length) * 100}%` }}></div>
          </div>

          <div className="form-grid animate-fade-up">
            {FORM_STEPS[currentStep].fields.map(renderField)}
          </div>

          {apiError && (
            <div style={{ 
              background: 'rgba(231, 76, 60, 0.1)', 
              border: '1px solid #e74c3c', 
              color: '#e74c3c', 
              padding: '16px', 
              borderRadius: '12px', 
              marginBottom: '24px',
              fontSize: '0.9rem',
              textAlign: 'center'
            }}>
              {apiError}
            </div>
          )}

          <div className="form-actions">
            <button className="btn-secondary" onClick={prevStep} disabled={currentStep === 0}>
              <ChevronLeft size={18} /> Back
            </button>
            <button className="btn-primary" onClick={nextStep} disabled={loading}>
              {loading ? <><Loader2 className="animate-spin" size={18} /> Processing...</> : 
               (currentStep === FORM_STEPS.length - 1 ? 'Get Results' : 'Continue')}
               {!loading && <ChevronRight size={18} />}
            </button>
          </div>
          
          {loading && (
            <div className="loading-overlay">
              <div className="loader-ring"></div>
              <h3>Analyzing Clinical Data...</h3>
              <p style={{ color: 'rgba(255,255,255,0.6)', marginTop: '10px' }}>Running Random Forest Inference</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PredictForm;
