/**
 * HealthSync — Real-Time Healthcare Data Synchronization
 * app.js — Live data simulation & chart engine
 */

// ── Heart rate data (30-second rolling window) ──────────────────
let hrBase = 118;
const HR_WINDOW = 30;
const hrData = Array.from({ length: HR_WINDOW }, (_, i) =>
  Math.round(112 + Math.sin(i * 0.4) * 6 + (Math.random() - 0.5) * 4)
);
const hrLabels = Array.from({ length: HR_WINDOW }, (_, i) => `${i}s`);

// ── State ────────────────────────────────────────────────────────
let kpiSynced = 14382;
let pacsPct = 74;
let hrChart = null;

// ── Initialise chart ─────────────────────────────────────────────
function initChart() {
  const canvas = document.getElementById('hrChart');
  if (!canvas) return;

  const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const gridColor  = isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.06)';
  const tickColor  = '#898781';

  hrChart = new Chart(canvas, {
    type: 'line',
    data: {
      labels: [...hrLabels],
      datasets: [{
        label: 'Heart rate (bpm)',
        data: [...hrData],
        borderColor: '#E24B4A',
        borderWidth: 2,
        pointRadius: 0,
        tension: 0.4,
        fill: true,
        backgroundColor: isDark ? 'rgba(226,75,74,0.08)' : 'rgba(226,75,74,0.07)'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: ctx => `${Math.round(ctx.parsed.y)} bpm`
          }
        }
      },
      scales: {
        x: {
          ticks: { color: tickColor, font: { size: 10 }, maxTicksLimit: 6 },
          grid:  { color: gridColor },
          border: { display: false }
        },
        y: {
          min: 90,
          max: 140,
          ticks: { color: tickColor, font: { size: 10 }, stepSize: 10 },
          grid:  { color: gridColor },
          border: { display: false }
        }
      },
      animation: { duration: 300 }
    }
  });
}

// ── Clock & log timestamps ────────────────────────────────────────
function updateClock() {
  const now = new Date();
  const clockEl = document.getElementById('clock');
  if (clockEl) {
    clockEl.textContent = now.toLocaleTimeString('en-IN', { hour12: false });
  }

  const agoTime = (minutesBack) => {
    const d = new Date(now - minutesBack * 60000);
    return d.toLocaleTimeString('en-IN', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  ['lt1','lt2','lt3','lt4','lt5','lt6'].forEach((id, i) => {
    const el = document.getElementById(id);
    if (el) el.textContent = agoTime(i * 2.5);
  });
}

// ── Live vitals update ────────────────────────────────────────────
function updateVitals() {
  // Heart rate — drift with noise
  hrBase = Math.max(100, Math.min(135, hrBase + (Math.random() - 0.48) * 4));
  const hrRounded = Math.round(hrBase);

  const hrEl = document.getElementById('v-hr');
  if (hrEl) hrEl.textContent = hrRounded;

  // Colour the vitals box based on severity
  const vboxHr = document.getElementById('vbox-hr');
  if (vboxHr) {
    vboxHr.className = 'vital-box' +
      (hrRounded > 120 ? ' vital-crit' : hrRounded > 110 ? ' vital-warn' : '');
  }

  // Push new HR value into rolling chart window
  hrData.shift();
  hrData.push(Math.round(hrBase + (Math.random() - 0.5) * 5));
  if (hrChart) {
    hrChart.data.datasets[0].data = [...hrData];
    hrChart.update('none');
  }

  // SpO₂
  const spo2 = 95 + Math.round(Math.random() * 3);
  const spo2El = document.getElementById('v-spo2');
  if (spo2El) spo2El.textContent = spo2;

  // Respiratory rate
  const rr = 16 + Math.round(Math.random() * 5);
  const rrEl = document.getElementById('v-rr');
  if (rrEl) rrEl.textContent = rr;

  // Blood glucose
  const glu = 108 + Math.round(Math.random() * 8);
  const gluEl = document.getElementById('v-glu');
  if (gluEl) gluEl.textContent = glu;
}

// ── KPI counters update ───────────────────────────────────────────
function updateKPIs() {
  kpiSynced += Math.round(Math.random() * 8 + 2);
  const syncedEl = document.getElementById('kpi-synced');
  if (syncedEl) syncedEl.textContent = kpiSynced.toLocaleString('en-IN');

  const latency = 35 + Math.round(Math.random() * 20);
  const latEl = document.getElementById('kpi-latency');
  if (latEl) latEl.textContent = latency + 'ms';
}

// ── PACS progress ─────────────────────────────────────────────────
function updatePACS() {
  if (pacsPct >= 100) return;

  pacsPct = Math.min(100, pacsPct + Math.random() * 1.2);
  const p = Math.round(pacsPct);
  const pctEl = document.getElementById('pacs-pct');
  const barEl = document.getElementById('pacs-bar');
  if (pctEl) pctEl.textContent = p + '%';
  if (barEl) {
    barEl.style.width = p + '%';
    if (p >= 100) barEl.style.background = '#639922';
  }
}

// ── Force sync (button handler — exposed globally) ────────────────
window.triggerSync = function () {
  pacsPct = 60;
  const pctEl = document.getElementById('pacs-pct');
  const barEl = document.getElementById('pacs-bar');
  if (pctEl) pctEl.textContent = '60%';
  if (barEl) {
    barEl.style.width = '60%';
    barEl.style.background = '#BA7517';
  }
  kpiSynced += 42;
  const syncedEl = document.getElementById('kpi-synced');
  if (syncedEl) syncedEl.textContent = kpiSynced.toLocaleString('en-IN');

  console.info('[HealthSync] Force sync triggered');
};

// ── Bootstrap ─────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initChart();
  updateClock();

  // Clock ticks every second
  setInterval(updateClock, 1000);

  // Vitals + KPIs update every 1.5 s
  setInterval(() => {
    updateVitals();
    updateKPIs();
    updatePACS();
  }, 1500);
});
