if (window.Telegram && window.Telegram.WebApp) {
  window.Telegram.WebApp.expand();
  window.Telegram.WebApp.setHeaderColor('#090d16');
}

function switchTab(tabId, btn) {
  document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
  document.getElementById('tab-' + tabId).classList.add('active');
  btn.classList.add('active');
}

const speeds = Array.from({ length: 8 }, (_, i) => (i + 1) * 40);
const ctx = document.getElementById('aeroChart').getContext('2d');
const grad = ctx.createLinearGradient(0, 0, 0, 180);
grad.addColorStop(0, 'rgba(56, 189, 248, 0.35)');
grad.addColorStop(1, 'rgba(56, 189, 248, 0.0)');

const chart = new Chart(ctx, {
  type: 'line',
  data: {
    labels: speeds,
    datasets: Array.of({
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
    })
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

  chart.data.datasets.item(0).data = speeds.map(v => {
    const ms = v / 3.6;
    return Math.round(0.5 * rho * ms * ms * cx * s);
  });
  chart.update();
}

const tunnel = document.getElementById('windTunnel');
const tCtx = tunnel.getContext('2d');
let offset = 0;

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
    tCtx.beginPath(); tCtx.moveTo(gx, 0); tCtx.lineTo(gx, h); tCtx.stroke();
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

  Array.of(carX + 24, carX + carW - 24).forEach(wx => {
    tCtx.fillStyle = '#060911';
    tCtx.beginPath();
    tCtx.arc(wx, groundY - 7, 9, 0, Math.PI * 2);
    tCtx.fill();
    tCtx.strokeStyle = '#38bdf8';
    tCtx.lineWidth = 1.5;
    tCtx.stroke();
  });

  offset = (offset + vKmh * 0.045) % 40;
  for (let i = 0; i < 7; i++) {
    const baseY = 16 + i * 16;
    const isTurbulent = cx > 0.42 && i > 2;
    tCtx.strokeStyle = isTurbulent ? 'rgba(244, 63, 94, 0.7)' : 'rgba(56, 189, 248, 0.55)';
    tCtx.lineWidth = 1.6;
    tCtx.setLineDash(Array.of(16, 10));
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
  tCtx.setLineDash(Array.of());
  requestAnimationFrame(drawTunnel);
}

const questions = Array.of(
  {
    q: "Во сколько раз вырастет сила сопротивления воздуха, если скорость автомобиля увеличится в 2 раза?",
    opts: Array.of("В 2 раза", "В 4 раза", "В 8 раз"),
    ans: 1,
    exp: "Верно! В формуле Fx скорость стоит в квадрате (v²), поэтому 2² = 4."
  },
  {
    q: "Какой физический закон объясняет работу заднего диффузора?",
    opts: Array.of("Закон Архимеда", "Закон Бернулли (эффект Вентури)", "Закон Гука"),
    ans: 1,
    exp: "Верно! При ускорении потока под днищем давление падает, создавая прижимную силу."
  },
  {
    q: "Что означает отрицательное значение коэффициента Cy?",
    opts: Array.of("Автомобиль отрывается от земли", "Создаётся прижимная сила к дороге", "Сопротивление воздуха равно нулю"),
    ans: 1,
    exp: "Верно! Отрицательная подъёмная сила направлена вниз — это прижимная сила."
  },
  {
    q: "Почему у болидов Формулы-1 высокий коэффициент Cx (~0.85), несмотря на обтекаемость?",
    opts: Array.of("Из-за открытых колёс и мощных антикрыльев", "Из-за тяжёлого мотора", "Из-за узких шин"),
    ans: 0,
    exp: "Верно! Открытые колёса и антикрылья создают огромное сопротивление ради колоссального прижима."
  },
  {
    q: "Во сколько раз вырастет мощность на преодоление воздуха при росте скорости в 2 раза?",
    opts: Array.of("В 2 раза", "В 4 раза", "В 8 раз"),
    ans: 2,
    exp: "Верно! Мощность P = Fx · v пропорциональна кубу скорости (v³), поэтому 2³ = 8."
  }
);

let curQ = 0;
let score = 0;

function renderQuestion() {
  const q = questions.at(curQ);
  document.getElementById('quizProgress').innerText = `🧠 Вопрос ${curQ + 1} из ${questions.length}`;
  document.getElementById('quizQuestion').innerText = q.q;
  document.getElementById('quizFeedback').innerText = '';
  document.getElementById('nextBtn').style.display = 'none';

  const optsDiv = document.getElementById('quizOptions');
  optsDiv.innerHTML = '';
  q.opts.forEach((opt, idx) => {
    const btn = document.createElement('button');
    btn.className = 'quiz-opt';
    btn.innerText = opt;
    btn.onclick = () => checkAnswer(idx, btn);
    optsDiv.appendChild(btn);
  });
}

function checkAnswer(idx, btn) {
  const q = questions.at(curQ);
  const allBtns = document.querySelectorAll('.quiz-opt');
  allBtns.forEach(b => b.disabled = true);

  if (idx === q.ans) {
    btn.classList.add('correct');
    score++;
    document.getElementById('quizFeedback').style.color = '#10b981';
    document.getElementById('quizFeedback').innerText = q.exp;
  } else {
    btn.classList.add('wrong');
    allBtns.item(q.ans).classList.add('correct');
    document.getElementById('quizFeedback').style.color = '#f43f5e';
    document.getElementById('quizFeedback').innerText = 'Не совсем так. ' + q.exp;
  }
  document.getElementById('nextBtn').style.display = 'block';
}

function nextQuestion() {
  curQ++;
  if (curQ < questions.length) {
    renderQuestion();
  } else {
    document.getElementById('quizContainer').innerHTML =
      '<h2>🏆 Тест завершён!</h2>' +
      '<p style="font-size:16px;margin:12px 0;">Ваш результат: <b>' + score + ' из ' + questions.length + '</b></p>' +
      '<p>Отличный показатель для защиты инженерного проекта!</p>' +
      '<button class="main-btn" onclick="restartQuiz()">Пройти ещё раз</button>';
  }
}

function restartQuiz() {
  curQ = 0;
  score = 0;
  document.getElementById('quizContainer').innerHTML =
    '<h2 id="quizProgress"></h2>' +
    '<p id="quizQuestion" style="font-weight:600;font-size:15px;margin-top:8px;"></p>' +
    '<div id="quizOptions"></div>' +
    '<p id="quizFeedback" style="margin-top:10px;font-weight:600;"></p>' +
    '<button class="main-btn" id="nextBtn" style="display:none;" onclick="nextQuestion()">Следующий вопрос →</button>';
  renderQuestion();
}

update();
drawTunnel();
renderQuestion();
