function switchTab(name, btn) {
  document.getElementById('tab-calc').className = 'tab-content';
  document.getElementById('tab-info').className = 'tab-content';
  document.getElementById('tab-' + name).className = 'tab-content active';

  const buttons = document.querySelectorAll('.nav button');
  buttons.forEach(b => b.className = '');
  btn.className = 'active';
}

function setPreset(cx, cy, s, m, hp, btn) {
  document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('cxIn').value = cx;
  document.getElementById('cyIn').value = cy;
  document.getElementById('sIn').value = s;
  document.getElementById('mIn').value = m;
  document.getElementById('hpIn').value = hp;
  calculate();
}

function calculate() {
  const v = parseFloat(document.getElementById('vIn').value) || 0;
  const cx = parseFloat(document.getElementById('cxIn').value) || 0;
  const cy = parseFloat(document.getElementById('cyIn').value) || 0;
  const s = parseFloat(document.getElementById('sIn').value) || 0;
  const m = parseFloat(document.getElementById('mIn').value) || 0;
  const engHp = parseFloat(document.getElementById('hpIn').value) || 1;

  const rho = 1.225;
  const g = 9.81;
  const crr = 0.015;
  const vMs = v / 3.6;

  // Аэродинамические силы и мощность
  const fx = 0.5 * rho * vMs * vMs * cx * s;
  const fy = 0.5 * rho * vMs * vMs * cy * s;
  const pKw = (fx * vMs) / 1000;
  const pHp = pKw * 1.36;
  const hpShare = (pHp / engHp) * 100;

  // Сопротивление качению и критическая скорость
  const fRoll = crr * m * g;
  const denom = rho * cx * s;
  const vCrit = denom > 0 ? Math.sqrt((2 * fRoll) / denom) * 3.6 : 0;

  // Перевод вертикальной силы в кг и расход топлива
  const fyKg = Math.abs(fy) / g;
  const fyType = fy < 0 ? 'прижим' : 'подъём';
  const fuel = ((fx * 100000) / 1000000) / (34 * 0.30);

  document.getElementById('fxRes').innerText = fx.toFixed(0) + ' Н';
  document.getElementById('fRollRes').innerText = fRoll.toFixed(0) + ' Н';
  document.getElementById('vCritRes').innerText = vCrit.toFixed(0) + ' км/ч';
  document.getElementById('pRes').innerText = pKw.toFixed(1) + ' кВт (' + hpShare.toFixed(0) + '% мотора)';
  document.getElementById('fyRes').innerText = Math.abs(fy).toFixed(0) + ' Н (' + fyType + ' ' + fyKg.toFixed(0) + ' кг)';
  document.getElementById('fuelRes').innerText = fuel.toFixed(1) + ' л';

  drawCarScheme(cx, cy);
  drawChart(cx, s, v, fRoll);
}

function drawCarScheme(cx, cy) {
  const canvas = document.getElementById('carCanvas');
  canvas.width = canvas.clientWidth || 320;
  canvas.height = 145;
  const c = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;

  c.clearRect(0, 0, w, h);

  const roadY = 120;
  c.strokeStyle = '#94a3b8';
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(15, roadY);
  c.lineTo(w - 15, roadY);
  c.stroke();

  const carX = Math.round(w * 0.33);
  const carW = 120;
  const carH = 26 + Math.min(24, cx * 22);

  c.fillStyle = '#dbeafe';
  c.strokeStyle = '#2563eb';
  c.lineWidth = 1.8;

  c.beginPath();
  c.moveTo(carX, roadY - 8);
  c.lineTo(carX + 6, roadY - 18);
  c.lineTo(carX + 32, roadY - 20);
  c.lineTo(carX + 50, roadY - carH - 8);
  c.lineTo(carX + 95, roadY - carH - 8);
  c.lineTo(carX + carW - 4, roadY - 22);
  c.lineTo(carX + carW, roadY - 8);
  c.closePath();
  c.fill();
  c.stroke();

  if (cy < -0.25) {
    c.fillStyle = '#dc2626';
    c.fillRect(carX + carW - 8, roadY - 28, 3, 7);
    c.fillRect(carX + carW - 14, roadY - 31, 15, 3);
  }

  const wheels = Array.of(carX + 24, carX + carW - 24);
  wheels.forEach(wx => {
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.arc(wx, roadY - 8, 9, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = '#334155';
    c.lineWidth = 2;
    c.stroke();
  });

  c.strokeStyle = '#64748b';
  c.lineWidth = 1.2;
  c.setLineDash(Array.of(6, 4));

  for (let i = 0; i < 4; i++) {
    const y0 = 24 + i * 21;
    c.beginPath();
    c.moveTo(20, y0);

    if (y0 > roadY - carH - 16) {
      c.lineTo(carX - 18, y0);
      c.quadraticCurveTo(carX + carW / 2, roadY - carH - 26 - i * 4, carX + carW + 25, y0);
      if (cx > 0.4) {
        c.quadraticCurveTo(carX + carW + 45, y0 - 8, carX + carW + 65, y0 + 5);
      }
      c.lineTo(w - 22, y0);
    } else {
      c.lineTo(w - 22, y0);
    }
    c.stroke();
  }
  c.setLineDash(Array.of());
}

function drawChart(cx, s, curV, fRoll) {
  const canvas = document.getElementById('graphCanvas');
  canvas.width = canvas.clientWidth || 320;
  canvas.height = 180;
  const c = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;

  c.clearRect(0, 0, w, h);

  const padL = 46, padR = 16, padT = 14, padB = 24;
  const gw = w - padL - padR;
  const gh = h - padT - padB;

  const maxV = 300;
  const rawMaxFx = Math.max(fRoll * 1.5, 0.5 * 1.225 * Math.pow(maxV / 3.6, 2) * cx * s);
  const maxFx = Math.max(500, Math.ceil(rawMaxFx / 500) * 500);

  // Сетка
  c.strokeStyle = '#e2e8f0';
  c.fillStyle = '#64748b';
  c.font = '11px sans-serif';
  c.lineWidth = 1;

  for (let i = 0; i <= 4; i++) {
    const y = padT + (gh * i) / 4;
    c.beginPath(); c.moveTo(padL, y); c.lineTo(w - padR, y); c.stroke();
    c.fillText(Math.round(maxFx * (1 - i / 4)) + ' Н', 4, y + 4);
  }

  for (let v = 50; v <= 300; v += 50) {
    const x = padL + (v / maxV) * gw;
    c.beginPath(); c.moveTo(x, padT); c.lineTo(x, h - padB); c.stroke();
    c.fillText(v, x - 9, h - 6);
  }

  // Линия сопротивления качению шин
  const rollY = (h - padB) - (fRoll / maxFx) * gh;
  if (rollY >= padT && rollY <= h - padB) {
    c.strokeStyle = '#64748b';
    c.lineWidth = 1.5;
    c.setLineDash(Array.of(5, 5));
    c.beginPath();
    c.moveTo(padL, rollY);
    c.lineTo(w - padR, rollY);
    c.stroke();
    c.setLineDash(Array.of());
  }

  // Кривая аэродинамического сопротивления
  c.strokeStyle = '#2563eb';
  c.lineWidth = 2;
  c.beginPath();
  for (let v = 0; v <= maxV; v += 5) {
    const fx = 0.5 * 1.225 * Math.pow(v / 3.6, 2) * cx * s;
    const x = padL + (v / maxV) * gw;
    const y = (h - padB) - (fx / maxFx) * gh;
    if (v === 0) c.moveTo(x, y);
    else c.lineTo(x, y);
  }
  c.stroke();

  // Текущая точка
  const vClamped = Math.min(curV, maxV);
  const curFx = 0.5 * 1.225 * Math.pow(vClamped / 3.6, 2) * cx * s;
  const dx = padL + (vClamped / maxV) * gw;
  const dy = (h - padB) - (curFx / maxFx) * gh;

  c.fillStyle = '#dc2626';
  c.beginPath();
  c.arc(dx, dy, 4.5, 0, Math.PI * 2);
  c.fill();
}

calculate();
