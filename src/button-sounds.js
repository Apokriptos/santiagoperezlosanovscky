// Optional interface feedback. No work happens until a real button activation.
const key = 'portfolio-interface-sounds';
const toggle = '[data-button-sound-toggle]';

export function buttonSoundControl() {
  if (!(window.AudioContext || window.webkitAudioContext)) return '';
  let on = false;
  try { on = localStorage.getItem(key) === 'on'; } catch {}
  return `<button type="button" class="button-sound-toggle" data-button-sound-toggle aria-pressed="${on}">Interface sounds <span aria-hidden="true"></span></button>`;
}

export function bindButtonSounds(root) {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  let enabled = false;
  try { enabled = localStorage.getItem(key) === 'on'; } catch {}
  let context, buffer, volume, playing;
  let last = -Infinity, generation = 0;
  const prepare = () => {
    if (context) return;
    context = new Audio();
    volume = context.createGain();
    volume.gain.value = 0.30;
    volume.connect(context.destination);
    // Same 33ms, tapered paper/metal detent as the design preview.
    const duration = 0.033, rate = context.sampleRate;
    buffer = context.createBuffer(1, Math.ceil(rate * duration), rate);
    const samples = buffer.getChannelData(0);
    let seed = 5243, smooth = 0;
    for (let i = 0; i < samples.length; i++) {
      const t = i / rate;
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      smooth = smooth * 0.66 + ((seed / 4294967296) * 2 - 1) * 0.34;
      samples[i] = 0.28 * (0.38 * Math.sin(2 * Math.PI * 345 * t) + smooth * 0.46)
        * Math.min(1, t / 0.002) * Math.exp(-t / 0.008) * Math.min(1, (duration - t) / 0.005);
    }
  };
  const stop = () => { try { playing?.stop(); } catch {} };
  const play = () => {
    const now = performance.now();
    if (!enabled || !buffer || context.state !== 'running' || document.hidden || now - last < 120) return;
    last = now;
    stop();
    const node = context.createBufferSource();
    node.buffer = buffer;
    node.connect(volume);
    node.onended = () => { node.disconnect(); if (playing === node) playing = null; };
    playing = node;
    node.start();
  };

  root.addEventListener('click', event => {
    if (!event.isTrusted || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const target = event.target.closest?.('button, a.ui-btn[href^="#"], a.button[href^="#"]');
    if (!target || target.closest(':disabled, [aria-disabled="true"], [hidden], [inert]')) return;
    if (target.matches(toggle)) {
      enabled = !enabled;
      generation++;
      target.setAttribute('aria-pressed', String(enabled));
      try { localStorage.setItem(key, enabled ? 'on' : 'off'); } catch {}
      if (!enabled) { stop(); return; }
    }
    if (!enabled || target.matches('[aria-selected="true"], [aria-current]:not([aria-current="false"]), [data-gallery-index][aria-pressed="true"], [data-practice-index][aria-pressed="true"], [data-slide][aria-pressed="true"]')) return;
    try {
      prepare();
      if (context.state === 'running') { play(); return; }
      // A gesture can unlock audio, but don't queue stale clicks while suspended.
      const current = ++generation, clicked = performance.now();
      context.resume().then(() => {
        if (generation === current && performance.now() - clicked < 120) play();
      }).catch(() => {});
    } catch { /* Audio is enhancement only. */ }
  }, { capture: true });
}
