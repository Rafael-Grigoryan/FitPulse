(function () {
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  // Tabs
  const tabs = [
    { btn: $('#nav-home'), panel: $('#tab-home') },
    { btn: $('#nav-workouts'), panel: $('#tab-workouts') },
    { btn: $('#nav-calculator'), panel: $('#tab-calculator') },
    { btn: $('#nav-profile'), panel: $('#tab-profile') },
  ];
  tabs.forEach(({ btn, panel }) => {
    btn.addEventListener('click', () => {
      tabs.forEach(({ btn: b, panel: p }) => { b.classList.remove('active'); p.classList.remove('active'); });
      btn.classList.add('active');
      panel.classList.add('active');
      localStorage.setItem('fitpulse:lastTab', btn.id);
    });
  });

  // Restore last tab
  const lastTab = localStorage.getItem('fitpulse:lastTab');
  if (lastTab) {
    const match = tabs.find(t => t.btn.id === lastTab);
    if (match) match.btn.click();
  }

  // Theme & profile
  const darkToggle = $('#darkToggle');
  const displayNameInput = $('#displayName');
  const profileForm = $('#profileForm');

  const savedTheme = localStorage.getItem('fitpulse:theme');
  if (savedTheme === 'light') document.body.classList.add('theme-light');
  darkToggle.checked = !document.body.classList.contains('theme-light');

  const savedName = localStorage.getItem('fitpulse:name') || '';
  displayNameInput.value = savedName;
  if (savedName) {
    $('.brand').textContent = `FitPulse — ${savedName}`;
  }

  darkToggle.addEventListener('change', () => {
    if (darkToggle.checked) {
      document.body.classList.remove('theme-light');
      localStorage.setItem('fitpulse:theme', 'dark');
    } else {
      document.body.classList.add('theme-light');
      localStorage.setItem('fitpulse:theme', 'light');
    }
  });

  profileForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = displayNameInput.value.trim();
    localStorage.setItem('fitpulse:name', name);
    $('.brand').textContent = name ? `FitPulse — ${name}` : 'FitPulse';
  });

  // Stats
  const statSessions = $('#statSessions');
  const statMinutes = $('#statMinutes');
  const statBMI = $('#statBMI');
  function refreshStats() {
    const sessions = Number(localStorage.getItem('fitpulse:sessions') || '0');
    const minutes = Number(localStorage.getItem('fitpulse:minutes') || '0');
    const bmi = localStorage.getItem('fitpulse:lastBMI');
    statSessions.textContent = sessions;
    statMinutes.textContent = minutes;
    statBMI.textContent = bmi ? bmi : '—';
  }
  refreshStats();

  // Timer
  let timerSeconds = 600; // default 10:00
  let timerId = null;
  const timerDisplay = $('#timerDisplay');
  const timerStart = $('#timerStart');
  const timerPause = $('#timerPause');
  const timerReset = $('#timerReset');

  function formatTime(totalSeconds) {
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function renderTimer() {
    timerDisplay.textContent = formatTime(timerSeconds);
  }

  function tick() {
    if (timerSeconds > 0) {
      timerSeconds -= 1;
      renderTimer();
      if (timerSeconds === 0) {
        completeTimer();
      }
    }
  }

  function startTimer() {
    if (timerId) return;
    timerId = setInterval(tick, 1000);
  }
  function pauseTimer() {
    if (!timerId) return;
    clearInterval(timerId);
    timerId = null;
  }
  function resetTimer(newSeconds = 600) {
    pauseTimer();
    timerSeconds = newSeconds;
    renderTimer();
  }
  function completeTimer() {
    pauseTimer();
    const sessions = Number(localStorage.getItem('fitpulse:sessions') || '0') + 1;
    const minutes = Number(localStorage.getItem('fitpulse:minutes') || '0') + Math.round((600 - timerSeconds) / 60);
    localStorage.setItem('fitpulse:sessions', String(sessions));
    localStorage.setItem('fitpulse:minutes', String(minutes));
    refreshStats();
    try { navigator.vibrate && navigator.vibrate([150, 80, 150]); } catch {}
    alert('Отлично! Тренировка завершена.');
  }

  timerStart.addEventListener('click', startTimer);
  timerPause.addEventListener('click', pauseTimer);
  timerReset.addEventListener('click', () => resetTimer(timerSeconds));

  // Quick timer on Home
  $('#startQuickTimer').addEventListener('click', () => {
    $('#nav-workouts').click();
    resetTimer(600);
    startTimer();
  });

  // Workout list quick starts
  $$('.workout-item .btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const seconds = Number(btn.getAttribute('data-timer') || '600');
      resetTimer(seconds);
      startTimer();
    });
  });

  // BMI Calculator
  const bmiForm = $('#bmiForm');
  const heightCm = $('#heightCm');
  const weightKg = $('#weightKg');
  const bmiResult = $('#bmiResult');

  function classifyBMI(bmi) {
    if (bmi < 18.5) return 'Недостаток веса';
    if (bmi < 25) return 'Норма';
    if (bmi < 30) return 'Избыточный вес';
    return 'Ожирение';
  }

  bmiForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const h = Number(heightCm.value);
    const w = Number(weightKg.value);
    if (!h || !w) return;
    const meters = h / 100;
    const bmi = w / (meters * meters);
    const rounded = Math.round(bmi * 10) / 10;
    const label = classifyBMI(rounded);
    bmiResult.textContent = `ИМТ: ${rounded} — ${label}`;
    localStorage.setItem('fitpulse:lastBMI', String(rounded));
    refreshStats();
  });

  // Initial render
  renderTimer();
})();
