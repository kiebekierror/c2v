// --- Configuration Constants ---
const canvas = document.getElementById('mainCanvas');
const ctx = canvas.getContext('2d');
const startBtn = document.getElementById('start-btn');
const statusText = document.getElementById('status');

const FPS = 60;
const BAR_HEIGHT = 4;        
const TOTAL_ELEMENTS = Math.floor((1920 - 1) / 5); 
const CANVAS_WIDTH = 1080;
const CANVAS_HEIGHT = 1920;
const MID_X = CANVAS_WIDTH / 2;

const INTRO_DURATION = 2.0;
const HOLD_DURATION = 2.0;   
const OUTRO_DURATION = 2.0;

// --- 1. Audio Engine Manager ---
class AudioManager {
    constructor() {
        this.audioCtx = null;
        this.mainGainNode = null;
        this.oscillators = [];
    }

    init() {
        if (this.audioCtx) return;
        this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        this.mainGainNode = this.audioCtx.createGain();
        this.mainGainNode.gain.setValueAtTime(5.0, this.audioCtx.currentTime);
        this.mainGainNode.connect(this.audioCtx.destination);
    }

    schedulePeacefulMelody(totalDuration) {
        this.init();
        this.stop(); 
        const now = this.audioCtx.currentTime;
        const chordProgression = [
            [10.11, 20.22, 30.33, 40.44],
            [10.11, 20.22, 30.33, 40.44],
            [10.11, 20.22, 30.33, 40.44]
        ];
        const sectionDuration = totalDuration / chordProgression.length;
        for (let i = 0; i < 4; i++) {
            const osc = this.audioCtx.createOscillator();
            const gainNode = this.audioCtx.createGain();
            osc.type = 'sine';
            gainNode.gain.setValueAtTime(0, now);
            gainNode.gain.linearRampToValueAtTime(0.06, now + 1.5); 
            chordProgression.forEach((chord, sectionIdx) => {
                const startTime = now + (sectionIdx * sectionDuration);
                osc.frequency.setTargetAtTime(chord[i], startTime, 0.6);
            });
            const endTime = now + totalDuration;
            gainNode.gain.setTargetAtTime(0, endTime - 0.6, 0.15);
            osc.connect(gainNode);
            gainNode.connect(this.mainGainNode);
            osc.start(now);
            osc.stop(endTime);
            this.oscillators.push(osc);
        }
    }

    stop() {
        this.oscillators.forEach(osc => {
            try { osc.stop(); osc.disconnect(); } catch(e) {}
        });
        this.oscillators = [];
    }
}

// --- 2. Particle & Mesh Background System ---
class ParticleSystem {
    constructor(width, height) {
        this.width = width;
        this.height = height;
        this.gridLines = [];
        this.particles = [];
        this.maxParticles = 45;
        this.initGrid();
    }

    initGrid() {
        this.gridLines = [];
        for (let i = 0; i < this.width; i += 120) this.gridLines.push({ x1: i, y1: 0, x2: i, y2: this.height });
        for (let j = 0; j < this.height; j += 120) this.gridLines.push({ x1: 0, y1: j, x2: this.width, y2: j });
    }

    spawnParticle() {
        if (this.particles.length >= this.maxParticles) return;
        if (Math.random() >= 0.4) return;
        const isVertical = Math.random() > 0.5;
        this.particles.push({
            x: Math.floor(Math.random() * (this.width / 120)) * 120,
            y: Math.floor(Math.random() * (this.height / 120)) * 120,
            vx: isVertical ? 0 : (Math.random() > 0.5 ? 4.5 : -4.5),
            vy: isVertical ? (Math.random() > 0.5 ? 4.5 : -4.5) : 0,
            hue: Math.random() > 0.5 ? 195 : 305, 
            life: Math.random() * 120 + 60,
            maxLife: 180
        });
    }

    updateAndRender(context) {
        context.lineWidth = 1;
        context.strokeStyle = "rgba(45, 55, 95, 0.15)";
        for (let i = 0; i < this.gridLines.length; i++) {
            const line = this.gridLines[i];
            context.beginPath(); context.moveTo(line.x1, line.y1); context.lineTo(line.x2, line.y2); context.stroke();
        }
        this.spawnParticle();
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx; p.y += p.vy; p.life--;
            if (p.life <= 0) {
                this.particles[i] = this.particles[this.particles.length - 1];
                this.particles.pop();
                continue;
            }
            const alpha = p.life / p.maxLife;
            const gradient = context.createLinearGradient(p.x, p.y, p.x - p.vx * 5, p.y - p.vy * 5);
            gradient.addColorStop(0, `hsla(${p.hue}, 100%, 75%, ${alpha})`);
            gradient.addColorStop(1, `hsla(${p.hue}, 100%, 50%, 0)`);
            context.lineWidth = 2.0;
            context.strokeStyle = gradient;
            context.beginPath(); context.moveTo(p.x, p.y); context.lineTo(p.x - p.vx * 15, p.y - p.vy * 15); context.stroke();
        }
    }
}

// --- 3. Sorting Execution Engine ---
class SortingEngine {
    constructor(totalElements) {
        this.totalElements = totalElements;
        this.initialArray = [];
        this.snapshots = [];
    }

    generateShuffledData() {
        this.initialArray = Array.from({ length: this.totalElements }, (_, i) => i);
        for (let i = this.initialArray.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.initialArray[i], this.initialArray[j]] = [this.initialArray[j], this.initialArray[i]];
        }
    }

    precalculateTraces() {
        this.generateShuffledData();
        this.snapshots = [];
        const arrQuick = [...this.initialArray];
        const arrHeap = [...this.initialArray];
        const quickStates = [];
        const heapStates = [];
        const quickSort = (arr, low, high) => {
            if (low < high) {
                let pIdx = partition(arr, low, high);
                quickSort(arr, low, pIdx - 1);
                quickSort(arr, pIdx + 1, high);
            }
        };
        const partition = (arr, low, high) => {
            let pivot = arr[high];
            let i = low - 1;
            for (let j = low; j < high; j++) {
                if (arr[j] < pivot) {
                    i++;
                    [arr[i], arr[j]] = [arr[j], arr[i]];
                    quickStates.push([...arr]);
                }
            }
            [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
            quickStates.push([...arr]);
            return i + 1;
        };
        quickSort(arrQuick, 0, arrQuick.length - 1);
        const heapSort = (arr) => {
            let n = arr.length;
            for (let i = Math.floor(n / 2) - 1; i >= 0; i--) heapify(arr, n, i);
            for (let i = n - 1; i > 0; i--) {
                [arr[0], arr[i]] = [arr[i], arr[0]];
                heapStates.push([...arr]);
                heapify(arr, i, 0);
            }
        };
        const heapify = (arr, n, i) => {
            let largest = i;
            let l = 2 * i + 1;
            let r = 2 * i + 2;
            if (l < n && arr[l] > arr[largest]) largest = l;
            if (r < n && arr[r] > arr[largest]) largest = r;
            if (largest !== i) {
                [arr[i], arr[largest]] = [arr[largest], arr[i]];
                heapStates.push([...arr]);
                heapify(arr, n, largest);
            }
        };
        heapSort(arrHeap);
        const totalFrames = Math.max(quickStates.length, heapStates.length);
        for (let i = 0; i < totalFrames; i++) {
            this.snapshots.push({ left: quickStates[i] || quickStates[quickStates.length - 1], right: heapStates[i] || heapStates[heapStates.length - 1] });
        }
        this.quickTotalSteps = quickStates.length;
        this.heapTotalSteps = heapStates.length;
    }
}

// --- 4. Main Visualizer Application Core ---
class VisualizerApp {
    constructor() {
        this.audio = new AudioManager();
        this.background = new ParticleSystem(CANVAS_WIDTH, CANVAS_HEIGHT);
        this.engine = new SortingEngine(TOTAL_ELEMENTS);
        this.timelineState = "INTRO"; 
        this.currentTimelineTime = 0;
        this.sortingFrameIndex = 0;
        this.leftRainbowOffset = 0;
        this.rightRainbowOffset = 0;
        this.leftSpeed = 4.5;
        this.rightSpeed = 4.5;
        this.isExporting = false; // 控制是否啟用導出模式，預設為關閉。
    }

    // --- Added Pipe Logic ---
    async sendFrameToPipe(blob) {
        try {
            await fetch('http://localhost:3000/pipe', { method: 'POST', body: blob });
        } catch (err) { console.error("Pipe error:", err); }
    }

    async finishExport() {
        await fetch('http://localhost:3000/finish', { method: 'POST' });
        statusText.innerText = "Export Complete!";
    }

    drawGlowText(text, x, y, fontSize, fontStyle, glowColor, textColor = "#ffffff") {
        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `${fontStyle} ${fontSize}px 'Helvetica Neue', Arial, sans-serif`;
        ctx.shadowBlur = 25;
        ctx.shadowColor = glowColor;
        ctx.fillStyle = textColor;
        ctx.fillText(text, x, y);
        ctx.restore();
    }
    
    render() {
        ctx.fillStyle = '#05050b';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        if (this.timelineState === "SORTING" || this.timelineState === "HOLD") {
            const opIdx = Math.min(this.sortingFrameIndex, this.engine.snapshots.length - 1);
            const op = this.engine.snapshots[opIdx];
            this.leftRainbowOffset += this.leftSpeed;
            this.rightRainbowOffset += this.rightSpeed;
            for (let idx = 0; idx < TOTAL_ELEMENTS; idx++) {
                const yCoord = 280 + idx * 3.7;
                const maxBarWidth = 460;
                const qVal = op.left[idx];
                const qWidth = ((qVal + 1) / TOTAL_ELEMENTS) * maxBarWidth;
                ctx.fillStyle = `hsl(${(qVal / TOTAL_ELEMENTS) * 280 + this.leftRainbowOffset % 360}, 100%, 65%)`;
                ctx.fillRect(MID_X - qWidth, yCoord, qWidth, BAR_HEIGHT);
                const hVal = op.right[idx];
                const hWidth = ((hVal + 1) / TOTAL_ELEMENTS) * maxBarWidth;
                ctx.fillStyle = `hsl(${(hVal / TOTAL_ELEMENTS) * 280 + this.rightRainbowOffset % 360}, 100%, 65%)`;
                ctx.fillRect(MID_X, yCoord, hWidth, BAR_HEIGHT);
            }
        }

        this.background.updateAndRender(ctx);

        if (this.timelineState === "INTRO") {
            this.drawGlowText("Sorting Visualizer", MID_X, 120, 24, "300", "rgba(0,0,0,0)", "#dddddd");
            this.drawGlowText("Quick Sort vs Heap Sort", MID_X, 160, 18, "400", "rgba(0,0,0,0)", "#dddddd");
            this.drawGlowText("QUICK", MID_X, 830, 95, "bold", "#ff2a5f");
            this.drawGlowText("VS", MID_X, 960, 45, "italic", "#a020f0");
            this.drawGlowText("HEAP", MID_X, 1090, 95, "bold", "#00f0ff");
            this.currentTimelineTime += 1 / FPS;
            if (this.currentTimelineTime >= INTRO_DURATION) { this.timelineState = "SORTING"; this.currentTimelineTime = 0; }
        } else if (this.timelineState === "SORTING" || this.timelineState === "HOLD") {
            ctx.strokeStyle = "rgba(255,255,255,0.15)";
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(MID_X, 280); ctx.lineTo(MID_X, 1700); ctx.stroke();
            this.drawGlowText("SORTING VISUALIZER", MID_X, 120, 36, "bold", "#a020f0");
            this.drawGlowText("QUICK SORT   vs   HEAP SORT", MID_X, 180, 20, "bold", "rgba(0,0,0,0)", "#dddddd");
            this.drawGlowText("QUICK SORT", 260, 250, 24, "bold", "#ff2a5f", "#ff5588");
            this.drawGlowText("HEAP SORT", 820, 250, 24, "bold", "#00f0ff", "#55ffff");
            this.drawGlowText("VS", MID_X, 960, 22, "bold", "#ffffff");
            if (this.timelineState === "SORTING") {
                this.sortingFrameIndex += 2;
                if (this.sortingFrameIndex >= this.engine.snapshots.length) { this.timelineState = "HOLD"; this.currentTimelineTime = 0; }
            } else if (this.timelineState === "HOLD") {
                this.currentTimelineTime += 1 / FPS;
                if (this.currentTimelineTime >= HOLD_DURATION) { this.timelineState = "OUTRO"; this.currentTimelineTime = 0; }
            }
        } else if (this.timelineState === "OUTRO") {
            this.drawGlowText("THANKS", MID_X, 760, 90, "bold", "#00f0ff");
            this.drawGlowText("FOR", MID_X, 900, 60, "bold", "#a020f0");
            this.drawGlowText("WATCHING", MID_X, 1040, 90, "bold", "#ff2a5f");
            this.currentTimelineTime += 1 / FPS;
            if (this.currentTimelineTime >= OUTRO_DURATION) {
                this.timelineState = "FINISHED";
                if (this.isExporting) { // 僅在啟用匯出時才發送結束信號
                    this.finishExport();
                }
                return;
            }
        }
        
        if (this.isExporting) {
            // --- Pipe Output ---
            canvas.toBlob(blob => this.sendFrameToPipe(blob), 'image/png');
        }

        if (this.timelineState !== "FINISHED") {
            this.animationFrameId = requestAnimationFrame(() => this.render());
        }
    }

    start() {
        startBtn.disabled = true;
        this.engine.precalculateTraces();
        const sortingSeconds = (this.engine.snapshots.length / 2) / FPS;
        const totalDuration = INTRO_DURATION + sortingSeconds + HOLD_DURATION + OUTRO_DURATION;
        this.audio.schedulePeacefulMelody(totalDuration);
        this.render();
    }
}

const app = new VisualizerApp();
startBtn.addEventListener('click', () => app.start());

