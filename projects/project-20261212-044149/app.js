(function () {
  'use strict';

  // المدة المحددة للعبة بالثواني
  var GAME_DURATION = 10.0;

  // الحالة العامة للعبة
  var state = {
    isPlaying: false,
    taps: 0,
    timeLeft: GAME_DURATION,
    timerInterval: null,
    cpsInterval: null,
    recentTaps: [],
    soundEnabled: true,
    highScore: 0
  };

  // عناصر الواجهة
  var dom = {
    tapBtn: document.getElementById('tapBtn'),
    btnLabel: document.getElementById('btnLabel'),
    tapIcon: document.getElementById('tapIcon'),
    tapCount: document.getElementById('tapCount'),
    timeLeft: document.getElementById('timeLeft'),
    cpsLive: document.getElementById('cpsLive'),
    progressBar: document.getElementById('progressBar'),
    tapHint: document.getElementById('tapHint'),
    highScoreText: document.getElementById('highScoreText'),
    soundToggle: document.getElementById('soundToggle'),
    rippleContainer: document.getElementById('rippleContainer'),
    modal: document.getElementById('resultModal'),
    finalTaps: document.getElementById('finalTaps'),
    finalCPS: document.getElementById('finalCPS'),
    rankIcon: document.getElementById('resultRankIcon'),
    resultTitle: document.getElementById('resultTitle'),
    rankDesc: document.getElementById('rankDesc'),
    newRecordBox: document.getElementById('newRecordBox'),
    restartBtn: document.getElementById('restartBtn')
  };

  // محرك الصوت البسيط بواسطة Web Audio API بدون ملفات خارجية
  var audioCtx = null;
  function playTone(freq, type, duration) {
    if (!state.soundEnabled) return;
    try {
      var AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      if (!audioCtx) {
        audioCtx = new AudioContext();
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.18, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (e) {
      // تجاهل الأخطاء بهدوء
    }
  }

  function soundTap() {
    // نغمة ترتفع كلما زادت السرعة
    var freq = 360 + Math.min(state.taps * 8, 500);
    playTone(freq, 'triangle', 0.08);
  }

  function soundEnd() {
    playTone(523.25, 'sine', 0.2); // C5
    setTimeout(function () { playTone(659.25, 'sine', 0.2); }, 150); // E5
    setTimeout(function () { playTone(783.99, 'sine', 0.35); }, 300); // G5
  }

  // قراءة الرقم القياسي من التخزين المحلي بأمان
  function loadHighScore() {
    try {
      var saved = localStorage.getItem('fast_tap_highscore');
      if (saved !== null) {
        state.highScore = parseInt(saved, 10) || 0;
      }
    } catch (e) {
      state.highScore = 0;
    }
    dom.highScoreText.textContent = state.highScore;
  }

  function saveHighScore(score) {
    if (score > state.highScore) {
      state.highScore = score;
      dom.highScoreText.textContent = score;
      try {
        localStorage.setItem('fast_tap_highscore', score.toString());
      } catch (e) {}
      return true;
    }
    return false;
  }

  // بدء اللعبة لأول نقرة
  function startGame() {
    state.isPlaying = true;
    state.taps = 0;
    state.timeLeft = GAME_DURATION;
    state.recentTaps = [];
    dom.tapHint.textContent = 'استمر بأقصى سرعة! 🔥';
    dom.btnLabel.textContent = 'تكتك!';

    var startTime = Date.now();
    var totalMs = GAME_DURATION * 1000;

    state.timerInterval = setInterval(function () {
      var elapsed = Date.now() - startTime;
      var remainMs = Math.max(0, totalMs - elapsed);
      state.timeLeft = remainMs / 1000;

      dom.timeLeft.textContent = state.timeLeft.toFixed(1);
      var percent = (remainMs / totalMs) * 100;
      dom.progressBar.style.width = percent + '%';

      if (remainMs <= 0) {
        endGame();
      }
    }, 40);

    // تحديث CPS اللحظي كل 250 مللي ثانية
    state.cpsInterval = setInterval(updateLiveCPS, 250);
  }

  function updateLiveCPS() {
    var now = Date.now();
    // إبقاء النقرات التي تمت في آخر ثانية
    state.recentTaps = state.recentTaps.filter(function (t) {
      return now - t < 1000;
    });
    dom.cpsLive.textContent = state.recentTaps.length.toFixed(1);
  }

  // إنهاء اللعبة وعرض النتيجة
  function endGame() {
    clearInterval(state.timerInterval);
    clearInterval(state.cpsInterval);
    state.isPlaying = false;

    dom.timeLeft.textContent = '0.0';
    dom.progressBar.style.width = '0%';
    dom.btnLabel.textContent = 'انتهى!';
    dom.tapHint.textContent = 'انتهى الوقت!';

    soundEnd();
    if (navigator.vibrate) {
      try { navigator.vibrate([100, 50, 100]); } catch (e) {}
    }

    var isNewRecord = saveHighScore(state.taps);
    showResultModal(isNewRecord);
  }

  // تقييم أداء اللاعب
  function getRank(taps, cps) {
    if (cps >= 10 || taps >= 100) {
      return { icon: '⚡', title: 'أسطورة الصواعق!', desc: 'أصابعك أسرع من الصوت، مذهل جداً!' };
    } else if (cps >= 8 || taps >= 75) {
      return { icon: '🚀', title: 'صاروخ أرض جو!', desc: 'سرعة جبارة وتركيز عالي جداً!' };
    } else if (cps >= 6 || taps >= 55) {
      return { icon: '🐆', title: 'فهد سريع!', desc: 'أداء ممتاز، لسه تقدر تكسر رقمك!' };
    } else if (cps >= 4 || taps >= 35) {
      return { icon: '🦊', title: 'تكتكة شاطرة!', desc: 'بداية حلوة، جرب تسخن صوابعك أكتر.' };
    } else {
      return { icon: '🐢', title: 'سلحفاة مروقة!', desc: 'براحتك يا بطل، حاول تدوس أسرع المرة الجاية!' };
    }
  }

  function showResultModal(isNewRecord) {
    var avgCps = (state.taps / GAME_DURATION).toFixed(1);
    var rank = getRank(state.taps, parseFloat(avgCps));

    dom.finalTaps.textContent = state.taps;
    dom.finalCPS.textContent = avgCps;
    dom.rankIcon.textContent = rank.icon;
    dom.resultTitle.textContent = rank.title;
    dom.rankDesc.textContent = rank.desc;
    dom.newRecordBox.style.display = isNewRecord ? 'block' : 'none';

    dom.modal.classList.remove('hidden');
  }

  // إعادة التهيأة لجولة جديدة
  function resetGame() {
    clearInterval(state.timerInterval);
    clearInterval(state.cpsInterval);
    state.isPlaying = false;
    state.taps = 0;
    state.timeLeft = GAME_DURATION;
    state.recentTaps = [];

    dom.tapCount.textContent = '0';
    dom.timeLeft.textContent = GAME_DURATION.toFixed(1);
    dom.cpsLive.textContent = '0.0';
    dom.progressBar.style.width = '100%';
    dom.tapHint.textContent = 'اضغط على الزرار بأقصى سرعة عندك!';
    dom.btnLabel.textContent = 'تكتك هنا!';
    dom.modal.classList.add('hidden');
  }

  // إضافة تأثير التموج والعدد العائم
  function spawnTapEffect(x, y) {
    var rect = dom.tapBtn.getBoundingClientRect();
    var relX = (x || (rect.left + rect.width / 2)) - rect.left;
    var relY = (y || (rect.top + rect.height / 2)) - rect.top;

    // تموج Ripple
    var circle = document.createElement('span');
    circle.classList.add('ripple');
    circle.style.left = relX + 'px';
    circle.style.top = relY + 'px';
    circle.style.width = '80px';
    circle.style.height = '80px';
    circle.style.marginLeft = '-40px';
    circle.style.marginTop = '-40px';
    dom.rippleContainer.appendChild(circle);
    setTimeout(function () { circle.remove(); }, 500);

    // رقم طائر +1
    var num = document.createElement('span');
    num.classList.add('floating-number');
    num.textContent = '+1';
    num.style.left = relX + 'px';
    num.style.top = relY + 'px';
    dom.tapBtn.appendChild(num);
    setTimeout(function () { num.remove(); }, 600);
  }

  // حدث النقر
  function handleTap(e) {
    e.preventDefault();
    if (!dom.modal.classList.contains('hidden')) return;

    if (!state.isPlaying) {
      startGame();
    }

    state.taps += 1;
    state.recentTaps.push(Date.now());
    dom.tapCount.textContent = state.taps;

    var clientX, clientY;
    if (e.touches && e.touches.length > 0) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    spawnTapEffect(clientX, clientY);
    soundTap();

    if (navigator.vibrate) {
      try { navigator.vibrate(15); } catch (err) {}
    }
  }

  // كتم أو تشغيل الصوت
  function toggleSound() {
    state.soundEnabled = !state.soundEnabled;
    dom.soundToggle.textContent = state.soundEnabled ? '🔊' : '🔇';
  }

  // تجهيز الأحداث
  function init() {
    loadHighScore();

    // استخدام pointerdown أو touchstart للتجاوب الفوري دون تأخير 300ms
    dom.tapBtn.addEventListener('pointerdown', handleTap);
    dom.restartBtn.addEventListener('click', resetGame);
    dom.soundToggle.addEventListener('click', toggleSound);

    // منع أي سلوك سحب غير مرغوب فيه
    document.body.addEventListener('touchmove', function (e) {
      if (!dom.modal.classList.contains('hidden')) return;
      e.preventDefault();
    }, { passive: false });
  }

  init();
})();