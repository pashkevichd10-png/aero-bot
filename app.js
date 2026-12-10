let state = {
  v: 110,
  len: 4.6,
  h: 1.45,
  ang: 36,
  cx: 0.30,
  cy: 0.08,
  s: 2.3
};

function switchTab(name, btn) {
  document.getElementById('tab-calc').className = 'tab-content';
  document.getElementById('tab-info').className = 'tab-content';
  document.getElementById('tab-' + name).className = 'tab-content active';

  const buttons = document.querySelectorAll('.nav button');
  buttons.forEach(b => b.className = '');
  btn.className = 'active';
}

function setPreset(len, h, ang, cy, btn) {
  document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('lenIn').value = len;
  document.getElementById('hIn').value = h;
  document.getElementById('angIn').value = ang;
  document.getElementById('cyIn').value = cy;
  calculate();
}

function calculate() {
  const v = Math.max(0, parseFloat(document.getElementById('vIn').value) || 0);
  const len = Math.min(7.0, Math.max(2.5, parseFloat(document.getElementById('lenIn').value) || 4.6));
  const h = Math.min(2.6, Math.max(1.0, parseFloat(document.getElementById('hIn').value) || 1.45));
  const ang = Math.min(75, Math.max(15, parseFloat(document.getElementById('angIn').value) || 36));
  const cy = parseFloat(document.getElementById('cyIn').value) || 0;

  // Оценка площади миделя S (при средней ширине 1.82 м и коэффициенте заполнения 0.86)
  const s = h * 1.82 * 0.86;

  // Оценка Cx на основе угла стекла, высоты и удлинения кузова (L/H)
  const ratio = len / h;
  let cx = 0.14 + (ang / 90) * 0.32 + Math.max(0, (3.4 - ratio) * 0.07);
  cx = Math.min(0.95, Math.max(0.18, cx));

  state = { v, len, h, ang, cx, cy, s };

  document.getElementById('cxOutField').value = cx.toFixed(2);
  document.getElementById('sRes').innerText = s.toFixed(2) + ' м²';

  const rho = 1.225;
  const vMs = v / 3.6;

  const fx = 0.5 * rho * vMs * vMs * cx * s;
  const fy = 0.5 * rho * vMs * vMs * cy * s;
  const pKw = (fx * vMs) / 1000;
  const pHp = pKw * 1.36;

  document.getElementById('fxRes').innerText = fx.toFixed(0) + ' Н';
  document.getElementById('pRes').innerText = pKw.toFixed(1) + ' кВт (' + pHp.toFixed(0) + ' л.с.)';
  const fyLabel = fy < 0 ? ' (прижимная)' : ' (подъёмная)';
  document.getElementById('fyRes').innerText = Math.abs(fy).toFixed(0) + ' Н' + fyLabel;

  drawChart(cx, s, v);
}

let flowOffset = 0;

function animateCar() {
  const canvas = document.getElementById('carCanvas');
  canvas.width = canvas.clientWidth || 320;
  canvas.height = 165;
  const c = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;

  c.clearRect(0, 0, w, h);

  // Дорога
  const roadY = 140;
  c.strokeStyle = '#94a3b8';
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(15, roadY);
  c.lineTo(w - 15, roadY);
  c.stroke();

  // Масштабирование размеров машины из метров в пиксели
  const carW = Math.round(state.len * 26); // 4.6м -> ~120px
  const carH = Math.round(state.h * 34);   // 1.45м -> ~49px
  const carX = Math.round((w - carW) / 2);

  // Смещение стойки лобового стекла в зависимости от угла (15°..75°)
  const hoodLen = Math.round(carW * 0.24);
  const roofShift = Math.round(carH * Math.tan(((90 - state.ang) * Math.PI) / 180) * 0.45);
  const windshieldTopX = Math.min(carX + carW - 22, carX + hoodLen + roofShift);

  const bodyTopY = roadY - carH;
  const hoodY = roadY - Math.round(carH * 0.52);

  // Кузов автомобиля
  c.fillStyle = '#dbeafe';
  c.strokeStyle = '#2563eb';
  c.lineWidth = 1.8;

  c.beginPath();
  c.moveTo(carX, roadY - 8);
  c.lineTo(carX + 4, hoodY);
  c.lineTo(carX + hoodLen, hoodY);
  c.lineTo(windshieldTopX, bodyTopY);
  c.lineTo(carX + carW - 14, bodyTopY);
  c.lineTo(carX + carW, hoodY - 2);
  c.lineTo(carX + carW, roadY - 8);
  c.closePath();
  c.fill();
  c.stroke();

  // Антикрыло при отрицательном Cy
  if (state.cy < -0.25) {
    c.fillStyle = '#dc2626';
    c.fillRect(carX + carW - 8, bodyTopY - 4, 3, 6);
    c.fillRect(carX + carW - 14, bodyTopY - 7, 15, 3);
  }

  // Колёса
  const wheelR = 9;
  const wheels = Array.of(carX + 22, carX + carW - 22);
  wheels.forEach(wx => {
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.arc(wx, roadY - wheelR, wheelR, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = '#334155';
    c.lineWidth = 2;
    c.stroke();
  });

  // Анимированный поток воздуха
  const speedPx = Math.max(0.4, state.v * 0.035);
  flowOffset = (flowOffset + speedPx) % 24;

  const dash = Array.of(14, 10);
  const empty = Array.of();

  for (let i = 0; i < 5; i++) {
    const y0 = 26 + i * 21;
    const hitsCar = y0 > bodyTopY - 12;

    // Цвет потока: синий при плавном обтекании, оранжево-красный при сильном сопротивлении
    if (hitsCar && state.cx > 0.42) {
      c.strokeStyle = '#dc2626';
    } else if (hitsCar) {
      c.strokeStyle = '#2563eb';
    } else {
      c.strokeStyle = '#94a3b8';
    }

    c.lineWidth = hitsCar ? 1.5 : 1.1;
    c.setLineDash(dash);
    c.lineDashOffset = -flowOffset;

    c.beginPath();
    for (let x = 15; x <= w - 15; x += 6) {
      let y = y0;

      if (hitsCar) {
        // Плавное поднятие потока перед капотом и огибание крыши
        const startX = carX - 28;
        const endX = carX + carW + 24;
        if (x > startX && x < endX) {
          const progress = (x - startX) / (endX - startX);
          const lift = Math.sin(progress * Math.PI);
          const targetTop = bodyTopY - 8 - (4 - i) * 5;
          const dy = Math.max(0, y0 - targetTop);
          y -= lift * dy;
        }

        // Завихрения за кормой при большом Cx или коротком кузове
        if (x >= endX - 6 && state.cx > 0.34) {
          const turbAmp = (state.cx - 0.25) * 14;
          const decay = Math.max(0, 1 - (x - endX) / 95);
          y += Math.sin((x - flowOffset * 1.5) * 0.14 + i) * turbAmp * decay;
        }
      }

      if (x === 15) c.moveTo(x, y);
      else c.lineTo(x, y);
    }
    c.stroke();
  }

  c.setLineDash(empty);
  requestAnimationFrame(animateCar);
}

function drawChart(cx, s, curV) {
  const canvas = document.getElementById('graphCanvas');
  canvas.width = canvas.clientWidth || 320;
  canvas.height = 170;
  const c = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;

  c.clearRect(0, 0, w, h);

  const padL = 44, padR = 16, padT = 14, padB = 24;
  const gw = w - padL - padR;
  const gh = h - padT - padB;

  const maxV = 300;
  const rawMaxFx = 0.5 * 1.225 * Math.pow(maxV / 3.6, 2) * cx * s;
  const maxFx = Math.max(500, Math.ceil(rawMaxFx / 500) * 500);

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
animateCar();
