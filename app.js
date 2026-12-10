const tgScript = document.createElement('script');
tgScript.src = 'https://' + 'telegram.org' + '/js/telegram-web-app.js';
tgScript.onload = () => {
  if (window.Telegram && window.Telegram.WebApp) {
    window.Telegram.WebApp.expand();
    window.Telegram.WebApp.setHeaderColor('#090d16');
  }
};
document.head.appendChild(tgScript);

function switchTab(tabId, btn) {
  document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
  document.getElementById('tab-' + tabId).classList.add('active');
  btn.classList.add('active');
}

const speeds = Array.from({ length: 8 }, (_, i) => (i + 1) * 40);
let chart = null;
let chartDataset = null;

function initChart() {
  const ctx = document.getElementById('aeroChart').getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 180);
  grad.addColorStop(0, 'rgba(56, 189, 248, 0.35)');
  grad.addColorStop(1, 'rgba(56, 189, 248, 0.0)');

  chartDataset = {
    label: 'Сила Fx (Н)',
    data: Array.from({ length: 8 }, () => 0),
    borderColor: '#38bdf8',
    borderWidth: 2.5,
    pointBackgroundColor: '#ffffff',
    pointBorderColor: '#38bdf8',
    pointRadius: 3,
    backgroundColor: grad,
    fill: true,
    tension: 0.4
  };

  chart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: speeds,
      datasets: Array.of(chartDataset)
    },
    options: {
      plugins: { legend: { display: false } },
      scales: {
        x: {
          grid: { color: 'rgba(255,255,255,0.05)' },
          title: { display: true, text: 'Скорость (км/ч)', color: '#94a3b8', font: { size: 11 } },
          ticks: { color: '#94a3b8', font: { size: 11 } }
        },
        y: {
          grid: { color: 'rgba(255,255,255,0.05)' },
          ticks: { color: '#94a3b8', font: { size: 11 } }
        }
      }
    }
  });
  update();
}

const chartScript = document.createElement('script');
chartScript.src = 'https://' + 'cdn.jsdelivr.net' + '/npm/chart.js';
chartScript.onload = initChart;
document.head.appendChild(chartScript);

function setPreset(cx, cy, s, btn) {
  document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('cxRange').value = cx;
  document.getElementById('cyRange').value = cy;
  document.getElementById('sRange').value = s;
  update();
}

function update() {
  const vKmh = +document.getElementById('vRange').value;
  const cx = +document.getElementById('cxRange').value;
  const cy = +document.getElementById('cyRange').value;
  const s = +document.getElementById('sRange').value;

  document.getElementById('vVal').innerText = vKmh + ' км/ч';
  document.getElementById('cxVal').innerText = cx.toFixed(2);
  document.getElementById('cyVal').innerText = cy.toFixed(2);
  document.getElementById('sVal').innerText = s.toFixed(2) + ' м²';

  const rho = 1.225;
  const vMs = vKmh / 3.6;
  const q = 0.5 * rho * vMs * vMs;

  const fx = q * cx * s;
  const fy = q * cy * s;
  const pKw = (fx * vMs) / 1000;
  const pHp = pKw * 1.36;

  const energy100kmMJ = (fx * 100000) / 1e6;
  const fuelLiters = energy100kmMJ / (34 * 0.30);

  document.getElementById('fxOut').innerText = fx.toFixed(0) + ' Н';
  document.getElementById('pOut').innerText = pKw.toFixed(1) + ' кВт';
  document.getElementById('hpOut').innerText = pHp.toFixed(1) + ' л.с.';
  document.getElementById('fyOut').innerText = Math.abs(fy).toFixed(0) + ' Н';
  document.getElementById('fyType').innerText = fy < 0 ? 'прижимная ↓' : 'подъёмная ↑';
  document.getElementById('fuelOut').innerText = fuelLiters.toFixed(1) + ' л';

  if (chart && chartDataset) {
    chartDataset.data = speeds.map(v => {
      const ms = v / 3.6;
      return Math.round(0.5 * rho * ms * ms * cx * s);
    });
    chart.update();
  }
}

const tunnel = document.getElementById('windTunnel');
const tCtx = tunnel.getContext('2d');
let offset = 0;

function drawWheel(wx, groundY) {
  tCtx.fillStyle = '#060911';
  tCtx.beginPath();
  tCtx.arc(wx, groundY - 7, 9, 0, Math.PI * 2);
  tCtx.fill();
  tCtx.strokeStyle = '#38bdf8';
  tCtx.lineWidth = 1.5;
  tCtx.stroke();
}

function drawTunnel() {
  tunnel.width = tunnel.clientWidth;
  tunnel.height = tunnel.clientHeight;
  const w = tunnel.width;
  const h = tunnel.height;

  const vKmh = +document.getElementById('vRange').value;
  const cx = +document.getElementById('cxRange').value;
  const cy = +document.getElementById('cyRange').value;

  tCtx.clearRect(0, 0, w, h);

  tCtx.strokeStyle = 'rgba(56, 189, 248, 0.06)';
  tCtx.lineWidth = 1;
  for (let gx = 0; gx < w; gx += 25) {
    tCtx.beginPath();
    tCtx.moveTo(gx, 0);
    tCtx.lineTo(gx, h);
    tCtx.stroke();
  }

  const groundY = h - 22;
  tCtx.strokeStyle = '#38bdf8';
  tCtx.lineWidth = 2;
  tCtx.beginPath();
  tCtx.moveTo(0, groundY);
  tCtx.lineTo(w, groundY);
  tCtx.stroke();

  const carX = w * 0.32;
  const carW = 122;
  const carH = 26 + (cx * 18);

  const carGrad = tCtx.createLinearGradient(carX, groundY - carH, carX + carW, groundY);
  carGrad.addColorStop(0, '#38bdf8');
  carGrad.addColorStop(1, '#0284c7');

  tCtx.fillStyle = carGrad;
  tCtx.beginPath();
  tCtx.moveTo(carX, groundY - 7);
  tCtx.lineTo(carX + 10, groundY - 17);
  tCtx.quadraticCurveTo(carX + 38, groundY - carH - 14, carX + 82, groundY - carH);
  tCtx.lineTo(carX + carW, groundY - carH + 7);
  tCtx.lineTo(carX + carW, groundY - 7);
  tCtx.closePath();
  tCtx.fill();

  if (cy < -0.3) {
    tCtx.fillStyle = '#f43f5e';
    tCtx.fillRect(carX + carW - 12, groundY - carH - 9, 16, 4);
    tCtx.fillRect(carX + carW - 6, groundY - carH - 5, 3, 11);
  }

  drawWheel(carX + 24, groundY);
  drawWheel(carX + carW - 24, groundY);

  offset = (offset + vKmh * 0.045) % 40;
  const dashPattern = Array.of(16, 10);
  const emptyDash = Array.of();

  for (let i = 0; i < 7; i++) {
    const baseY = 16 + i * 16;
    const isTurbulent = cx > 0.42 && i > 2;
    tCtx.strokeStyle = isTurbulent ? 'rgba(244, 63, 94, 0.7)' : 'rgba(56, 189, 248, 0.55)';
    tCtx.lineWidth = 1.6;
    tCtx.setLineDash(dashPattern);
    tCtx.lineDashOffset = -offset;

    tCtx.beginPath();
    for (let x = 0; x <= w; x += 8) {
      let y = baseY;
      if (x > carX - 28 && x < carX + carW + 32 && baseY > groundY - carH - 28) {
        const dist = Math.sin(((x - (carX - 28)) / (carW + 60)) * Math.PI);
        y -= dist * (carH * 0.68);
      }
      if (x >= carX + carW && cx > 0.34 && baseY > groundY - carH - 12) {
        y += Math.sin((x + offset * 2.2) * 0.13) * (cx * 11);
      }
      if (x === 0) tCtx.moveTo(x, y);
      else tCtx.lineTo(x, y);
    }
    tCtx.stroke();
  }
  tCtx.setLineDash(emptyDash);
  requestAnimationFrame(drawTunnel);
}

update();
drawTunnel();
