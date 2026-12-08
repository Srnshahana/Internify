import React, { useRef, useEffect, useState, useCallback } from 'react';

// Open G / Em9 Pentatonic chord tuning (low-to-high harmonic palette — always pleasant on strum)
const GUITAR_NOTES_HZ = [
  164.81, // E3
  196.00, // G3
  220.00, // A3
  246.94, // B3
  293.66, // D4
  329.63, // E4
  392.00, // G4
  440.00, // A4
  493.88, // B4
  587.33, // D5
  659.25, // E5
  783.99, // G5
];

/**
 * Interactive Horizontal Blue Notebook Lines behaving like Pluckable Guitar Strings
 * Includes Web Audio acoustic plucked string synthesis with smooth spring physics.
 */
export default function GuitarNotebookStrings() {
  const canvasRef = useRef(null);
  const audioCtxRef = useRef(null);
  const masterGainRef = useRef(null);
  const soundEnabledRef = useRef(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [audioRunning, setAudioRunning] = useState(false);

  // Initialize and resume Web Audio API safely
  const ensureAudioReady = useCallback(() => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!audioCtxRef.current) {
        const ctx = new AudioCtx();
        const master = ctx.createGain();
        master.gain.value = soundEnabledRef.current ? 0.30 : 0;
        master.connect(ctx.destination);
        masterGainRef.current = master;
        audioCtxRef.current = ctx;

        ctx.onstatechange = () => {
          setAudioRunning(ctx.state === 'running');
        };
      }

      const ctx = audioCtxRef.current;
      if (masterGainRef.current) {
        masterGainRef.current.gain.setTargetAtTime(
          soundEnabledRef.current ? 0.30 : 0,
          ctx.currentTime,
          0.015
        );
      }

      if (ctx.state === 'running') {
        setAudioRunning(true);
      } else if (ctx.state === 'suspended' && soundEnabledRef.current) {
        ctx.resume()
          .then(() => {
            if (ctx.state === 'running') {
              setAudioRunning(true);
            }
          })
          .catch(() => {});
      }
      return ctx;
    } catch {
      return null;
    }
  }, []);

  // Acoustic guitar pluck synthesis
  const playGuitarPluck = useCallback((freq, strength = 0.7, pan = 0) => {
    if (!soundEnabledRef.current) return;
    const ctx = ensureAudioReady();
    const master = masterGainRef.current;
    if (!ctx || !master) return;

    const triggerVoice = () => {
      if (!soundEnabledRef.current || ctx.state !== 'running') return;

      const now = ctx.currentTime;
      const duration = Math.min(1.65, Math.max(0.85, 320 / freq));
      const gainLevel = Math.min(0.45, Math.max(0.08, strength * 0.36));

      const voiceGain = ctx.createGain();
      voiceGain.gain.setValueAtTime(0.0001, now);
      voiceGain.gain.linearRampToValueAtTime(gainLevel, now + 0.005);
      voiceGain.gain.exponentialRampToValueAtTime(gainLevel * 0.42, now + 0.14);
      voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.Q.value = 1.4;
      filter.frequency.setValueAtTime(Math.min(5200, freq * (4.5 + strength * 2.5)), now);
      filter.frequency.exponentialRampToValueAtTime(Math.max(260, freq * 1.45), now + duration * 0.65);

      if (typeof ctx.createStereoPanner === 'function') {
        const panner = ctx.createStereoPanner();
        panner.pan.value = Math.max(-0.5, Math.min(0.5, pan));
        voiceGain.connect(panner);
        panner.connect(master);
      } else {
        voiceGain.connect(master);
      }

      filter.connect(voiceGain);

      const osc1 = ctx.createOscillator();
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, now);

      const osc2 = ctx.createOscillator();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * 2, now);
      const osc2Gain = ctx.createGain();
      osc2Gain.gain.setValueAtTime(0.32, now);
      osc2Gain.gain.exponentialRampToValueAtTime(0.04, now + duration * 0.5);

      const osc3 = ctx.createOscillator();
      osc3.type = 'sawtooth';
      osc3.frequency.setValueAtTime(freq, now);
      const osc3Gain = ctx.createGain();
      osc3Gain.gain.setValueAtTime(0.14, now);
      osc3Gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

      osc1.connect(filter);
      osc2.connect(osc2Gain);
      osc2Gain.connect(filter);
      osc3.connect(osc3Gain);
      osc3Gain.connect(filter);

      const bufferSize = Math.floor(ctx.sampleRate * 0.014);
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      }
      const noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = noiseBuffer;
      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(gainLevel * 0.35, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.014);
      noiseSrc.connect(noiseGain);
      noiseGain.connect(filter);

      osc1.start(now);
      osc2.start(now);
      osc3.start(now);
      noiseSrc.start(now);

      osc1.stop(now + duration + 0.02);
      osc2.stop(now + duration + 0.02);
      osc3.stop(now + duration + 0.02);
    };

    if (ctx.state === 'running') {
      triggerVoice();
    } else if (ctx.state === 'suspended') {
      ctx.resume().then(() => {
        setAudioRunning(ctx.state === 'running');
        triggerVoice();
      }).catch(() => {});
    }
  }, [ensureAudioReady]);

  const toggleSound = () => {
    const ctx = ensureAudioReady();

    // If audio is still suspended by browser policy, clicking the pill activates sound first instead of muting it
    if (soundEnabled && ctx && ctx.state !== 'running') {
      ctx.resume().then(() => {
        setAudioRunning(ctx.state === 'running');
        playGuitarPluck(329.63, 0.55, 0);
      }).catch(() => {});
      return;
    }

    const next = !soundEnabled;
    soundEnabledRef.current = next;
    setSoundEnabled(next);

    if (masterGainRef.current && audioCtxRef.current) {
      masterGainRef.current.gain.setTargetAtTime(
        next ? 0.30 : 0,
        audioCtxRef.current.currentTime,
        0.015
      );
    }

    if (next) {
      playGuitarPluck(329.63, 0.55, 0);
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)');

    let animId;
    let width = 0;
    let height = 0;
    let strings = [];

    const pointer = {
      x: -1000,
      y: -1000,
      prevX: -1000,
      prevY: -1000,
      inside: false,
    };

    const buildStrings = (w, h) => {
      const gap = 42;
      const count = Math.max(4, Math.floor((h - gap) / gap));
      const startY = (h - (count - 1) * gap) * 0.5;
      strings = [];
      for (let i = 0; i < count; i++) {
        const noteIdx = (count - 1 - i) % GUITAR_NOTES_HZ.length;
        strings.push({
          baseY: startY + i * gap,
          disp: 0,
          vel: 0,
          pluckX: w * 0.5,
          energy: 0,
          lastPluckTime: 0,
          freq: GUITAR_NOTES_HZ[noteIdx],
        });
      }
    };

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        width = rect.width;
        height = rect.height;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        buildStrings(width, height);
      }
    };

    ensureAudioReady();

    const handleUnlock = () => {
      if (soundEnabledRef.current) {
        ensureAudioReady();
      }
    };

    const pluckNearestOnClick = (clientX, clientY) => {
      handleUnlock();
      const rect = canvas.getBoundingClientRect();
      const nx = clientX - rect.left;
      const ny = clientY - rect.top;
      if (nx < 0 || nx > rect.width || ny < 0 || ny > rect.height) return;

      let closest = null;
      let minDist = Infinity;
      for (let i = 0; i < strings.length; i++) {
        const d = Math.abs(ny - strings[i].baseY);
        if (d < minDist) {
          minDist = d;
          closest = strings[i];
        }
      }
      if (closest && minDist < 42) {
        closest.pluckX = Math.max(40, Math.min(width - 40, nx));
        closest.vel += 260;
        closest.disp += 8;
        closest.energy = 0.85;
        closest.lastPluckTime = performance.now();
        const pan = ((nx / (width || 1)) * 2 - 1) * 0.45;
        playGuitarPluck(closest.freq, 0.72, pan);
      }
    };

    const processPointerPosition = (clientX, clientY) => {
      const rect = canvas.getBoundingClientRect();
      const nx = clientX - rect.left;
      const ny = clientY - rect.top;

      const isNowInside = nx >= 0 && nx <= rect.width && ny >= 0 && ny <= rect.height;
      if (!isNowInside) {
        pointer.inside = false;
        pointer.prevX = -1000;
        pointer.prevY = -1000;
        return;
      }

      if (!pointer.inside) {
        pointer.prevX = nx;
        pointer.prevY = ny;
        pointer.inside = true;
      } else {
        pointer.prevX = pointer.x;
        pointer.prevY = pointer.y;
      }

      pointer.x = nx;
      pointer.y = ny;

      if (prefersReduced.matches) return;

      const now = performance.now();
      const dy = pointer.y - pointer.prevY;

      for (let i = 0; i < strings.length; i++) {
        const st = strings[i];
        const prevDiff = pointer.prevY - st.baseY;
        const currDiff = pointer.y - st.baseY;

        if ((prevDiff <= 0 && currDiff > 0) || (prevDiff >= 0 && currDiff < 0)) {
          const impulse = Math.max(-28, Math.min(28, dy * 1.45 || (currDiff > 0 ? 12 : -12)));
          st.pluckX = Math.max(40, Math.min(width - 40, pointer.x));
          st.vel += impulse * 18;
          st.disp += impulse * 0.45;
          st.energy = Math.min(1, Math.max(st.energy, Math.abs(impulse) / 18 + 0.35));

          if (now - st.lastPluckTime > 105) {
            st.lastPluckTime = now;
            const pan = ((pointer.x / (width || 1)) * 2 - 1) * 0.45;
            const normStrength = Math.min(1, Math.max(0.28, Math.abs(dy) / 22));
            playGuitarPluck(st.freq, normStrength, pan);
          }
        } else if (Math.abs(currDiff) < 22) {
          const pull = (1 - Math.abs(currDiff) / 22) * (currDiff >= 0 ? -1.4 : 1.4);
          st.pluckX += (Math.max(40, Math.min(width - 40, pointer.x)) - st.pluckX) * 0.25;
          st.vel += pull * 4.5;
          st.energy = Math.max(st.energy, 0.22 * (1 - Math.abs(currDiff) / 22));
        }
      }
    };

    const handleMouseMove = (e) => {
      processPointerPosition(e.clientX, e.clientY);
    };

    const handlePointerClick = (e) => {
      if (e.target && e.target.closest('button')) return;
      pluckNearestOnClick(e.clientX, e.clientY);
    };

    const handleTouchMove = (e) => {
      handleUnlock();
      if (e.touches && e.touches[0]) {
        processPointerPosition(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    const handleMouseLeave = () => {
      pointer.inside = false;
      pointer.x = -1000;
      pointer.y = -1000;
    };

    let lastTime = performance.now();

    const animate = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      const stiffness = 620;
      const damping = 5.4;

      for (let i = 0; i < strings.length; i++) {
        const st = strings[i];

        const accel = -stiffness * st.disp - damping * st.vel;
        st.vel += accel * dt;
        st.disp += st.vel * dt;
        st.energy *= Math.exp(-2.4 * dt);

        if (Math.abs(st.disp) < 0.02 && Math.abs(st.vel) < 0.05) {
          st.disp = 0;
          st.vel = 0;
        }

        const isActive = st.energy > 0.03 || Math.abs(st.disp) > 0.15;
        const alpha = 0.20 + Math.min(0.68, st.energy * 0.68);
        const lineW = 1.05 + Math.min(1.15, st.energy * 1.15);

        ctx.beginPath();
        if (!isActive || Math.abs(st.disp) < 0.05) {
          ctx.moveTo(0, st.baseY);
          ctx.lineTo(width, st.baseY);
        } else {
          const px = st.pluckX;
          const py = st.baseY + st.disp;
          ctx.moveTo(0, st.baseY);
          ctx.quadraticCurveTo(px * 0.5, st.baseY + st.disp * 0.55, px, py);
          ctx.quadraticCurveTo((px + width) * 0.5, st.baseY + st.disp * 0.55, width, st.baseY);
        }

        ctx.strokeStyle = `rgba(37, 99, 235, ${alpha.toFixed(3)})`;
        ctx.lineWidth = lineW;
        if (st.energy > 0.18) {
          ctx.shadowColor = 'rgba(37, 99, 235, 0.45)';
          ctx.shadowBlur = st.energy * 10;
        } else {
          ctx.shadowBlur = 0;
        }
        ctx.stroke();

        if (st.energy > 0.15) {
          ctx.beginPath();
          ctx.arc(st.pluckX, st.baseY + st.disp, 2.2 + st.energy * 1.8, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(37, 99, 235, ${Math.min(0.85, st.energy).toFixed(3)})`;
          ctx.shadowBlur = 0;
          ctx.fill();
        }
      }
      ctx.shadowBlur = 0;

      animId = requestAnimationFrame(animate);
    };

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('click', handlePointerClick);
    window.addEventListener('touchstart', handleTouchMove, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('pointerdown', handleUnlock, { passive: true });
    window.addEventListener('pointerup', handleUnlock, { passive: true });
    window.addEventListener('mousedown', handleUnlock, { passive: true });
    window.addEventListener('touchend', handleUnlock, { passive: true });
    window.addEventListener('keydown', handleUnlock, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);

    resize();
    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('click', handlePointerClick);
      window.removeEventListener('touchstart', handleTouchMove);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('pointerdown', handleUnlock);
      window.removeEventListener('pointerup', handleUnlock);
      window.removeEventListener('mousedown', handleUnlock);
      window.removeEventListener('touchend', handleUnlock);
      window.removeEventListener('keydown', handleUnlock);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [ensureAudioReady, playGuitarPluck]);

  const pillLabel = !soundEnabled
    ? 'Unmute'
    : audioRunning
      ? 'Mute'
      : 'Enable Sound';

  return (
    <>
      <canvas ref={canvasRef} className="guitar-notebook-canvas" />
      <button
        type="button"
        className={`guitar-sound-pill ${soundEnabled ? 'is-on' : 'is-muted'}`}
        onClick={toggleSound}
        title={soundEnabled ? (audioRunning ? 'Mute guitar sound' : 'Click to enable browser audio') : 'Unmute guitar sound'}
      >
        <span className="material-symbols-outlined">
          {!soundEnabled ? 'volume_off' : audioRunning ? 'music_note' : 'volume_up'}
        </span>
        <span>{pillLabel}</span>
      </button>
    </>
  );
}
