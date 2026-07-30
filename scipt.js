ipt · JS
Copy

/* ═══════════════════════════════════════════════
   CardioSense AI — script.js
   Handles form submission, API calls,
   result rendering & chart animation
═══════════════════════════════════════════════ */
 
document.addEventListener("DOMContentLoaded", () => {
  initSliders();
  initModelChart();
  initForm();
  initScrollAnimations();
});
 
/* ── Slider live-update ── */
function initSliders() {
  const sliders = [
    { id: "age",     display: "age-display" },
    { id: "thalach", display: "thalach-display" },
  ];
  sliders.forEach(({ id, display }) => {
    const input = document.getElementById(id);
    const span  = document.getElementById(display);
    if (!input || !span) return;
    input.addEventListener("input", () => {
      span.textContent = input.value;
    });
  });
}
 
/* ── Model comparison chart ── */
const MODEL_DATA = [
  { name: "Random Forest",   acc: 83.6, best: true  },
  { name: "AdaBoost",        acc: 83.6, best: false },
  { name: "Logistic Reg.",   acc: 82.0, best: false },
  { name: "XGBoost",         acc: 82.0, best: false },
  { name: "Neural Network",  acc: 82.0, best: false },
  { name: "Naive Bayes",     acc: 80.3, best: false },
  { name: "Grad. Boosting",  acc: 80.3, best: false },
  { name: "SVM",             acc: 77.0, best: false },
  { name: "KNN",             acc: 77.0, best: false },
];
 
function initModelChart() {
  const container = document.getElementById("chart-bars");
  if (!container) return;
 
  MODEL_DATA.forEach((m, i) => {
    const pct = ((m.acc / 85) * 100).toFixed(1); // scale relative to 85% max
    const row = document.createElement("div");
    row.className = "chart-row";
    row.innerHTML = `
      <div class="chart-label">
        ${m.name}
        ${m.best ? '<span class="best-badge">BEST</span>' : ""}
      </div>
      <div class="chart-track">
        <div class="chart-fill ${m.best ? "best" : "other"}" id="cfill-${i}"></div>
      </div>
      <div class="chart-acc">${m.acc}%</div>
    `;
    container.appendChild(row);
  });
 
  // Animate bars when they scroll into view
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          MODEL_DATA.forEach((m, i) => {
            const pct = ((m.acc / 85) * 100).toFixed(1);
            setTimeout(() => {
              const el = document.getElementById(`cfill-${i}`);
              if (el) el.style.width = pct + "%";
            }, i * 90);
          });
          observer.disconnect();
        }
      });
    },
    { threshold: 0.3 }
  );
 
  observer.observe(container);
}
 
/* ── Form submission ── */
function initForm() {
  const form = document.getElementById("predict-form");
  if (!form) return;
 
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    await runPrediction();
  });
}
 
async function runPrediction() {
  const btn = document.getElementById("predict-btn");
 
  // Gather inputs
  const payload = {
    age:      document.getElementById("age").value,
    sex:      document.getElementById("sex").value,
    cp:       document.getElementById("cp").value,
    trestbps: document.getElementById("trestbps").value,
    chol:     document.getElementById("chol").value,
    fbs:      document.getElementById("fbs").value,
    restecg:  document.getElementById("restecg").value,
    thalach:  document.getElementById("thalach").value,
    exang:    document.getElementById("exang").value,
    oldpeak:  document.getElementById("oldpeak").value,
    slope:    document.getElementById("slope").value,
    ca:       document.getElementById("ca").value,
    thal:     document.getElementById("thal").value,
  };
 
  // Loading state
  btn.classList.add("loading");
  btn.disabled = true;
 
  try {
    const res  = await fetch("/predict", {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify(payload),
    });
 
    if (!res.ok) throw new Error("Server error");
 
    const data = await res.json();
    renderResult(data);
  } catch (err) {
    console.error(err);
    showError();
  } finally {
    btn.classList.remove("loading");
    btn.disabled = false;
  }
}
 
/* ── Render result ── */
function renderResult(data) {
  const card    = document.getElementById("result-card");
  const idle    = document.getElementById("result-idle");
  const output  = document.getElementById("result-output");
  const verdict = document.getElementById("result-verdict");
  const sub     = document.getElementById("result-sub");
  const confVal = document.getElementById("conf-val");
  const confFill= document.getElementById("conf-fill");
  const factors = document.getElementById("factors-section");
 
  const isPositive = data.prediction === 1;
 
  // Switch to output view
  idle.style.display   = "none";
  output.style.display = "block";
 
  // Card glow
  card.classList.remove("positive", "negative");
  card.classList.add(isPositive ? "positive" : "negative");
 
  // Verdict
  verdict.textContent = isPositive ? "⚠ HIGH RISK" : "✓ LOW RISK";
  verdict.className   = "result-verdict " + (isPositive ? "positive" : "negative");
 
  sub.textContent = isPositive
    ? `Heart disease predicted — Probability: ${data.probability}%`
    : `No heart disease predicted — Probability: ${data.probability}%`;
 
  // Confidence bar
  confVal.textContent = data.confidence + "%";
  confFill.className  = "conf-fill " + (isPositive ? "positive" : "negative");
  confFill.style.width = "0%";
  requestAnimationFrame(() => {
    setTimeout(() => {
      confFill.style.width = data.confidence + "%";
    }, 50);
  });
 
  // Risk & protective factors
  factors.innerHTML = "";
 
  if (data.risk_factors && data.risk_factors.length > 0) {
    data.risk_factors.forEach((f) => {
      const tag = document.createElement("div");
      tag.className = "factor-tag risk";
      tag.innerHTML = `<span style="color:var(--red)">▲</span> ${f}`;
      factors.appendChild(tag);
    });
  }
 
  if (data.protective && data.protective.length > 0) {
    data.protective.forEach((f) => {
      const tag = document.createElement("div");
      tag.className = "factor-tag protect";
      tag.innerHTML = `<span style="color:var(--green)">✓</span> ${f}`;
      factors.appendChild(tag);
    });
  }
 
  // Smooth scroll to result on mobile
  if (window.innerWidth <= 820) {
    document.getElementById("result-card").scrollIntoView({ behavior: "smooth", block: "center" });
  }
}
 
function showError() {
  const output  = document.getElementById("result-output");
  const idle    = document.getElementById("result-idle");
  idle.style.display   = "flex";
  output.style.display = "none";
  idle.innerHTML = `
    <div class="idle-icon" style="color:var(--red);opacity:1">⚠</div>
    <p style="color:var(--red)">Prediction failed.<br/>Check server connection.</p>
  `;
}
 
/* ── Scroll-reveal animations ── */
function initScrollAnimations() {
  const targets = document.querySelectorAll(
    ".about-card, .pipeline-step, .form-card, .result-card, .mini-card, .accuracy-card"
  );
 
  if (!targets.length) return;
 
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          entry.target.style.animation = `fadeUp 0.55s ${i * 0.07}s ease both`;
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
 
  targets.forEach((el) => {
    el.style.opacity = "0";
    observer.observe(el);
  });
}