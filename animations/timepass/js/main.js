// js/main.js
// 主渲染邏輯：Preview（RAF） + Export（FBF） + Crossfade + EffectManager

const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

const previewBtn = document.getElementById('previewBtn');
const exportBtn = document.getElementById('exportBtn');
const statusEl = document.getElementById('status');
const downloadLink = document.getElementById('downloadLink');

const WIDTH = 1920;
const HEIGHT = 1080;

const FPS = 60;
const dt = 1000 / FPS;

// const INTRO_DURATION = 2000;
// const OUTRO_DURATION = 2000;
// const HOLD_DURATION = 1500;
// const TRANSITION_DURATION = 800;

// 載入 12 張幀
const framePaths = [];
for (let i = 1; i <= 12; i++) {
  framePaths.push(`frames/frame${String(i).padStart(3, '0')}.jpg`);
}

const frames = [];
let loadedCount = 0;
let assetsReady = false;

const effectManager = new EffectManager();
let triggeredEvents = new Set();

// 計算總時長
function computeTotalDuration(frameCount) {
  const transitions = frameCount - 1;
  const mainDuration = frameCount * HOLD_DURATION + transitions * TRANSITION_DURATION;
  return INTRO_DURATION + mainDuration + OUTRO_DURATION;
}

const totalDuration = computeTotalDuration(framePaths.length);

// 載入圖片
framePaths.forEach((src, index) => {
  const img = new Image();
  img.src = src;
  img.onload = () => {
    frames[index] = img;
    loadedCount++;
    if (loadedCount === framePaths.length) {
      assetsReady = true;
      statusEl.textContent = 'Ready. Click Preview or Export.';
    }
  };
  img.onerror = () => console.error('Failed to load', src);
});

// 等比放大填滿畫面（cover）
function drawImageCover(img, alpha = 1) {
  const iw = img.width;
  const ih = img.height;
  const cw = WIDTH;
  const ch = HEIGHT;

  const scale = Math.max(cw / iw, ch / ih);
  const dw = iw * scale;
  const dh = ih * scale;

  const dx = (cw - dw) / 2;
  const dy = (ch - dh) / 2;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, dx, dy, dw, dh);
  ctx.restore();
}

// 計算當前 base frame index
function getBaseFrameIndexAtTime(t) {
  const frameCount = frames.length;
  const transitions = frameCount - 1;
  const mainDuration = frameCount * HOLD_DURATION + transitions * TRANSITION_DURATION;
  const mainStart = INTRO_DURATION;
  const mainEnd = mainStart + mainDuration;

  if (t < mainStart) return 0;
  if (t >= mainEnd) return frameCount - 1;

  const mainTime = t - mainStart;
  const segmentDuration = HOLD_DURATION + TRANSITION_DURATION;
  const segmentIndex = Math.floor(mainTime / segmentDuration);
  return Math.min(segmentIndex, frameCount - 1);
}

// crossfade 計算
function getCrossfadeAlpha(t) {
  const frameCount = frames.length;
  const transitions = frameCount - 1;
  const mainStart = INTRO_DURATION;

  const mainTime = t - mainStart;
  if (mainTime < 0) return { a: 1, b: 0 };

  const segmentDuration = HOLD_DURATION + TRANSITION_DURATION;
  const segIndex = Math.floor(mainTime / segmentDuration);
  const segStart = segIndex * segmentDuration;
  const local = mainTime - segStart;

  if (local < HOLD_DURATION) {
    return { a: 1, b: 0 };
  }

  const p = Math.min((local - HOLD_DURATION) / TRANSITION_DURATION, 1);
  return { a: 1 - p, b: p };
}

// timeline 事件觸發
function triggerTimelineEvents(prevT, currentT) {
  timelineEvents.forEach((ev, idx) => {
    if (!triggeredEvents.has(idx) && ev.time >= prevT && ev.time < currentT) {
      ev.create(effectManager, WIDTH, HEIGHT);
      triggeredEvents.add(idx);
    }
  });
}

// 主渲染函式
function renderAtTime(t, dt) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  if (t < 0) t = 0;
  if (t > totalDuration) t = totalDuration;

  const introEnd = INTRO_DURATION;
  const outroStart = totalDuration - OUTRO_DURATION;

  // Intro
  if (t < introEnd) {
    const p = t / INTRO_DURATION;
    const alpha = p < 0.5 ? p * 2 : (1 - p) * 2;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#fff';
    ctx.font = '72px system-ui';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Time Sleeps Beside Me', WIDTH / 2, HEIGHT / 2);
    ctx.restore();
    return;
  }

  // Outro
  if (t >= outroStart) {
    const local = t - outroStart;
    const p = local / OUTRO_DURATION;
    const alpha = p < 0.5 ? p * 2 : (1 - p) * 2;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#fff';
    ctx.font = '48px system-ui';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Thank you for watching', WIDTH / 2, HEIGHT / 2);
    ctx.restore();
    return;
  }

  // Main：圖片 crossfade
  const baseIndex = getBaseFrameIndexAtTime(t);
  const nextIndex = Math.min(baseIndex + 1, frames.length - 1);
  const { a, b } = getCrossfadeAlpha(t);

  if (frames[baseIndex]) drawImageCover(frames[baseIndex], a);
  if (frames[nextIndex]) drawImageCover(frames[nextIndex], b);

  // 效果
  effectManager.update(dt);
  effectManager.render(ctx, { baseIndex, nextIndex, t });
}

// 預覽（RAF）
let previewRunning = false;

function startPreview() {
  if (!assetsReady || previewRunning) return;
  previewRunning = true;
  statusEl.textContent = 'Preview playing…';

  effectManager.clear();
  triggeredEvents.clear();

  const startTime = performance.now();
  let lastT = 0;

  function step(now) {
    if (!previewRunning) return;

    const elapsed = now - startTime;
    const t = elapsed % totalDuration;

    triggerTimelineEvents(lastT, t);
    renderAtTime(t, dt);

    lastT = t;
    requestAnimationFrame(step);
  }

  requestAnimationFrame(step);
}

function stopPreview() {
  previewRunning = false;
  statusEl.textContent = 'Preview stopped.';
}

previewBtn.addEventListener('click', () => {
  if (!assetsReady) return;
  if (previewRunning) {
    stopPreview();
    previewBtn.textContent = 'Preview';
  } else {
    startPreview();
    previewBtn.textContent = 'Stop Preview';
  }
});

// 導出（FBF）
exportBtn.addEventListener('click', async () => {
  if (!assetsReady) return;
  if (previewRunning) {
    stopPreview();
    previewBtn.textContent = 'Preview';
  }

  exportBtn.disabled = true;
  previewBtn.disabled = true;
  downloadLink.style.display = 'none';
  statusEl.textContent = 'Exporting video…';

  const stream = canvas.captureStream(FPS);
  const chunks = [];
  const recorder = new MediaRecorder(stream, {
    mimeType: 'video/webm;codecs=vp9'
  });

  recorder.ondataavailable = e => {
    if (e.data && e.data.size > 0) chunks.push(e.data);
  };

  const recordingPromise = new Promise(resolve => {
    recorder.onstop = () => resolve();
  });

  recorder.start();

  effectManager.clear();
  triggeredEvents.clear();

  let lastT = 0;
  const totalFrames = Math.ceil((totalDuration / 1000) * FPS);

  for (let i = 0; i < totalFrames; i++) {
    const t = i * dt;

    triggerTimelineEvents(lastT, t);
    renderAtTime(t, dt);

    lastT = t;

    await new Promise(r => setTimeout(r, 0));
  }

  recorder.stop();
  await recordingPromise;

  const blob = new Blob(chunks, { type: 'video/webm' });
  const url = URL.createObjectURL(blob);

  downloadLink.href = url;
  downloadLink.style.display = 'inline-block';
  statusEl.textContent = 'Export finished.';

  exportBtn.disabled = false;
  previewBtn.disabled = false;
});

