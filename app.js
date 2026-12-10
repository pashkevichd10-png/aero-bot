<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>AeroLab Pro</title>
  <script src="https://telegram.org/js/telegram-web-app.js"></script>
  <script src="https://jsdelivr.net"></script>
  <style>
    :root {
      --bg: #090d16;
      --card: rgba(20, 28, 45, 0.85);
      --border: rgba(255, 255, 255, 0.08);
      --text: #f1f5f9;
      --muted: #94a3b8;
      --accent: #38bdf8;
      --glow: rgba(56, 189, 248, 0.35);
    }
    * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: radial-gradient(circle at top right, #13223f 0%, var(--bg) 55%);
      color: var(--text);
      margin: 0;
      padding: 14px 14px 86px;
      min-height: 100vh;
    }
    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; }
    .header-title { font-size: 18px; font-weight: 700; }
    .live-badge { font-size: 10px; padding: 3px 8px; border-radius: 99px; background: rgba(16,185,129,0.15); color: #10b981; border: 1px solid rgba(16,185,129,0.3); }
    .tab-content { display: none; }
    .tab-content.active { display: block; }
    .card { background: var(--card); border: 1px solid var(--border); border-radius: 18px; padding: 16px; margin-bottom: 14px; }
    h2 { margin: 0 0 12px; font-size: 15px; }
    h3 { margin: 0 0 6px; font-size: 15px; color: var(--accent); }
    p { margin: 0 0 8px; font-size: 13.5px; line-height: 1.5; color: #cbd5e1; }
    #windTunnel { width: 100%; height: 155px; background: #060911; border: 1px solid rgba(56,189,248,0.2); border-radius: 14px; display: block; margin-bottom: 14px; }
    .presets { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin-bottom: 14px; }
    .preset-btn { padding: 9px 4px; border: 1px solid var(--border); border-radius: 10px; background: rgba(255,255,255,0.04); color: var(--muted); font-size: 11.5px; font-weight: 600; cursor: pointer; }
    .preset-btn.active { background: linear-gradient(135deg, #0284c7, #38bdf8); color: #fff; border-color: transparent; box-shadow: 0 4px 14px var(--glow); }
    .slider-group { margin-top: 12px; }
    .slider-head { display: flex; justify-content: space-between; font-size: 12.5px; color: var(--muted); margin-bottom: 6px; }
    .slider-val { font-weight: 700; color: var(--accent); background: rgba(56,189,248,0.12); padding: 2px 8px; border-radius: 6px; }
    input[type="range"] { width: 100%; accent-color: var(--accent); }
    .telemetry { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 14px; }
    .tele-card { background: var(--card); border: 1px solid var(--border); border-radius: 16px; padding: 13px; }
    .tele-title { font-size: 11.5px; color: var(--muted); margin-bottom: 6px; }
    .tele-num { font-size: 20px; font-weight: 700; color: #fff; }
    .tele-sub { font-size: 11px; color: var(--accent); margin-top: 3px; }
    .badge { display: inline-block; font-size: 11px; padding: 3px 9px; border-radius: 6px; background: rgba(56,189,248,0.14); color: var(--accent); margin-bottom: 8px; font-weight: 600; }
    .formula-box { background: rgba(0,0,0,0.35); border: 1px solid var(--border); padding: 10px; border-radius: 10px; font-size: 13px; color: var(--accent); text-align: center; margin: 8px 0; }
    .quiz-opt { display: block; width: 100%; text-align: left; padding: 12px; margin-top: 8px; border: 1px solid var(--border); border-radius: 12px; background: rgba(255,255,255,0.03); color: var(--text); font-size: 13.5px; cursor: pointer; }
    .quiz-opt.correct { background: rgba(16,185,129,0.2); border-color: #10b981; }
    .quiz-opt.wrong { background: rgba(244,63,94,0.2); border-color: #f43f5e; }
    .main-btn { width: 100%; padding: 13px; border: none; border-radius: 12px; background: linear-gradient(135deg, #0284c7, #38bdf8); color: #fff; font-weight: 600; font-size: 14px; margin-top: 12px; cursor: pointer; }
    .nav-bar { position: fixed; bottom: 12px; left: 14px; right: 14px; height: 60px; background: rgba(15,23,42,0.92); border: 1px solid rgba(255,255,255,0.12); border-radius: 20px; display: flex; justify-content: space-around; align-items: center; z-index: 100; }
    .nav-item { background: none; border: none; color: var(--muted); font-size: 11px; display: flex; flex-direction: column; align-items: center; gap: 3px; cursor: pointer; flex: 1; }
    .nav-item span.icon { font-size: 19px; }
    .nav-item.active { color: var(--accent); font-weight: 600; }
  </style>
</head>
<body>
  <div class="header">
    <div class="header-title">🏎 AeroLab <span style="color:var(--accent);">Pro</span></div>
    <div class="live-badge">● CFD Live</div>
  </div>

  <div id="tab-sim" class="tab-content active">
    <div class="card">
      <h2>🌬 Виртуальная аэротруба</h2>
      <canvas id="windTunnel"></canvas>
      <div class="presets">
        <button class="preset-btn" onclick="setPreset(0.21, -0.05, 2.2, this)">Электро</button>
        <button class="preset-btn active" onclick="setPreset(0.30, 0.08, 2.3, this)">Седан</button>
        <button class="preset-btn" onclick="setPreset(0.40, 0.15, 2.7, this)">SUV</button>
        <button class="preset-btn" onclick="setPreset(0.85, -1.80, 1.5, this)">Болид Ф-1</button>
      </div>
      <div class="slider-group">
        <div class="slider-head"><span>Скорость потока (v)</span> <span class="slider-val" id="vVal">120 км/ч</span></div>
        <input type="range" id="vRange" min="20" max="340" value="120" oninput="update()">
      </div>
      <div class="slider-group">
        <div class="slider-head"><span>Коэф. сопротивления (Cx)</span> <span class="slider-val" id="cxVal">0.30</span></div>
        <input type="range" id="cxRange" min="0.18" max="0.95" step="0.01" value="0.30" oninput="update()">
      </div>
      <div class="slider-group">
        <div class="slider-head"><span>Коэф. подъёмной силы (Cy)</span> <span class="slider-val" id="cyVal">0.08</span></div>
        <input type="range" id="cyRange" min="-2.00" max="0.40" step="0.05" value="0.08" oninput="update()">
      </div>
      <div class="slider-group">
        <div class="slider-head"><span>Лобовая площадь (S)</span> <span class="slider-val" id="sVal">2.30 м²</span></div>
        <input type="range" id="sRange" min="1.4" max="3.5" step="0.05" value="2.30" oninput="update()">
      </div>
    </div>

    <div class="telemetry">
      <div class="tele-card">
        <div class="tele-title">Сопротивление (Fx)</div>
        <div class="tele-num" id="fxOut">0 Н</div>
        <div class="tele-sub">сила торможения</div>
      </div>
      <div class="tele-card">
        <div class="tele-title">Затраты мощности</div>
        <div class="tele-num" id="pOut">0 кВт</div>
        <div class="tele-sub" id="hpOut">0 л.с.</div>
      </div>
      <div class="tele-card">
        <div class="tele-title">Вертикальная сила (Fy)</div>
        <div class="tele-num" id="fyOut">0 Н</div>
        <div class="tele-sub" id="fyType">подъёмная ↑</div>
      </div>
      <div class="tele-card">
        <div class="tele-title">Расход на воздух</div>
        <div class="tele-num" id="fuelOut">0 л</div>
        <div class="tele-sub">на 100 км пути</div>
      </div>
    </div>

    <div class="card">
      <h2>📈 График сопротивления Fx(v)</h2>
      <canvas id="aeroChart" height="175"></canvas>
    </div>
  </div>

  <div id="tab-info" class="tab-content">
    <div class="card">
      <h2>📐 Базовая физика</h2>
      <div class="formula-box">Fx = ½ · ρ · v² · Cx · S</div>
      <p>При увеличении скорости в <b>2 раза</b> сила сопротивления воздуха вырастает в <b>4 раза</b>, а необходимая мощность двигателя — в <b>8 раз</b> (P ~ v³).</p>
    </div>
    <div class="card">
      <span class="badge">Передняя ось • Прижим</span>
      <h3>Передний сплиттер</h3>
      <p>Выступает из-под переднего бампера и тормозит набегающий поток сверху. Зона высокого давления прижимает переднюю ось к асфальту, убирая недостаточную поворачиваемость.</p>
    </div>
    <div class="card">
      <span class="badge">Днище • Эффект Вентури</span>
      <h3>Задний диффузор</h3>
      <p>Расширяющийся канал под задним бампером. По закону Бернулли ускоряет воздух под плоским днищем, создавая разряжение и прижимную силу почти без роста Cx.</p>
    </div>
    <div class="card">
      <span class="badge">Задняя ось • Стабильность</span>
      <h3>Антикрыло</h3>
      <p>Перевёрнутое авиационное крыло: ускоренный поток снизу создаёт разрежение и прижимает задние ведущие колёса, но увеличивает лобовое сопротивление.</p>
    </div>
  </div>

  <div id="tab-quiz" class="tab-content">
    <div class="card" id="quizContainer">
      <h2 id="quizProgress">🧠 Вопрос 1 из 5</h2>
      <p id="quizQuestion" style="font-weight:600;font-size:15px;margin-top:8px;"></p>
      <div id="quizOptions"></div>
      <p id="quizFeedback" style="margin-top:10px;font-weight:600;"></p>
      <button class="main-btn" id="nextBtn" style="display:none;" onclick="nextQuestion()">Следующий вопрос →</button>
    </div>
  </div>

  <nav class="nav-bar">
    <button class="nav-item active" onclick="switchTab('sim', this)"><span class="icon">🌬</span><span>Симулятор</span></button>
    <button class="nav-item" onclick="switchTab('info', this)"><span class="icon">📘</span><span>Теория</span></button>
    <button class="nav-item" onclick="switchTab('quiz', this)"><span class="icon">🧠</span><span>Тест</span></button>
  </nav>

  <script src="app.js"></script>
</body>
</html>
