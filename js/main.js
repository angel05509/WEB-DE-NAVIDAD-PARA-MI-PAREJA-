/* ==========================================================
   NAVIDAD CON MI PRINCESA - NUESTRO LIBRO DE AVENTURAS
   Archivo Principal de Lógica, Animaciones e Interactividad
   (js/main.js)
   ========================================================== */

/* ----------------------------------------------------------
   1. MOTOR DE FUEGOS ARTIFICIALES & CORAZONES (CANVAS)
   ---------------------------------------------------------- */
class FireworksEngine {
  constructor() {
    this.canvas = document.getElementById('fireworks-canvas');
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.particles = [];
    this.rockets = [];
    this.isRunning = false;
    this.timer = null;
    this.stopTimeout = null;
    this.clearTimeout = null;
    this.animFrameId = null;
    this.audioCtx = null;
    
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    if (!this.canvas) return;
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  initAudio() {
    if (!this.audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        this.audioCtx = new AudioContext();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  playPopSound() {
    if (!this.audioCtx) return;
    try {
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(150 + Math.random() * 200, this.audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(40, this.audioCtx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.12, this.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.audioCtx.currentTime + 0.15);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start();
      osc.stop(this.audioCtx.currentTime + 0.16);
    } catch (e) {}
  }

  start(durationSeconds = 12) {
    this.initAudio();
    this.isRunning = true;

    if (this.timer) clearInterval(this.timer);
    if (this.stopTimeout) clearTimeout(this.stopTimeout);
    if (this.clearTimeout) clearTimeout(this.clearTimeout);

    this.timer = setInterval(() => {
      if (!this.isRunning) return;
      this.launchRocket();
    }, 400);

    for (let i = 0; i < 4; i++) {
      setTimeout(() => {
        if (this.isRunning) this.launchRocket();
      }, i * 200);
    }

    if (!this.animFrameId) {
      this.animate();
    }

    if (durationSeconds > 0) {
      this.stopTimeout = setTimeout(() => {
        this.stop();
      }, durationSeconds * 1000);
    }
  }

  stop() {
    this.isRunning = false;
    if (this.timer) clearInterval(this.timer);
    this.clearTimeout = setTimeout(() => {
      if (this.isRunning) return;
      this.particles = [];
      this.rockets = [];
      if (this.ctx) this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }, 1500);
  }

  launchRocket() {
    const margin = Math.min(80, this.canvas.width * 0.15);
    const x = margin + Math.random() * Math.max(40, this.canvas.width - margin * 2);
    const targetY = Math.random() * (this.canvas.height * 0.45) + 80;
    const colors = ['#ff4d6d', '#ffd166', '#06d6a0', '#118ab2', '#ff758f', '#ffffff'];
    const color = colors[Math.floor(Math.random() * colors.length)];
    const isHeart = Math.random() > 0.4; // Fuegos artificiales con forma de corazón

    this.rockets.push({
      x: x,
      y: this.canvas.height,
      targetY: targetY,
      speed: 12 + Math.random() * 4,
      color: color,
      isHeart: isHeart
    });
  }

  explode(x, y, color, isHeart) {
    this.playPopSound();
    const count = isHeart ? 50 : 65;

    if (isHeart) {
      for (let i = 0; i < count; i++) {
        const t = (Math.PI * 2 * i) / count;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t));
        const speed = 0.22 + Math.random() * 0.05;

        this.particles.push({
          x: x,
          y: y,
          vx: hx * speed,
          vy: hy * speed,
          color: color,
          alpha: 1,
          decay: 0.012 + Math.random() * 0.008,
          size: 3.5 + Math.random() * 2
        });
      }
    } else {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 6 + 1.5;
        this.particles.push({
          x: x,
          y: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: color,
          alpha: 1,
          decay: 0.015 + Math.random() * 0.01,
          size: 3 + Math.random() * 2.5
        });
      }
    }
  }

  animate() {
    if (!this.isRunning && this.particles.length === 0 && this.rockets.length === 0) {
      if (this.ctx) this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      this.animFrameId = null;
      return;
    }

    this.ctx.save();
    this.ctx.globalCompositeOperation = 'destination-out';
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    this.ctx.restore();

    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const r = this.rockets[i];
      r.y -= r.speed;

      this.ctx.fillStyle = r.color;
      this.ctx.beginPath();
      this.ctx.arc(r.x, r.y, 3.5, 0, Math.PI * 2);
      this.ctx.fill();

      if (r.y <= r.targetY) {
        this.explode(r.x, r.y, r.color, r.isHeart);
        this.rockets.splice(i, 1);
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.06;
      p.alpha -= p.decay;

      if (p.alpha <= 0) {
        this.particles.splice(i, 1);
        continue;
      }

      this.ctx.save();
      this.ctx.globalAlpha = p.alpha;
      this.ctx.fillStyle = p.color;
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.restore();
    }

    this.animFrameId = requestAnimationFrame(() => this.animate());
  }
}

window.fireworks = new FireworksEngine();

/* ----------------------------------------------------------
   2. REPRODUCTOR DE MÚSICA ROMÁNTICA
   ---------------------------------------------------------- */
class RomanticMusicPlayer {
  constructor() {
    this.audio = document.getElementById('bg-music-audio');
    this.playBtn = document.getElementById('music-toggle-btn');
    this.vinyl = document.getElementById('vinyl-disc');
    this.songTitle = document.getElementById('player-song-title');
    this.songSubtitle = document.querySelector('.player-subtitle');
    
    this.isPlaying = false;
    this.isSynthesized = false;
    this.audioUnavailable = false;
    this.synthCtx = null;
    this.synthTimer = null;

    this.init();
  }

  init() {
    if (this.playBtn) {
      this.playBtn.addEventListener('click', () => this.togglePlay());
    }

    if (this.audio) {
      this.audio.addEventListener('play', () => this.setPlayingState(true, false));
      this.audio.addEventListener('pause', () => {
        if (!this.isSynthesized) this.setPlayingState(false);
      });
      this.audio.addEventListener('ended', () => this.setPlayingState(false));
      this.audio.addEventListener('error', () => {
        this.audioUnavailable = true;
      });
      if (this.audio.error) {
        this.audioUnavailable = true;
      }
    }
  }

  togglePlay() {
    if (this.isPlaying) {
      this.pause();
    } else {
      this.play();
    }
  }

  play() {
    const canTryAudio = this.audio &&
      !this.audioUnavailable &&
      this.audio.src &&
      !this.audio.src.endsWith('#') &&
      this.audio.networkState !== HTMLMediaElement.NETWORK_NO_SOURCE;

    if (canTryAudio) {
      const playPromise = this.audio.play();
      if (playPromise !== undefined) {
        playPromise.then(() => {
          this.setPlayingState(true, false);
        }).catch(() => {
          this.audioUnavailable = true;
          this.startSynthesizerMelody();
        });
      }
    } else {
      this.startSynthesizerMelody();
    }
  }

  pause() {
    if (this.audio && !this.audio.paused) {
      this.audio.pause();
    }
    this.stopSynthesizerMelody();
    this.setPlayingState(false);
  }

  setPlayingState(playing, synthesized = this.isSynthesized) {
    this.isPlaying = playing;
    if (this.playBtn) {
      this.playBtn.innerHTML = playing ? '❚❚' : '▶';
      this.playBtn.setAttribute('aria-label', playing ? 'Pausar música' : 'Reproducir música');
      this.playBtn.setAttribute('aria-pressed', String(playing));
    }
    if (this.songSubtitle) {
      if (!playing) {
        this.songSubtitle.textContent = 'Toca para escuchar 🎵';
      } else if (synthesized) {
        this.songSubtitle.textContent = 'Melodía de piano activa 🎹';
      } else {
        this.songSubtitle.textContent = 'Reproduciendo... 🎶';
      }
    }
    if (this.vinyl) {
      if (playing) {
        this.vinyl.classList.add('playing');
      } else {
        this.vinyl.classList.remove('playing');
      }
    }
  }

  startSynthesizerMelody() {
    this.isSynthesized = true;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) {
      this.setPlayingState(false);
      return;
    }
    if (!this.synthCtx) {
      this.synthCtx = new AudioContext();
    }
    if (this.synthCtx.state === 'suspended') {
      this.synthCtx.resume();
    }

    this.setPlayingState(true, true);

    const chords = [
      [261.63, 329.63, 392.00, 523.25], // Do mayor
      [220.00, 261.63, 329.63, 440.00], // La menor
      [174.61, 220.00, 261.63, 349.23], // Fa mayor
      [196.00, 246.94, 293.66, 392.00]  // Sol mayor
    ];

    let chordIdx = 0;
    let noteIdx = 0;

    const playTone = (freq) => {
      if (!this.synthCtx || !this.isSynthesized) return;
      try {
        const osc = this.synthCtx.createOscillator();
        const gain = this.synthCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, this.synthCtx.currentTime);

        gain.gain.setValueAtTime(0.001, this.synthCtx.currentTime);
        gain.gain.linearRampToValueAtTime(0.12, this.synthCtx.currentTime + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, this.synthCtx.currentTime + 1.2);

        osc.connect(gain);
        gain.connect(this.synthCtx.destination);
        osc.start();
        osc.stop(this.synthCtx.currentTime + 1.25);
      } catch (err) {}
    };

    if (this.synthTimer) clearInterval(this.synthTimer);
    this.synthTimer = setInterval(() => {
      if (!this.isSynthesized) return;
      const currentChord = chords[chordIdx];
      const freq = currentChord[noteIdx];
      playTone(freq);

      noteIdx++;
      if (noteIdx >= currentChord.length) {
        noteIdx = 0;
        chordIdx = (chordIdx + 1) % chords.length;
      }
    }, 450);
  }

  stopSynthesizerMelody() {
    this.isSynthesized = false;
    if (this.synthTimer) {
      clearInterval(this.synthTimer);
      this.synthTimer = null;
    }
  }
}

/* ----------------------------------------------------------
   3. INICIALIZACIÓN GENERAL, CONTADOR, SOBRES Y DIARIO
   ---------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  window.romanticPlayer = new RomanticMusicPlayer();

  // A. Nieve Suave de Fondo
  const snowCanvas = document.getElementById('snow-canvas');
  if (snowCanvas) {
    const ctx = snowCanvas.getContext('2d');
    let width = snowCanvas.width = window.innerWidth;
    let height = snowCanvas.height = window.innerHeight;

    window.addEventListener('resize', () => {
      width = snowCanvas.width = window.innerWidth;
      height = snowCanvas.height = window.innerHeight;
    });

    const snowflakes = [];
    const count = 45;

    for (let i = 0; i < count; i++) {
      snowflakes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 2.8 + 1,
        speed: Math.random() * 0.9 + 0.4,
        drift: (Math.random() - 0.5) * 0.5,
        opacity: Math.random() * 0.6 + 0.2
      });
    }

    function animateSnow() {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < count; i++) {
        const sf = snowflakes[i];
        sf.y += sf.speed;
        sf.x += sf.drift;

        if (sf.y > height) {
          sf.y = -5;
          sf.x = Math.random() * width;
        }
        if (sf.x > width) sf.x = 0;
        if (sf.x < 0) sf.x = width;

        ctx.fillStyle = `rgba(255, 255, 255, ${sf.opacity})`;
        ctx.beginPath();
        ctx.arc(sf.x, sf.y, sf.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      requestAnimationFrame(animateSnow);
    }

    animateSnow();
  }

  // B. Cuenta Regresiva para Nochebuena
  const daysEl = document.getElementById('count-days');
  const hoursEl = document.getElementById('count-hours');
  const minsEl = document.getElementById('count-mins');
  const secsEl = document.getElementById('count-secs');
  const fireworksBtn = document.getElementById('btn-test-fireworks');

  const now = new Date();
  let targetYear = now.getFullYear();
  let targetDate = new Date(targetYear, 11, 24, 0, 0, 0);

  if (now.getTime() > new Date(targetYear, 11, 25, 0, 0, 0).getTime()) {
    targetYear++;
    targetDate = new Date(targetYear, 11, 24, 0, 0, 0);
  }

  let triggeredMidnight = false;

  function updateCountdown() {
    const current = new Date().getTime();
    const distance = targetDate.getTime() - current;

    if (distance <= 0) {
      if (daysEl) daysEl.innerText = "00";
      if (hoursEl) hoursEl.innerText = "00";
      if (minsEl) minsEl.innerText = "00";
      if (secsEl) secsEl.innerText = "00";

      if (!triggeredMidnight) {
        triggeredMidnight = true;
        if (window.fireworks) {
          window.fireworks.start(25);
        }
      }
      return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    if (daysEl) daysEl.innerText = String(days).padStart(2, '0');
    if (hoursEl) hoursEl.innerText = String(hours).padStart(2, '0');
    if (minsEl) minsEl.innerText = String(minutes).padStart(2, '0');
    if (secsEl) secsEl.innerText = String(seconds).padStart(2, '0');
  }

  setInterval(updateCountdown, 1000);
  updateCountdown();

  if (fireworksBtn) {
    fireworksBtn.addEventListener('click', () => {
      if (window.fireworks) {
        window.fireworks.start(14);
      }
    });
  }

  // Helper visual para tarjetas/sobres bloqueados
  function shakeLockedElement(el) {
    if (!el) return;
    el.classList.remove('lock-shake');
    void el.offsetWidth;
    el.classList.add('lock-shake');
  }

  // ==========================================================
  // SISTEMA DE ROLES (VER vs CRUD), PERSISTENCIA Y LOGIN
  // ==========================================================
  const CRUD_STORAGE_KEY = 'navidad_crud_data_v1';
  const ROLE_STORAGE_KEY = 'navidad_role_session_v1';
  const DEFAULT_AUTH_CONFIG = Object.assign(
    { viewerPass: 'irisu2026', adminPass: 'charmin2026' },
    window.NAVIDAD_AUTH_OVERRIDES || {}
  );

  function loadCrudState() {
    try {
      const raw = localStorage.getItem(CRUD_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return Object.assign(
          {
            updatedCards: {},
            deletedIds: [],
            createdCards: [],
            envelopes: {},
            finalLetter: null,
            music: null,
            authConfig: null
          },
          parsed
        );
      }
    } catch (err) {}
    return {
      updatedCards: {},
      deletedIds: [],
      createdCards: [],
      envelopes: {},
      finalLetter: null,
      music: null,
      authConfig: null
    };
  }

  let crudState = loadCrudState();

  function saveCrudState() {
    try {
      localStorage.setItem(CRUD_STORAGE_KEY, JSON.stringify(crudState));
      return true;
    } catch (err) {
      alert('No se pudo guardar en el navegador (espacio lleno). Usa rutas de archivo en assets/ o fotos más ligeras.');
      return false;
    }
  }

  function getAuthConfig() {
    return Object.assign({}, DEFAULT_AUTH_CONFIG, crudState.authConfig || {});
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function assignDeterministicCardIds() {
    document.querySelectorAll('.journal-section').forEach(section => {
      const secId = section.id || 'sec';
      const cards = section.querySelectorAll('.polaroid-flip-card');
      cards.forEach((card, idx) => {
        if (!card.dataset.crudId) {
          card.dataset.crudId = `${secId}-card-${idx}`;
        }
      });
    });
    document.querySelectorAll('.static-memories-row .polaroid-face').forEach((card, idx) => {
      if (!card.dataset.crudId) {
        card.dataset.crudId = `static-card-${idx}`;
      }
    });
  }

  function buildFlipCardElement(data) {
    const card = document.createElement('div');
    card.className = 'polaroid-flip-card';
    card.dataset.crudId = data.id;
    card.dataset.unlockDay = String(data.unlockDay || 24);
    card.innerHTML = `
      <div class="polaroid-inner">
        <div class="polaroid-face polaroid-front">
          <div class="card-tools">
            <button class="tool-btn tool-zoom" title="Ampliar">🔍</button>
          </div>
          <div class="polaroid-photo-wrapper">
            <img src="${escapeHtml(data.img)}" alt="${escapeHtml(data.caption)}" class="polaroid-img">
          </div>
          <p class="polaroid-caption">${escapeHtml(data.caption)}</p>
          <div class="card-hint-flip">🔄 Toca para girar la foto</div>
        </div>
        <div class="polaroid-face polaroid-back">
          <div class="back-header">
            <span class="back-date">${escapeHtml(data.backDate || '📅 Recuerdo Especial')}</span>
            <span class="back-stamp">${escapeHtml(data.backStamp || '❤️')}</span>
          </div>
          <p class="back-note-text">${escapeHtml(data.backNote || '')}</p>
          <div class="back-signature">${escapeHtml(data.backSignature || 'Te amo infinito ❤️')}</div>
        </div>
      </div>
    `;
    return card;
  }

  function applyCardUpdateToDom(cardEl, upd) {
    if (!cardEl || !upd) return;
    if (upd.unlockDay) cardEl.dataset.unlockDay = String(upd.unlockDay);
    const img = cardEl.querySelector('.polaroid-img');
    const caption = cardEl.querySelector('.polaroid-caption');
    if (img && upd.img) {
      img.src = upd.img;
      if (upd.caption) img.alt = upd.caption;
    }
    if (caption && upd.caption !== undefined) caption.textContent = upd.caption;

    if (cardEl.classList.contains('polaroid-flip-card')) {
      const bDate = cardEl.querySelector('.back-date');
      const bStamp = cardEl.querySelector('.back-stamp');
      const bNote = cardEl.querySelector('.back-note-text');
      const bSig = cardEl.querySelector('.back-signature');
      if (bDate && upd.backDate !== undefined) bDate.textContent = upd.backDate;
      if (bStamp && upd.backStamp !== undefined) bStamp.textContent = upd.backStamp;
      if (bNote && upd.backNote !== undefined) bNote.textContent = upd.backNote;
      if (bSig && upd.backSignature !== undefined) bSig.textContent = upd.backSignature;
    } else {
      const sub = cardEl.querySelector('.polaroid-note-sub');
      if (sub && upd.subtext !== undefined) sub.textContent = upd.subtext;
    }
  }

  function applyCrudStateToDom() {
    assignDeterministicCardIds();

    if (Array.isArray(crudState.deletedIds)) {
      crudState.deletedIds.forEach(id => {
        const el = document.querySelector(`[data-crud-id="${id}"], #${CSS.escape(id)}`);
        if (el) el.remove();
      });
    }

    if (Array.isArray(crudState.createdCards)) {
      crudState.createdCards.forEach(item => {
        if ((crudState.deletedIds || []).includes(item.id)) return;
        if (document.querySelector(`[data-crud-id="${item.id}"]`)) return;
        const grid = document.querySelector(`#${item.sectionId} .cards-grid`);
        if (grid) {
          grid.appendChild(buildFlipCardElement(item));
        }
      });
    }

    if (crudState.updatedCards) {
      Object.entries(crudState.updatedCards).forEach(([id, upd]) => {
        const el = document.querySelector(`[data-crud-id="${id}"]`);
        applyCardUpdateToDom(el, upd);
      });
    }

    if (crudState.envelopes) {
      Object.entries(crudState.envelopes).forEach(([envId, envData]) => {
        const env = document.getElementById(envId);
        if (!env) return;
        if (envData.unlockDay) env.dataset.unlockDay = String(envData.unlockDay);
        const tag = env.querySelector('.envelope-tag');
        const txt = env.querySelector('.envelope-letter-text');
        const video = env.querySelector('video');
        if (tag && envData.tag !== undefined) tag.textContent = envData.tag;
        if (txt && envData.text !== undefined) txt.textContent = envData.text;
        if (video && envData.videoSrc) {
          const source = video.querySelector('source');
          if (source) {
            source.src = envData.videoSrc;
          } else {
            video.src = envData.videoSrc;
          }
          video.load();
        }
      });
    }

    if (crudState.finalLetter) {
      const fl = crudState.finalLetter;
      const trigger = document.getElementById('sealed-envelope-trigger');
      if (trigger) {
        if (fl.unlockDay !== undefined) trigger.dataset.unlockDay = String(fl.unlockDay);
        if (fl.unlockHour !== undefined) trigger.dataset.unlockHour = String(fl.unlockHour);
        if (fl.unlockMinute !== undefined) trigger.dataset.unlockMinute = String(fl.unlockMinute);
      }
      const sal = document.querySelector('.letter-salutation');
      const rec = document.querySelector('.letter-recipient');
      const body = document.querySelector('.letter-body');
      const img = document.querySelector('.letter-couple-img');
      const cap = document.querySelector('.letter-photo-caption');
      const q = document.querySelector('.letter-question');
      const pBtn = document.getElementById('letter-promise-btn');
      const clo = document.querySelector('.letter-closing');
      if (sal && fl.salutation !== undefined) sal.textContent = fl.salutation;
      if (rec && fl.recipient !== undefined) rec.textContent = fl.recipient;
      if (body && fl.bodyText !== undefined) {
        body.innerHTML = fl.bodyText
          .split(/\n\s*\n/)
          .map(p => `<p style="font-family: var(--font-note); font-size: 1.15rem; line-height: 1.8; color: var(--text-main); margin-top: 14px;">${escapeHtml(p).replace(/\n/g, '<br>')}</p>`)
          .join('');
      }
      if (img && fl.photoSrc) img.src = fl.photoSrc;
      if (cap && fl.photoCaption !== undefined) cap.textContent = fl.photoCaption;
      if (q && fl.question !== undefined) q.textContent = fl.question;
      if (pBtn && fl.promiseBtn !== undefined) pBtn.textContent = fl.promiseBtn;
      if (clo && fl.closingText !== undefined) {
        clo.innerHTML = escapeHtml(fl.closingText).replace(/\n/g, '<br>');
      }
    }

    if (crudState.music) {
      const titleEl = document.getElementById('player-song-title');
      const audioEl = document.getElementById('bg-music-audio');
      if (titleEl && crudState.music.title !== undefined) {
        titleEl.textContent = crudState.music.title;
      }
      if (audioEl && crudState.music.src) {
        audioEl.src = crudState.music.src;
        if (window.romanticPlayer) window.romanticPlayer.audioUnavailable = false;
      }
    }
  }

  applyCrudStateToDom();

  // C, D, E, F con delegación de eventos para soportar tarjetas creadas dinámicamente
  const scrapbook = document.querySelector('.scrapbook-container');
  const lightboxModal = document.getElementById('lightbox-modal');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');
  const sealedEnvelopeBox = document.getElementById('sealed-envelope-trigger');
  const letterModal = document.getElementById('letter-modal-overlay');
  const letterCloseBtn = document.getElementById('letter-close-btn');
  const promiseBtn = document.getElementById('letter-promise-btn');

  if (scrapbook) {
    scrapbook.addEventListener('click', (e) => {
      if (e.target.closest('.crud-inline-tools')) return;

      const zoomBtn = e.target.closest('.tool-zoom');
      if (zoomBtn) {
        e.stopPropagation();
        const card = zoomBtn.closest('.polaroid-flip-card');
        if (!card || card.classList.contains('is-locked')) return;
        const img = card.querySelector('.polaroid-img');
        const caption = card.querySelector('.polaroid-caption');
        if (lightboxModal && img && lightboxImg) {
          lightboxImg.src = img.src;
          if (lightboxCaption && caption) {
            lightboxCaption.innerText = caption.innerText;
          }
          lightboxModal.classList.add('active');
        }
        return;
      }

      const envCard = e.target.closest('.envelope-card');
      if (envCard) {
        if (envCard.classList.contains('is-locked')) {
          shakeLockedElement(envCard);
          return;
        }
        if (e.target.closest('video')) return;
        const willOpen = !envCard.classList.contains('is-open');
        envCard.classList.toggle('is-open', willOpen);
        if (!willOpen) {
          const video = envCard.querySelector('video');
          if (video && !video.paused) video.pause();
        }
        return;
      }

      const flipCard = e.target.closest('.polaroid-flip-card');
      if (flipCard) {
        if (flipCard.classList.contains('is-locked')) {
          shakeLockedElement(flipCard);
          return;
        }
        flipCard.classList.toggle('is-flipped');
        return;
      }

      const staticCard = e.target.closest('.static-memories-row .polaroid-face');
      if (staticCard && staticCard.classList.contains('is-locked')) {
        shakeLockedElement(staticCard);
        return;
      }

      const sealedTrigger = e.target.closest('#sealed-envelope-trigger');
      if (sealedTrigger && letterModal) {
        if (sealedTrigger.classList.contains('is-locked')) {
          shakeLockedElement(sealedTrigger);
          return;
        }
        burstHearts(sealedTrigger);
        setTimeout(() => {
          letterModal.classList.add('active');
        }, 400);
      }
    });

    scrapbook.addEventListener(
      'play',
      (e) => {
        const activeVideo = e.target.closest('.envelope-letter-video');
        if (!activeVideo) return;
        document.querySelectorAll('.envelope-letter-video').forEach(other => {
          if (other !== activeVideo && !other.paused) {
            other.pause();
          }
        });
      },
      true
    );
  }

  if (lightboxClose && lightboxModal) {
    lightboxClose.addEventListener('click', () => {
      lightboxModal.classList.remove('active');
    });
    lightboxModal.addEventListener('click', (e) => {
      if (e.target === lightboxModal) {
        lightboxModal.classList.remove('active');
      }
    });
  }

  // G. Bloqueo Diario de Adviento (1 al 24 de Diciembre; última carta a las 23:30)
  const ADVENT_YEAR = 2026;
  const urlParams = new URLSearchParams(window.location.search);
  const customDateParam = urlParams.get('fecha');
  let customTimeOffset = 0;
  let currentRole = null;
  let isSimulatingViewer = false;

  if (customDateParam) {
    const parsed = new Date(customDateParam);
    if (!Number.isNaN(parsed.getTime())) {
      customTimeOffset = parsed.getTime() - Date.now();
    }
  }

  function getAdventNow() {
    return new Date(Date.now() + customTimeOffset);
  }

  function formatRemaining(ms) {
    const totalSecs = Math.max(0, Math.floor(ms / 1000));
    const hrs = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function updateAdventLocks() {
    const currentNow = getAdventNow();
    const bypassForAdmin = currentRole === 'admin' && !isSimulatingViewer;
    const lockItems = document.querySelectorAll('[data-unlock-day]');

    lockItems.forEach(item => {
      const day = Number(item.dataset.unlockDay);
      const hour = Number(item.dataset.unlockHour || 0);
      const minute = Number(item.dataset.unlockMinute || 0);
      const unlockDate = new Date(ADVENT_YEAR, 11, day, hour, minute, 0);
      const isUnlocked = bypassForAdmin || currentNow.getTime() >= unlockDate.getTime();

      if (item.classList.contains('envelope-card')) {
        const seal = item.querySelector('.envelope-seal-btn');
        const pocket = item.querySelector('.envelope-pocket');
        let badge = pocket ? pocket.querySelector('.envelope-lock-badge') : null;

        if (!isUnlocked) {
          item.classList.add('is-locked');
          item.classList.remove('is-open');
          const video = item.querySelector('video');
          if (video && !video.paused) video.pause();

          if (seal) {
            if (!seal.dataset.origIcon) seal.dataset.origIcon = seal.textContent;
            seal.textContent = '🔒';
          }
          if (pocket) {
            if (!badge) {
              badge = document.createElement('span');
              badge.className = 'envelope-lock-badge';
              pocket.appendChild(badge);
            }
            badge.textContent = `🔒 Disponible el ${day} de Dic`;
          }
        } else {
          item.classList.remove('is-locked');
          if (seal && seal.dataset.origIcon) {
            seal.textContent = seal.dataset.origIcon;
          }
          if (badge) badge.remove();
        }
      } else if (item.classList.contains('polaroid-flip-card') || item.classList.contains('polaroid-face')) {
        const targetHost = item.classList.contains('polaroid-flip-card')
          ? item.querySelector('.polaroid-front')
          : item;
        if (!targetHost) return;

        let overlay = targetHost.querySelector('.card-lock-overlay');
        if (!isUnlocked) {
          item.classList.add('is-locked');
          item.classList.remove('is-flipped');
          if (!overlay) {
            overlay = document.createElement('div');
            overlay.className = 'card-lock-overlay';
            targetHost.appendChild(overlay);
          }
          overlay.innerHTML = `
            <div class="card-lock-icon">🎁🔒</div>
            <div class="card-lock-day">${day} de Diciembre</div>
            <div class="card-lock-msg">Esta sorpresa se abrirá el ${day} de diciembre ✨</div>
          `;
        } else {
          item.classList.remove('is-locked');
          if (overlay) overlay.remove();
        }
      } else if (item.id === 'sealed-envelope-trigger') {
        const waxSeal = item.querySelector('.wax-seal');
        const instr = item.querySelector('.open-letter-instruction');
        let countdownBadge = item.querySelector('.final-lock-countdown');

        if (!isUnlocked) {
          item.classList.add('is-locked');
          if (waxSeal) {
            if (!waxSeal.dataset.origIcon) waxSeal.dataset.origIcon = waxSeal.textContent.trim();
            waxSeal.textContent = '🔒';
          }
          if (instr) {
            if (!instr.dataset.origText) instr.dataset.origText = instr.textContent;
            const timeLabel = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
            instr.textContent = `🔒 Esta carta final se abrirá el ${day} de diciembre a las ${timeLabel}`;
          }

          const diffMs = unlockDate.getTime() - currentNow.getTime();
          const isSameDay =
            currentNow.getFullYear() === ADVENT_YEAR &&
            currentNow.getMonth() === 11 &&
            currentNow.getDate() === day;

          if (isSameDay && diffMs > 0) {
            if (!countdownBadge) {
              countdownBadge = document.createElement('div');
              countdownBadge.className = 'final-lock-countdown';
              item.appendChild(countdownBadge);
            }
            countdownBadge.textContent = `⏳ Faltan ${formatRemaining(diffMs)} para desbloquear`;
          } else if (countdownBadge) {
            countdownBadge.remove();
          }
        } else {
          item.classList.remove('is-locked');
          if (waxSeal && waxSeal.dataset.origIcon) {
            waxSeal.textContent = waxSeal.dataset.origIcon;
          }
          if (instr && instr.dataset.origText) {
            instr.textContent = instr.dataset.origText;
          }
          if (countdownBadge) countdownBadge.remove();
        }
      }
    });
  }

  // ==========================================================
  // H. CONTROLES CRUD EN LINEA & MODAL DE EDICIÓN (SOLO ADMIN)
  // ==========================================================
  const crudModalOverlay = document.getElementById('crud-modal-overlay');
  const crudModalTitle = document.getElementById('crud-modal-title');
  const crudModalBody = document.getElementById('crud-modal-body');
  const crudModalClose = document.getElementById('crud-modal-close');

  function removeInlineCrudTools() {
    document.querySelectorAll('.crud-inline-tools, .crud-day-tag').forEach(el => el.remove());
  }

  function injectInlineCrudTools() {
    removeInlineCrudTools();
    if (currentRole !== 'admin' || isSimulatingViewer) return;

    document.querySelectorAll('.polaroid-flip-card').forEach(card => {
      const front = card.querySelector('.polaroid-front');
      if (!front) return;
      const tools = document.createElement('div');
      tools.className = 'crud-inline-tools';
      tools.innerHTML = `
        <button type="button" class="crud-icon-btn" data-action="edit-card" title="Editar tarjeta">✏️</button>
        <button type="button" class="crud-icon-btn" data-action="delete-card" title="Eliminar tarjeta">🗑️</button>
      `;
      front.appendChild(tools);

      const dayTag = document.createElement('span');
      dayTag.className = 'crud-day-tag';
      dayTag.textContent = `Día ${card.dataset.unlockDay || '?'}`;
      front.appendChild(dayTag);
    });

    document.querySelectorAll('.static-memories-row .polaroid-face').forEach(card => {
      const tools = document.createElement('div');
      tools.className = 'crud-inline-tools';
      tools.innerHTML = `
        <button type="button" class="crud-icon-btn" data-action="edit-static" title="Editar foto">✏️</button>
        <button type="button" class="crud-icon-btn" data-action="delete-static" title="Eliminar foto">🗑️</button>
      `;
      card.appendChild(tools);

      const dayTag = document.createElement('span');
      dayTag.className = 'crud-day-tag';
      dayTag.textContent = `Día ${card.dataset.unlockDay || '?'}`;
      card.appendChild(dayTag);
    });

    document.querySelectorAll('.envelope-card').forEach(env => {
      const wrap = env.querySelector('.envelope-wrapper');
      if (!wrap) return;
      const tools = document.createElement('div');
      tools.className = 'crud-inline-tools';
      tools.innerHTML = `
        <button type="button" class="crud-icon-btn" data-action="edit-envelope" title="Editar sobre y video">✏️</button>
      `;
      wrap.appendChild(tools);

      const dayTag = document.createElement('span');
      dayTag.className = 'crud-day-tag';
      dayTag.textContent = `Día ${env.dataset.unlockDay || '?'}`;
      wrap.appendChild(dayTag);
    });
  }

  function resizeImageFileToDataUrl(file, maxSize = 1200) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          let w = img.width;
          let h = img.height;
          if (w > maxSize || h > maxSize) {
            if (w >= h) {
              h = Math.round((h * maxSize) / w);
              w = maxSize;
            } else {
              w = Math.round((w * maxSize) / h);
              h = maxSize;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', 0.85));
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function openCrudModal(title, htmlContent, onMount) {
    if (!crudModalOverlay || !crudModalTitle || !crudModalBody) return;
    crudModalTitle.textContent = title;
    crudModalBody.innerHTML = htmlContent;
    crudModalOverlay.classList.add('active');
    if (typeof onMount === 'function') onMount(crudModalBody);
  }

  function closeCrudModal() {
    if (crudModalOverlay) crudModalOverlay.classList.remove('active');
  }

  if (crudModalClose && crudModalOverlay) {
    crudModalClose.addEventListener('click', closeCrudModal);
    crudModalOverlay.addEventListener('click', (e) => {
      if (e.target === crudModalOverlay) closeCrudModal();
    });
  }

  function openCardFormModal(mode, targetCard = null) {
    const isEdit = mode === 'edit';
    const isStatic = targetCard && !targetCard.classList.contains('polaroid-flip-card');
    const currentId = targetCard ? targetCard.dataset.crudId : `custom-${Date.now()}`;
    const currentImg = targetCard ? (targetCard.querySelector('.polaroid-img')?.getAttribute('src') || '') : '';
    const currentCaption = targetCard ? (targetCard.querySelector('.polaroid-caption')?.textContent || '') : '';
    const currentDay = targetCard ? (targetCard.dataset.unlockDay || '1') : '24';

    const currentSub = isStatic ? (targetCard.querySelector('.polaroid-note-sub')?.textContent?.trim() || '') : '';
    const currentBackDate = targetCard && !isStatic ? (targetCard.querySelector('.back-date')?.textContent || '📅 Recuerdo Especial') : '📅 Recuerdo Especial';
    const currentBackStamp = targetCard && !isStatic ? (targetCard.querySelector('.back-stamp')?.textContent || '❤️') : '❤️';
    const currentBackNote = targetCard && !isStatic ? (targetCard.querySelector('.back-note-text')?.textContent?.trim() || '') : '';
    const currentBackSig = targetCard && !isStatic ? (targetCard.querySelector('.back-signature')?.textContent || 'Te amo infinito ❤️') : 'Te amo infinito ❤️';

    const chapterOptions = `
      <option value="seccion-diversion">Capítulo I - Diversión</option>
      <option value="seccion-entusiasmo">Capítulo II - Entusiasmo</option>
      <option value="seccion-dormir">Capítulo III - Dormir</option>
      <option value="seccion-escuela">Capítulo IV - Escuela</option>
      <option value="seccion-salidas">Capítulo V - Salidas</option>
      <option value="seccion-perritas">Capítulo VI - Perritas</option>
    `;

    openCrudModal(isEdit ? '✏️ Editar Recuerdo' : '➕ Nueva Tarjeta Polaroid', `
      <form class="crud-form" id="crud-card-form">
        ${!isEdit ? `
          <div class="crud-field">
            <label for="f-section">Capítulo donde se agregará</label>
            <select id="f-section">${chapterOptions}</select>
          </div>
        ` : ''}
        <div class="crud-field">
          <label for="f-img-file">Subir foto desde tu dispositivo (opcional)</label>
          <input type="file" id="f-img-file" accept="image/*">
        </div>
        <div class="crud-field">
          <label for="f-img-src">O ruta de la foto</label>
          <input type="text" id="f-img-src" value="${escapeHtml(currentImg)}" placeholder="assets/img/diversion/foto.jpg" required>
        </div>
        <div class="crud-row-2">
          <div class="crud-field">
            <label for="f-caption">Título emotivo</label>
            <input type="text" id="f-caption" value="${escapeHtml(currentCaption)}" required>
          </div>
          <div class="crud-field">
            <label for="f-day">Día de desbloqueo (1 - 24 dic)</label>
            <input type="number" id="f-day" min="1" max="24" value="${escapeHtml(currentDay)}" required>
          </div>
        </div>
        ${isStatic ? `
          <div class="crud-field">
            <label for="f-subtext">Subtítulo romántico</label>
            <textarea id="f-subtext">${escapeHtml(currentSub)}</textarea>
          </div>
        ` : `
          <div class="crud-row-2">
            <div class="crud-field">
              <label for="f-back-date">Etiqueta del reverso</label>
              <input type="text" id="f-back-date" value="${escapeHtml(currentBackDate)}">
            </div>
            <div class="crud-field">
              <label for="f-back-stamp">Emoji del sello</label>
              <input type="text" id="f-back-stamp" value="${escapeHtml(currentBackStamp)}">
            </div>
          </div>
          <div class="crud-field">
            <label for="f-back-note">Texto de la cartita (reverso)</label>
            <textarea id="f-back-note">${escapeHtml(currentBackNote)}</textarea>
          </div>
          <div class="crud-field">
            <label for="f-back-sig">Firma</label>
            <input type="text" id="f-back-sig" value="${escapeHtml(currentBackSig)}">
          </div>
        `}
        <div class="crud-form-actions">
          <button type="button" class="crud-btn" id="crud-cancel-btn">Cancelar</button>
          <button type="submit" class="crud-btn crud-btn-primary">Guardar cambios</button>
        </div>
      </form>
    `, (root) => {
      const fileInput = root.querySelector('#f-img-file');
      const srcInput = root.querySelector('#f-img-src');
      root.querySelector('#crud-cancel-btn').addEventListener('click', closeCrudModal);
      fileInput.addEventListener('change', async () => {
        const file = fileInput.files && fileInput.files[0];
        if (!file) return;
        try {
          srcInput.value = await resizeImageFileToDataUrl(file);
        } catch (err) {
          alert('No se pudo leer la imagen seleccionada.');
        }
      });

      root.querySelector('#crud-card-form').addEventListener('submit', (ev) => {
        ev.preventDefault();
        const dayVal = Math.min(24, Math.max(1, Number(root.querySelector('#f-day').value) || 1));
        const payload = {
          img: srcInput.value.trim(),
          caption: root.querySelector('#f-caption').value.trim(),
          unlockDay: dayVal
        };
        if (isStatic) {
          payload.subtext = root.querySelector('#f-subtext').value.trim();
        } else {
          payload.backDate = root.querySelector('#f-back-date').value.trim();
          payload.backStamp = root.querySelector('#f-back-stamp').value.trim();
          payload.backNote = root.querySelector('#f-back-note').value.trim();
          payload.backSignature = root.querySelector('#f-back-sig').value.trim();
        }

        if (isEdit) {
          const customIdx = (crudState.createdCards || []).findIndex(c => c.id === currentId);
          if (customIdx >= 0) {
            crudState.createdCards[customIdx] = Object.assign({}, crudState.createdCards[customIdx], payload);
          } else {
            crudState.updatedCards[currentId] = payload;
          }
          if (saveCrudState()) {
            applyCardUpdateToDom(targetCard, payload);
            injectInlineCrudTools();
            updateAdventLocks();
            closeCrudModal();
          }
        } else {
          const sectionId = root.querySelector('#f-section').value;
          const newItem = Object.assign({ id: currentId, sectionId }, payload);
          crudState.createdCards.push(newItem);
          if (saveCrudState()) {
            const grid = document.querySelector(`#${sectionId} .cards-grid`);
            if (grid) grid.appendChild(buildFlipCardElement(newItem));
            injectInlineCrudTools();
            updateAdventLocks();
            closeCrudModal();
          }
        }
      });
    });
  }

  function openEnvelopeModal(envEl) {
    const envId = envEl.id;
    const tagText = envEl.querySelector('.envelope-tag')?.textContent || '';
    const letterText = envEl.querySelector('.envelope-letter-text')?.textContent?.trim() || '';
    const videoSrc = envEl.querySelector('video source')?.getAttribute('src') || envEl.querySelector('video')?.getAttribute('src') || '';
    const unlockDay = envEl.dataset.unlockDay || '1';

    openCrudModal(`✉️ Editar ${envId}`, `
      <form class="crud-form" id="crud-env-form">
        <div class="crud-row-2">
          <div class="crud-field">
            <label for="e-tag">Título del sobre</label>
            <input type="text" id="e-tag" value="${escapeHtml(tagText)}" required>
          </div>
          <div class="crud-field">
            <label for="e-day">Día de desbloqueo (1 - 24)</label>
            <input type="number" id="e-day" min="1" max="24" value="${escapeHtml(unlockDay)}" required>
          </div>
        </div>
        <div class="crud-field">
          <label for="e-video-src">Ruta del video</label>
          <input type="text" id="e-video-src" value="${escapeHtml(videoSrc)}" required>
          <span class="crud-help-text">Ej: assets/videos/video1.MOV</span>
        </div>
        <div class="crud-field">
          <label for="e-text">Dedicatoria del sobre</label>
          <textarea id="e-text">${escapeHtml(letterText)}</textarea>
        </div>
        <div class="crud-form-actions">
          <button type="button" class="crud-btn" id="crud-cancel-btn">Cancelar</button>
          <button type="submit" class="crud-btn crud-btn-primary">Guardar sobre</button>
        </div>
      </form>
    `, (root) => {
      root.querySelector('#crud-cancel-btn').addEventListener('click', closeCrudModal);
      root.querySelector('#crud-env-form').addEventListener('submit', (ev) => {
        ev.preventDefault();
        const data = {
          tag: root.querySelector('#e-tag').value.trim(),
          unlockDay: Math.min(24, Math.max(1, Number(root.querySelector('#e-day').value) || 1)),
          videoSrc: root.querySelector('#e-video-src').value.trim(),
          text: root.querySelector('#e-text').value.trim()
        };
        crudState.envelopes[envId] = data;
        if (saveCrudState()) {
          applyCrudStateToDom();
          injectInlineCrudTools();
          updateAdventLocks();
          closeCrudModal();
        }
      });
    });
  }

  function openFinalLetterModal() {
    const trigger = document.getElementById('sealed-envelope-trigger');
    const sal = document.querySelector('.letter-salutation')?.textContent || '';
    const rec = document.querySelector('.letter-recipient')?.textContent || '';
    const paragraphs = Array.from(document.querySelectorAll('.letter-body p'))
      .map(p => p.innerHTML.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '').trim())
      .join('\n\n');
    const photoSrc = document.querySelector('.letter-couple-img')?.getAttribute('src') || '';
    const photoCap = document.querySelector('.letter-photo-caption')?.textContent || '';
    const question = document.querySelector('.letter-question')?.textContent || '';
    const promiseText = document.getElementById('letter-promise-btn')?.textContent?.trim() || '';
    const closingText = (document.querySelector('.letter-closing')?.innerHTML || '')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<[^>]+>/g, '')
      .trim();
    const uDay = trigger?.dataset.unlockDay || '24';
    const uHour = trigger?.dataset.unlockHour || '23';
    const uMin = trigger?.dataset.unlockMinute || '30';

    openCrudModal('✉️ Editar Carta Final', `
      <form class="crud-form" id="crud-final-form">
        <div class="crud-row-2">
          <div class="crud-field">
            <label for="fl-sal">Saludo inicial</label>
            <input type="text" id="fl-sal" value="${escapeHtml(sal)}">
          </div>
          <div class="crud-field">
            <label for="fl-rec">Destinataria</label>
            <input type="text" id="fl-rec" value="${escapeHtml(rec)}">
          </div>
        </div>
        <div class="crud-field">
          <label for="fl-body">Poema / Carta (separa estrofas con línea vacía)</label>
          <textarea id="fl-body" style="min-height:130px;">${escapeHtml(paragraphs)}</textarea>
        </div>
        <div class="crud-field">
          <label for="fl-photo-file">Subir foto de pareja (opcional)</label>
          <input type="file" id="fl-photo-file" accept="image/*">
        </div>
        <div class="crud-row-2">
          <div class="crud-field">
            <label for="fl-photo-src">Ruta de la foto de pareja</label>
            <input type="text" id="fl-photo-src" value="${escapeHtml(photoSrc)}">
          </div>
          <div class="crud-field">
            <label for="fl-photo-cap">Pie de foto</label>
            <input type="text" id="fl-photo-cap" value="${escapeHtml(photoCap)}">
          </div>
        </div>
        <div class="crud-row-2">
          <div class="crud-field">
            <label for="fl-q">Pregunta final</label>
            <input type="text" id="fl-q" value="${escapeHtml(question)}">
          </div>
          <div class="crud-field">
            <label for="fl-pbtn">Texto del botón</label>
            <input type="text" id="fl-pbtn" value="${escapeHtml(promiseText)}">
          </div>
        </div>
        <div class="crud-field">
          <label for="fl-closing">Despedida</label>
          <textarea id="fl-closing" style="min-height:60px;">${escapeHtml(closingText)}</textarea>
        </div>
        <div class="crud-row-2">
          <div class="crud-field">
            <label for="fl-day">Día de diciembre</label>
            <input type="number" id="fl-day" min="1" max="24" value="${escapeHtml(uDay)}">
          </div>
          <div class="crud-field">
            <label for="fl-time">Hora de desbloqueo (HH:MM)</label>
            <input type="time" id="fl-time" value="${String(uHour).padStart(2, '0')}:${String(uMin).padStart(2, '0')}">
          </div>
        </div>
        <div class="crud-form-actions">
          <button type="button" class="crud-btn" id="crud-cancel-btn">Cancelar</button>
          <button type="submit" class="crud-btn crud-btn-primary">Guardar carta final</button>
        </div>
      </form>
    `, (root) => {
      const pFile = root.querySelector('#fl-photo-file');
      const pSrc = root.querySelector('#fl-photo-src');
      pFile.addEventListener('change', async () => {
        const f = pFile.files && pFile.files[0];
        if (!f) return;
        try {
          pSrc.value = await resizeImageFileToDataUrl(f);
        } catch (err) {}
      });
      root.querySelector('#crud-cancel-btn').addEventListener('click', closeCrudModal);
      root.querySelector('#crud-final-form').addEventListener('submit', (ev) => {
        ev.preventDefault();
        const timeParts = (root.querySelector('#fl-time').value || '23:30').split(':');
        crudState.finalLetter = {
          salutation: root.querySelector('#fl-sal').value.trim(),
          recipient: root.querySelector('#fl-rec').value.trim(),
          bodyText: root.querySelector('#fl-body').value.trim(),
          photoSrc: pSrc.value.trim(),
          photoCaption: root.querySelector('#fl-photo-cap').value.trim(),
          question: root.querySelector('#fl-q').value.trim(),
          promiseBtn: root.querySelector('#fl-pbtn').value.trim(),
          closingText: root.querySelector('#fl-closing').value.trim(),
          unlockDay: Math.min(24, Math.max(1, Number(root.querySelector('#fl-day').value) || 24)),
          unlockHour: Number(timeParts[0] || 23),
          unlockMinute: Number(timeParts[1] || 30)
        };
        if (saveCrudState()) {
          applyCrudStateToDom();
          updateAdventLocks();
          closeCrudModal();
        }
      });
    });
  }

  function openMusicModal() {
    const titleEl = document.getElementById('player-song-title');
    const audioEl = document.getElementById('bg-music-audio');
    openCrudModal('🎵 Editar Música de Fondo', `
      <form class="crud-form" id="crud-music-form">
        <div class="crud-field">
          <label for="m-title">Título visible de la canción</label>
          <input type="text" id="m-title" value="${escapeHtml(titleEl?.textContent || '')}" required>
        </div>
        <div class="crud-field">
          <label for="m-src">Ruta del archivo MP3</label>
          <input type="text" id="m-src" value="${escapeHtml(audioEl?.getAttribute('src') || 'assets/audio/cancion.mp3')}" required>
        </div>
        <div class="crud-form-actions">
          <button type="button" class="crud-btn" id="crud-cancel-btn">Cancelar</button>
          <button type="submit" class="crud-btn crud-btn-primary">Guardar</button>
        </div>
      </form>
    `, (root) => {
      root.querySelector('#crud-cancel-btn').addEventListener('click', closeCrudModal);
      root.querySelector('#crud-music-form').addEventListener('submit', (ev) => {
        ev.preventDefault();
        crudState.music = {
          title: root.querySelector('#m-title').value.trim(),
          src: root.querySelector('#m-src').value.trim()
        };
        if (saveCrudState()) {
          applyCrudStateToDom();
          closeCrudModal();
        }
      });
    });
  }

  function openSettingsModal() {
    const cfg = getAuthConfig();
    openCrudModal('⚙️ Claves de Acceso y Respaldo', `
      <form class="crud-form" id="crud-settings-form">
        <div class="crud-field">
          <label for="s-viewer-pass">Clave para Ella (Rol: Solo Ver)</label>
          <input type="text" id="s-viewer-pass" value="${escapeHtml(cfg.viewerPass)}" required>
        </div>
        <div class="crud-field">
          <label for="s-admin-pass">Tu Clave (Rol: CRUD / Creador)</label>
          <input type="text" id="s-admin-pass" value="${escapeHtml(cfg.adminPass)}" required>
          <span class="crud-help-text">Si cambias las claves aquí, descarga el HTML actualizado para que ella use la nueva clave.</span>
        </div>
        <div class="crud-form-actions" style="justify-content: space-between;">
          <button type="button" class="crud-btn crud-btn-danger" id="crud-reset-all-btn">🔄 Restaurar original</button>
          <div style="display:flex; gap:8px;">
            <button type="button" class="crud-btn" id="crud-cancel-btn">Cancelar</button>
            <button type="submit" class="crud-btn crud-btn-primary">Guardar claves</button>
          </div>
        </div>
      </form>
    `, (root) => {
      root.querySelector('#crud-cancel-btn').addEventListener('click', closeCrudModal);
      root.querySelector('#crud-reset-all-btn').addEventListener('click', () => {
        if (confirm('¿Seguro que quieres borrar todos los cambios hechos en el navegador y restaurar la página original?')) {
          localStorage.removeItem(CRUD_STORAGE_KEY);
          window.location.reload();
        }
      });
      root.querySelector('#crud-settings-form').addEventListener('submit', (ev) => {
        ev.preventDefault();
        const vPass = root.querySelector('#s-viewer-pass').value.trim();
        const aPass = root.querySelector('#s-admin-pass').value.trim();
        if (!vPass || !aPass || vPass === aPass) {
          alert('Las claves deben ser distintas y no estar vacías.');
          return;
        }
        crudState.authConfig = { viewerPass: vPass, adminPass: aPass };
        if (saveCrudState()) {
          closeCrudModal();
        }
      });
    });
  }

  function exportUpdatedHtml() {
    const clone = document.documentElement.cloneNode(true);
    const cloneBody = clone.querySelector('body');
    if (cloneBody) {
      cloneBody.className = 'auth-locked';
    }
    const cloneAuth = clone.querySelector('#auth-overlay');
    if (cloneAuth) cloneAuth.classList.add('active');

    clone.querySelectorAll('.crud-inline-tools, .crud-day-tag, .card-lock-overlay, .envelope-lock-badge, .final-lock-countdown, #navidad-auth-overrides-script').forEach(el => el.remove());
    clone.querySelectorAll('.is-locked, .is-open, .is-flipped, .active').forEach(el => {
      if (el.id !== 'auth-overlay') {
        el.classList.remove('is-locked', 'is-open', 'is-flipped', 'active');
      }
    });
    clone.querySelectorAll('[data-orig-icon]').forEach(el => {
      el.textContent = el.dataset.origIcon;
      delete el.dataset.origIcon;
    });
    clone.querySelectorAll('[data-orig-text]').forEach(el => {
      el.textContent = el.dataset.origText;
      delete el.dataset.origText;
    });

    const cfg = getAuthConfig();
    const mainScript = clone.querySelector('script[src="js/main.js"]');
    if (mainScript && mainScript.parentNode) {
      const overrideScript = document.createElement('script');
      overrideScript.id = 'navidad-auth-overrides-script';
      overrideScript.textContent = `window.NAVIDAD_AUTH_OVERRIDES = ${JSON.stringify(cfg)};`;
      mainScript.parentNode.insertBefore(overrideScript, mainScript);
    }

    const htmlOut = '<!DOCTYPE html>\n' + clone.outerHTML;
    const blob = new Blob([htmlOut], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'NAVIDAD CON MI PRINCESA.html';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  // Delegación de clics para botones inline (Editar / Eliminar) en modo CRUD
  if (scrapbook) {
    scrapbook.addEventListener('click', (e) => {
      const actionBtn = e.target.closest('[data-action]');
      if (!actionBtn || currentRole !== 'admin' || isSimulatingViewer) return;
      e.stopPropagation();

      const action = actionBtn.dataset.action;
      if (action === 'edit-card' || action === 'edit-static') {
        const card = actionBtn.closest('.polaroid-flip-card, .polaroid-face');
        if (card) openCardFormModal('edit', card);
      } else if (action === 'delete-card' || action === 'delete-static') {
        const card = actionBtn.closest('.polaroid-flip-card, .polaroid-face');
        if (!card) return;
        if (confirm('¿Eliminar esta tarjeta?')) {
          const id = card.dataset.crudId;
          crudState.createdCards = (crudState.createdCards || []).filter(c => c.id !== id);
          if (!crudState.deletedIds.includes(id)) crudState.deletedIds.push(id);
          if (saveCrudState()) {
            card.remove();
            updateAdventLocks();
          }
        }
      } else if (action === 'edit-envelope') {
        const env = actionBtn.closest('.envelope-card');
        if (env) openEnvelopeModal(env);
      }
    });
  }

  // Botones de la barra CRUD
  document.getElementById('crud-add-btn')?.addEventListener('click', () => openCardFormModal('create'));
  document.getElementById('crud-edit-final-btn')?.addEventListener('click', openFinalLetterModal);
  document.getElementById('crud-edit-music-btn')?.addEventListener('click', openMusicModal);
  document.getElementById('crud-settings-btn')?.addEventListener('click', openSettingsModal);
  document.getElementById('crud-export-html-btn')?.addEventListener('click', exportUpdatedHtml);

  const simDateInput = document.getElementById('crud-sim-date-input');
  document.getElementById('crud-preview-viewer-btn')?.addEventListener('click', () => {
    isSimulatingViewer = true;
    document.body.classList.remove('role-admin');
    document.body.classList.add('role-viewer', 'simulating-viewer');
    removeInlineCrudTools();
    if (simDateInput) {
      const nowLocal = getAdventNow();
      const pad = n => String(n).padStart(2, '0');
      simDateInput.value = `${nowLocal.getFullYear()}-${pad(nowLocal.getMonth() + 1)}-${pad(nowLocal.getDate())}T${pad(nowLocal.getHours())}:${pad(nowLocal.getMinutes())}`;
    }
    updateAdventLocks();
  });

  simDateInput?.addEventListener('change', () => {
    if (!simDateInput.value) return;
    const picked = new Date(simDateInput.value);
    if (!Number.isNaN(picked.getTime())) {
      customTimeOffset = picked.getTime() - Date.now();
      updateAdventLocks();
    }
  });

  document.getElementById('crud-sim-real-btn')?.addEventListener('click', () => {
    customTimeOffset = 0;
    if (simDateInput) {
      const nowLocal = new Date();
      const pad = n => String(n).padStart(2, '0');
      simDateInput.value = `${nowLocal.getFullYear()}-${pad(nowLocal.getMonth() + 1)}-${pad(nowLocal.getDate())}T${pad(nowLocal.getHours())}:${pad(nowLocal.getMinutes())}`;
    }
    updateAdventLocks();
  });

  document.getElementById('crud-exit-preview-btn')?.addEventListener('click', () => {
    isSimulatingViewer = false;
    customTimeOffset = 0;
    document.body.classList.remove('role-viewer', 'simulating-viewer');
    document.body.classList.add('role-admin');
    injectInlineCrudTools();
    updateAdventLocks();
  });

  // ==========================================================
  // I. LOGIN Y CONTROL DE SESIÓN
  // ==========================================================
  const authOverlay = document.getElementById('auth-overlay');
  const authForm = document.getElementById('auth-form');
  const authPassInput = document.getElementById('auth-pass-input');
  const authEyeBtn = document.getElementById('auth-eye-btn');
  const authErrorMsg = document.getElementById('auth-error-msg');

  function applyRole(role) {
    currentRole = role;
    isSimulatingViewer = false;
    if (role === 'admin') {
      document.body.classList.remove('auth-locked', 'role-viewer', 'simulating-viewer');
      document.body.classList.add('role-admin');
      if (authOverlay) authOverlay.classList.remove('active');
      injectInlineCrudTools();
    } else if (role === 'viewer') {
      document.body.classList.remove('auth-locked', 'role-admin', 'simulating-viewer');
      document.body.classList.add('role-viewer');
      if (authOverlay) authOverlay.classList.remove('active');
      removeInlineCrudTools();
    } else {
      document.body.classList.add('auth-locked');
      document.body.classList.remove('role-admin', 'role-viewer', 'simulating-viewer');
      if (authOverlay) authOverlay.classList.add('active');
      removeInlineCrudTools();
      if (authPassInput) authPassInput.value = '';
    }
    updateAdventLocks();
  }

  function logoutSession() {
    localStorage.removeItem(ROLE_STORAGE_KEY);
    applyRole(null);
  }

  document.getElementById('crud-logout-btn')?.addEventListener('click', logoutSession);
  document.getElementById('viewer-logout-btn')?.addEventListener('click', logoutSession);

  if (authEyeBtn && authPassInput) {
    authEyeBtn.addEventListener('click', () => {
      const showing = authPassInput.type === 'text';
      authPassInput.type = showing ? 'password' : 'text';
      authEyeBtn.textContent = showing ? '👁️' : '🙈';
    });
  }

  if (authForm && authPassInput) {
    authForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const entered = authPassInput.value.trim();
      const cfg = getAuthConfig();

      if (entered === cfg.adminPass) {
        localStorage.setItem(ROLE_STORAGE_KEY, 'admin');
        if (authErrorMsg) authErrorMsg.textContent = '';
        applyRole('admin');
      } else if (entered === cfg.viewerPass) {
        localStorage.setItem(ROLE_STORAGE_KEY, 'viewer');
        if (authErrorMsg) authErrorMsg.textContent = '';
        applyRole('viewer');
      } else {
        if (authErrorMsg) authErrorMsg.textContent = 'Clave incorrecta. Inténtalo de nuevo ❤️';
        shakeLockedElement(authForm);
      }
    });
  }

  // Inicialización de sesión: ?admin=<clave> entra directo como CRUD; si no, lee sesión guardada
  (function initSession() {
    if (!authOverlay) {
      // Compatibilidad con index.html que no usa pantalla de login
      currentRole = 'viewer';
      updateAdventLocks();
      return;
    }
    const cfg = getAuthConfig();
    const adminParam = urlParams.get('admin');
    if (adminParam && adminParam === cfg.adminPass) {
      localStorage.setItem(ROLE_STORAGE_KEY, 'admin');
      applyRole('admin');
      return;
    }
    const savedRole = localStorage.getItem(ROLE_STORAGE_KEY);
    if (savedRole === 'admin' || savedRole === 'viewer') {
      applyRole(savedRole);
    } else {
      applyRole(null);
    }
  })();

  setInterval(updateAdventLocks, 1000);

  if (letterCloseBtn && letterModal) {
    letterCloseBtn.addEventListener('click', () => {
      letterModal.classList.remove('active');
    });
    letterModal.addEventListener('click', (e) => {
      if (e.target === letterModal) {
        letterModal.classList.remove('active');
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (lightboxModal && lightboxModal.classList.contains('active')) {
        lightboxModal.classList.remove('active');
      }
      if (letterModal && letterModal.classList.contains('active')) {
        letterModal.classList.remove('active');
      }
      if (crudModalOverlay && crudModalOverlay.classList.contains('active')) {
        closeCrudModal();
      }
    }
  });

  if (promiseBtn) {
    promiseBtn.addEventListener('click', () => {
      promiseBtn.innerHTML = '¡Por Siempre Juntos! ❤️✨💍';
      promiseBtn.style.background = '#2d6a4f';
      if (window.fireworks) {
        window.fireworks.start(10);
      }
      burstHearts(promiseBtn);
    });
  }

  function burstHearts(originEl) {
    const rect = originEl.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;

    for (let i = 0; i < 20; i++) {
      const heart = document.createElement('div');
      heart.innerText = ['❤️', '💖', '✨', '💕', '🌹'][Math.floor(Math.random() * 5)];
      heart.style.position = 'fixed';
      heart.style.left = `${x}px`;
      heart.style.top = `${y}px`;
      heart.style.fontSize = `${18 + Math.random() * 18}px`;
      heart.style.zIndex = '10005';
      heart.style.pointerEvents = 'none';
      heart.style.transition = 'all 1s cubic-bezier(0.25, 1, 0.5, 1)';
      document.body.appendChild(heart);

      const angle = Math.random() * Math.PI * 2;
      const dist = 60 + Math.random() * 120;
      setTimeout(() => {
        heart.style.transform = `translate(${Math.cos(angle) * dist}px, ${Math.sin(angle) * dist - 80}px) scale(0)`;
        heart.style.opacity = '0';
      }, 20);

      setTimeout(() => {
        heart.remove();
      }, 1100);
    }
  }
});
