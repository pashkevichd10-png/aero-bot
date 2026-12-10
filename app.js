function showTab(name) {
  document.getElementById('tab-calc').className = 'tab-content';
  document.getElementById('tab-theory').className = 'tab-content';
  document.getElementById('tab-' + name).className = 'tab-content active';
}

function fillForm(cx, cy, s) {
  document.getElementById('cxIn').value = cx;
  document.getElementById('cyIn').value = cy;
  document.getElementById('sIn').value = s;
  calculate();
}

function calculate() {
  const v = parseFloat(document.getElementById('vIn').value) || 0;
  const cx = parseFloat(document.getElementById('cxIn').value) || 0;
  const cy = parseFloat(document.getElementById('cyIn').value) || 0;
  const s = parseFloat(document.getElementById('sIn').value) || 0;

  const p = 1.225;
  const vMs = v / 3.6;

  const fx = 0.5 * p * vMs * vMs * cx * s;
  const fy = 0.5 * p * vMs * vMs * cy * s;
  const powerKw = (fx * vMs) / 1000;
  const powerHp = powerKw * 1.36;
  const fuel = ((fx * 100000) / 1000000) / (34 * 0.30);

  document.getElementById('fxRes').innerText = fx.toFixed(1);
  document.getElementById('pRes').innerText = powerKw.toFixed(1);
  document.getElementById('hpRes').innerText = powerHp.toFixed(1);
  document.getElementById('fyRes').innerText = Math.abs(fy).toFixed(1);
  document.getElementById('fyDir').innerText = fy < 0 ? 'прижимает вниз' : 'поднимает вверх';
  document.getElementById('fuelRes').innerText = fuel.toFixed(1);

  drawPaintCar(cx, cy);
  drawSimpleGraph(cx, s, v);
}

// Рисуем "колхозную" машину из прямоугольников и стрелочки ветра
function drawPaintCar(cx, cy) {
  const canvas = document.getElementById('paintCanvas');
  canvas.width = canvas.clientWidth || 300;
  canvas.height = 140;
  const c = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;

  c.clearRect(0, 0, w, h);

  // Асфальт
  const roadY = 115;
  c.fillStyle = '#808080';
  c.fillRect(0, roadY, w, 25);

  // Координаты кузова
  const carX = Math.round(w * 0.35);
  const carW = 110;
  const boxH = 22 + Math.round(cx * 20); // чем больше Cx, тем выше "кирпич"

  // Нижняя часть кузова (красный прямоугольник)
  c.fillStyle = '#cc0000';
  c.fillRect(carX, roadY - 12 - boxH / 2, carW, boxH / 2);
  c.strokeStyle = '#000000';
  c.strokeRect(carX, roadY - 12 - boxH / 2, carW, boxH / 2);

  // Крыша (кабина)
  c.fillStyle = '#ff3333';
  c.fillRect(carX + 22, roadY - 12 - boxH, 60, boxH / 2);
  c.strokeRect(carX + 22, roadY - 12 - boxH, 60, boxH / 2);

  // Окно
  c.fillStyle = '#add8e6';
  c.fillRect(carX + 27, roadY - 9 - boxH, 50, boxH / 2 - 5);

  // Спойлер сзади если Cy отрицательный
  if (cy < -0.2) {
    c.fillStyle = '#000000';
    c.fillRect(carX + carW - 5, roadY - 22 - boxH / 2, 3, 10);
    c.fillRect(carX + carW - 12, roadY - 25 - boxH / 2, 16, 4);
  }

  // Колёса (простые круги)
  c.fillStyle = '#222222';
  c.beginPath(); c.arc(carX + 22, roadY - 10, 10, 0, 7); c.fill();
  c.beginPath(); c.arc(carX + carW - 22, roadY - 10, 10, 0, 7); c.fill();

  // Грубые ломаные линии потока воздуха со стрелочками
  c.strokeStyle = '#0000ff';
  c.fillStyle = '#0000ff';
  c.lineWidth = 2;

  for (let i = 0; i < 4; i++) {
    const y0 = 20 + i * 22;
    c.beginPath();
    c.moveTo(10, y0);

    // Если поток попадает в машину — ломаем линию вверх над крышей
    if (y0 > roadY - 15 - boxH) {
      c.lineTo(carX - 15, y0);
      c.lineTo(carX + 20, roadY - 22 - boxH - i * 4);
      c.lineTo(carX + carW + 10, roadY - 22 - boxH - i * 4);
      // Если Cx большой, за машиной кривая зигзагом (типа завихрения)
      if (cx > 0.35) {
        c.lineTo(carX + carW + 30, y0 - 10);
        c.lineTo(carX + carW + 50, y0 + 10);
        c.lineTo(w - 15, y0);
      } else {
        c.lineTo(carX + carW + 35, y0);
        c.lineTo(w - 15, y0);
      }
    } else {
      c.lineTo(w - 15, y0);
    }
    c.stroke();

    // Наконечник стрелки справа
    c.beginPath();
    c.moveTo(w - 15, y0);
    c.lineTo(w - 23, y0 - 4);
    c.lineTo(w - 23, y0 + 4);
    c.fill();
  }
}

// Простой график по клеточкам
function drawSimpleGraph(cx, s, curV) {
  const canvas = document.getElementById('graphCanvas');
  canvas.width = canvas.clientWidth || 300;
  canvas.height = 170;
  const c = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;

  c.clearRect(0, 0, w, h);

  const padL = 40, padB = 20, padT = 10, padR = 10;
  const gw = w - padL - padR;
  const gh = h - padT - padB;

  // Оси X и Y
  c.strokeStyle = '#000000';
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(padL, padT);
  c.lineTo(padL, h - padB);
  c.lineTo(w - padR, h - padB);
  c.stroke();

  const maxV = 300;
  const maxFx = Math.max(1000, 0.5 * 1.225 * Math.pow(maxV / 3.6, 2) * cx * s);

  c.font = '11px Arial';
  c.fillStyle = '#000000';
  c.fillText(Math.round(maxFx) + ' Н', 2, padT + 10);
  c.fillText('0', 25, h - padB);
  c.fillText('300 км/ч', w - 50, h - 5);

  // Кривая
  c.strokeStyle = '#cc0000';
  c.lineWidth = 2;
  c.beginPath();
  for (let v = 0; v <= maxV; v += 10) {
    const fx = 0.5 * 1.225 * Math.pow(v / 3.6, 2) * cx * s;
    const x = padL + (v / maxV) * gw;
    const y = (h - padB) - (fx / maxFx) * gh;
    if (v === 0) c.moveTo(x, y);
    else c.lineTo(x, y);
  }
  c.stroke();

  // Точка текущей скорости
  const vClamped = Math.min(curV, maxV);
  const curFx = 0.5 * 1.225 * Math.pow(vClamped / 3.6, 2) * cx * s;
  const dx = padL + (vClamped / maxV) * gw;
  const dy = (h - padB) - (curFx / maxFx) * gh;

  c.fillStyle = '#0000ff';
  c.fillRect(dx - 4, dy - 4, 8, 8);
}

calculate();

