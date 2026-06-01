const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

const previewBtn = document.getElementById('previewBtn');
const exportBtn = document.getElementById('exportBtn');
const statusEl = document.getElementById('status');
const downloadLink = document.getElementById('downloadLink');

const WIDTH = 1920;
const HEIGHT = 1080;

const framePaths = [];
for (let i = 1; i <= 12; i++) {
  framePaths.push(`frames/frame${String(i).padStart(3, '0')}.jpg`);
}

const frames = [];
let loadedCount = 0;
let assetsReady = false;

const effectManager = new EffectManager();
let lastTimeForTimeline = 0;
let triggeredEvents = new Set();

const totalDuration = computeTotalDuration(framePaths.length);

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

function drawImageCover(img) {
  const iw = img.width;
  const ih = img.height;
  const cw = WIDTH;
  const ch = HEIGHT;

  // 等比放大，直到覆蓋整個 canvas（可能會裁切一點）
  const scale = Math.max(cw / iw, ch / ih);
  const dw = iw * scale;
  const dh = ih * scale;

  const dx = (cw - dw) / 2;
  const dy = (ch - dh) / 2;

  ctx.drawImage(img, dx, dy, dw, dh);
}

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

function triggerTimelineEvents(prevT, currentT) {
  const w = WIDTH;
  const h = HEIGHT;
  timelineEvents.forEach((ev, idx) => {
    if (!triggeredEvents.has(idx) && ev.time >= prevT && ev.time < currentT) {
      ev.create(effectManager, w, h);
      triggeredEvents.add(idx);
    }
  });
}

function renderAtTime(t, dt) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  if (t < 0) t = 0;
  if (t > totalDuration) t = totalDuration;

  const introEnd = INTRO_DURATION;
  const outroStart = totalDuration - OUTRO_DURATION;

  // Intro：標題
  if (t < introEnd) {
    const p = t / INTRO_DURATION;
    let alpha = p < 0.5 ? p * 2 : (1 - p) * 2;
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

  // Outro：Thank you for watching
  if (t >= outroStart) {
    const local = t - outroStart;
    const p = local / OUTRO_DURATION;
    let alpha = p < 0.5 ? p * 2 : (1 - p) * 2;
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

  // Main：基底幀 + 效果
  const baseIndex = getBaseFrameIndexAtTime(t);
  const baseImg = frames[baseIndex];
  if (baseImg) {
    drawImageCover(baseImg);
  }

  effectManager.update(dt);
  effectManager.render(ctx, {});
}

// 預覽（用 requestAnimationFrame）
let previewRunning = false;

function startPreview() {
  if (!assetsReady || previewRunning) return;
  previewRunning = true;
  statusEl.textContent = 'Preview playing…';
  effectManager.clear();
  triggeredEvents.clear();
  lastTimeForTimeline = 0;

  const startTime = performance.now();

  function step(now) {
    if (!previewRunning) return;
    const elapsed = now - startTime;
    const t = elapsed % totalDuration;
    const dt = 1000 / FPS;
    triggerTimelineEvents(lastTimeForTimeline, t);
    renderAtTime(t, dt);
    lastTimeForTimeline = t;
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

// 導出（FBF + MediaRecorder，不用 RAF 控制邏輯）
exportBtn.addEventListener('click', async () => {
  if (!assetsReady) return;
  if (previewRunning) {
    stopPreview();
    previewBtn.textContent = 'Preview';
  }

  exportBtn.disabled = true;
  previewBtn.disabled = true;
  downloadLink.style.display = 'none';
  statusEl.textContent = 'Exporting video (this may take a while)…';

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
  lastTimeForTimeline = 0;

  const dt = 1000 / FPS;
  const totalFrames = Math.ceil((totalDuration / 1000) * FPS);
  let currentTime = 0;

  for (let i = 0; i < totalFrames; i++) {
    triggerTimelineEvents(lastTimeForTimeline, currentTime);
    renderAtTime(currentTime, dt);
    lastTimeForTimeline = currentTime;
    currentTime += dt;
    await new Promise(r => setTimeout(r, 0));
  }

  recorder.stop();
  await recordingPromise;

  const blob = new Blob(chunks, { type: 'video/webm' });
  const url = URL.createObjectURL(blob);
  downloadLink.href = url;
  downloadLink.style.display = 'inline-block';
  statusEl.textContent = 'Export finished. You can download the video.';
  exportBtn.disabled = false;
  previewBtn.disabled = false;
});
