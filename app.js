function switchTab(tabId, btn) {
  document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
  document.getElementById('tab-' + tabId).classList.add('active');
  btn.classList.add('active');
}

function setPreset(cx, cy, s, btn) {
  document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('cxRange').value = cx;
  document.getElementById('cyRange').value = cy;
  document.getElementById('sRange').value = s;
  update();
}

function drawGraph(cx, s, curV) {
  const canvas = document.getElementById('aeroChart');
  canvas.width = canvas.clientWidth || 300;
  canvas.height = 185;
  const c = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const padL = 46, padR = 14, padT = 14, padB = 26;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  c.clearRect(0, 0, w, h);

  const maxV = 320;
  const rho = 1.225;
  const maxFx = 0.5 * rho * Math.pow(maxV / 3.6, 2) * cx * s;
  const topY = Math.max(500, Math.ceil(maxFx / 500) * 500);

  // Сетка как на миллиметровке
  c.strokeStyle = '#e1e4e8';
  c.fillStyle = '#57606a';
  c.font = '10px monospace';
  c.lineWidth = 1;

  for (let i = 0; i <= 4; i++) {
    const y = padT + (plotH * i) / 4;
    c.beginPath(); c.moveTo(padL, y); c.lineTo(w - padR, y); c.stroke();
    const val = Math.round(topY * (1 - i / 4));
    c.fillText(val + ' Н', 4, y + 3);
  }

  for (let v = 40; v <= 320; v += 40) {
    const x = padL + (v / maxV) * plotW;
    c.beginPath(); c.moveTo(x, padT); c.lineTo(x, h - padB); c.stroke();
    c.fillText(v, x - 8, h - 8);
  }

  // Оси координат
  c.strokeStyle = '#8c959f';
  c.lineWidth = 1.2;
  c.beginPath();
  c.moveTo(padL, padT);
  c.lineTo(padL, h - padB);
  c.lineTo(w - padR, h - padB);
  c.stroke();

  // Кривая Fx(v)
  c.beginPath();
  for (let v = 0; v <= maxV; v += 4) {
    const fx = 0.5 * rho * Math.pow(v / 3.6, 2) * cx * s;
    const x = padL + (v / maxV) * plotW;
    const y = padT + plotH - (fx / topY) * plotH;
    if (v === 0) c.moveTo(x, y);
    else c.lineTo(x, y);
  }
  c.strokeStyle = '#0969da';
  c.lineWidth = 2;
  c.stroke();

  // Рабочая точка
  const curClamped = Math.min(curV, maxV);
  const curFx = 0.5 * rho * Math.pow(curClamped / 3.6, 2) * cx * s;
  const dotX = padL + (curClamped / maxV) * plotW;
  const dotY = padT + plotH - (curFx / topY) * plotH;

  c.setLineDash(Array.of(3, 3));
  c.strokeStyle = '#cf222e';
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(dotX, h - padB);
  c.lineTo(dotX, dotY);
  c.lineTo(padL, dotY);
  c.stroke();
  c.setLineDash(Array.of());

  c.beginPath();
  c.arc(dotX, dotY, 4, 0, Math.PI * 2);
  c.fillStyle = '#cf222e';
  c.fill();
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
  document.getElementById('fyType').innerText = fy < 0 ? 'прижимная сила' : 'подъёмная сила';
  document.getElementById('fuelOut').innerText = fuelLiters.toFixed(1) + ' л';

  drawGraph(cx, s, vKmh);
}

const tunnel = document.getElementById('windTunnel');
const tCtx = tunnel.getContext('2d');
let offset = 0;

function drawWheel(wx, groundY) {
  tCtx.fillStyle = '#ffffff';
  tCtx.beginPath();
  tCtx.arc(wx, groundY - 8, 8, 0, Math.PI * 2);
  tCtx.fill();
  tCtx.strokeStyle = '#1f2328';
  tCtx.lineWidth = 1.5;
  tCtx.stroke();
}

function drawTunnel() {
  tunnel.width = tunnel.clientWidth || 300;
  tunnel.height = 150;
  const w = tunnel.width;
  const h = tunnel.height;

  const vKmh = +document.getElementById('vRange').value;
  const cx = +document.getElementById('cxRange').value;
  const cy = +document.getElementById('cyRange').value;

  tCtx.clearRect(0, 0, w, h);

  // Координатная сетка
  tCtx.strokeStyle = '#eaeef2';
  tCtx.lineWidth = 1;
  for (let gx = 0; gx < w; gx += 20) {
    tCtx.beginPath(); tCtx.moveTo(gx, 0); tCtx.lineTo(gx, h); tCtx.stroke();
  }
  for (let gy = 0; gy < h; gy += 20) {
    tCtx.beginPath(); tCtx.moveTo(0, gy); tCtx.lineTo(w, gy); tCtx.stroke();
  }

  // Опорная поверхность
  const groundY = h - 20;
  tCtx.strokeStyle = '#1f2328';
  tCtx.lineWidth = 1.5;
  tCtx.beginPath(); tCtx.moveTo(0, groundY); tCtx.lineTo(w, groundY); tCtx.stroke();

  // Контур кузова (чертёжный вид)
  const carX = w * 0.30;
  const carW = 120;
  const carH = 26 + (cx * 18);

  tCtx.fillStyle = '#ddf4ff';
  tCtx.strokeStyle = '#0969da';
  tCtx.lineWidth = 1.8;
  tCtx.beginPath();
  tCtx.moveTo(carX, groundY - 8);
  tCtx.lineTo(carX + 10, groundY - 17);
  tCtx.quadraticCurveTo(carX + 38, groundY - carH - 14, carX + 82, groundY - carH);
  tCtx.lineTo(carX + carW, groundY - carH + 7);
  tCtx.lineTo(carX + carW, groundY - 8);
  tCtx.closePath();
  tCtx.fill();
  tCtx.stroke();

  // Антикрыло
  if (cy < -0.3) {
    tCtx.fillStyle = '#cf222e';
    tCtx.fillRect(carX + carW - 12, groundY - carH - 9, 16, 3);
    tCtx.fillRect(carX + carW - 6, groundY - carH - 6, 2, 11);
  }

  drawWheel(carX + 24, groundY);
  drawWheel(carX + carW - 24, groundY);

  // Линии тока
  offset = (offset + vKmh * 0.045) % 36;
  const dashPattern = Array.of(14, 10);
  const emptyDash = Array.of();

  for (let i = 0; i < 6; i++) {
    const baseY = 18 + i * 18;
    const isTurbulent = cx > 0.42 && i > 2;
    tCtx.strokeStyle = isTurbulent ? '#cf222e' : '#57606a';
    tCtx.lineWidth = 1.2;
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
