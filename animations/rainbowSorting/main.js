// --- Configuration Constants ---
const canvas = document.getElementById('mainCanvas');
const ctx = canvas.getContext('2d');
const startBtn = document.getElementById('start-btn');
const statusText = document.getElementById('status');

const FPS = 60;
const BAR_HEIGHT = 4;        
const TOTAL_ELEMENTS = Math.floor((1920 - 1) / 5); // ~383 elements
const CANVAS_WIDTH = 1080;
const CANVAS_HEIGHT = 1920;
const MID_X = CANVAS_WIDTH / 2;

const INTRO_DURATION = 2.0;
const HOLD_DURATION = 2.0;   
const OUTRO_DURATION = 2.0;

// --- 1. Audio Engine Manager (Calm & Harmonious Ambient Soundscape) ---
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
        
        // Hard locked massive volume booster (5.0 factor) for premium YouTube standard
        this.mainGainNode.gain.setValueAtTime(5.0, this.audioCtx.currentTime);
        this.mainGainNode.connect(this.audioCtx.destination);
    }

    // Pre-schedule a beautiful, cinematic pentatonic ambient drone pad to eliminate rAF overhead
    schedulePeacefulMelody(totalDuration) {
        this.init();
        this.stop(); 

        const now = this.audioCtx.currentTime;
        
        // Deep, peaceful, and harmonious chord progression (Am9 - Fmaj7 - Cmaj7)
        const chordProgression = [
            // [110.00, 130.81, 164.81, 196.00], // Am7 texture (A2, C3, E3, G3)
            // [87.31,  130.81, 174.61, 218.27], // Fmaj7 texture (F2, C3, F3, A3)
            // [130.81, 164.81, 196.00, 261.63]  // Cmaj7 texture (C3, E3, G3, C4)
            [10.11, 20.22, 30.33, 40.44], // Am7 texture (A2, C3, E3, G3)
            [10.11, 20.22, 30.33, 40.44], // Fmaj7 texture (F2, C3, F3, A3)
            [10.11, 20.22, 30.33, 40.44]  // Cmaj7 texture (C3, E3, G3, C4)
        ];

        const sectionDuration = totalDuration / chordProgression.length;

        // Spawn 4 synchronized structural sound waves for lush cinematic harmony
        for (let i = 0; i < 4; i++) {
            const osc = this.audioCtx.createOscillator();
            const gainNode = this.audioCtx.createGain();

            osc.type = 'sine'; // Softest pure sine wave format for smooth listening

            // Create gentle volume attack envelopes
            gainNode.gain.setValueAtTime(0, now);
            gainNode.gain.linearRampToValueAtTime(0.06, now + 1.5); 

            // Schedule graceful frequency transitions over time
            chordProgression.forEach((chord, sectionIdx) => {
                const startTime = now + (sectionIdx * sectionDuration);
                osc.frequency.setTargetAtTime(chord[i], startTime, 0.6);
            });

            // Gentle fade out at video completion tail end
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

// --- 2. Particle & Mesh Background System (Full-screen Space Grid) ---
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
        for (let i = 0; i < this.width; i += 120) {
            this.gridLines.push({ x1: i, y1: 0, x2: i, y2: this.height });
        }
        for (let j = 0; j < this.height; j += 120) {
            this.gridLines.push({ x1: 0, y1: j, x2: this.width, y2: j });
        }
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
        // Draw cyber geometric structural background meshes
        context.lineWidth = 1;
        context.strokeStyle = "rgba(45, 55, 95, 0.15)";
        for (let i = 0; i < this.gridLines.length; i++) {
            const line = this.gridLines[i];
            context.beginPath(); context.moveTo(line.x1, line.y1); context.lineTo(line.x2, line.y2); context.stroke();
        }

        // Simulate circuit flow line streams
        this.spawnParticle();
        
        // High-performance reverse loop utilizing O(1) swap-and-pop eviction to eliminate GC stuttering
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx; 
            p.y += p.vy; 
            p.life--;

            if (p.life <= 0) {
                // O(1) Memory management optimization bypasses array re-indexing completely
                const lastIdx = this.particles.length - 1;
                this.particles[i] = this.particles[lastIdx];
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

// --- 3. Sorting Execution Engine (Complete Precalculated Snapshot Arrays) ---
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

        // QuickSort Trace Generator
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

        // HeapSort Trace Generator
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
            const qSnap = quickStates[i] || quickStates[quickStates.length - 1];
            const hSnap = heapStates[i] || heapStates[heapStates.length - 1];
            this.snapshots.push({ left: qSnap, right: hSnap });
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

        this.recordedChunks = [];
        this.mediaRecorder = null;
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
        ctx.fillText(text, x, y); 
        ctx.restore();
    }

// 在 main.js 的 render 循環中
async sendFrameToPipe(blob) {
    await fetch('http://localhost:3000', {
        method: 'POST',
        body: blob,
        headers: { 'Content-Type': 'application/octet-stream' }
    });
}
    
    render() {
        // =====================================================================
        // LAYER 1: Base Dark Tech Core Wall Clear Pass
        // =====================================================================
        ctx.fillStyle = '#05050b';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        // =====================================================================
        // LAYER 2: Dual Dynamic Turbulent Rainbow Rivers (Only within open Window Channels)
        // =====================================================================
        if (this.timelineState === "SORTING" || this.timelineState === "HOLD") {
            const opIdx = Math.min(this.sortingFrameIndex, this.engine.snapshots.length - 1);
            const op = this.engine.snapshots[opIdx];
            
            // Advance separate offsets to establish distinctive flow patterns
            this.leftRainbowOffset += this.leftSpeed;
            this.rightRainbowOffset += this.rightSpeed;

            for (let idx = 0; idx < TOTAL_ELEMENTS; idx++) {
                const yCoord = 280 + idx * 3.7;
                const maxBarWidth = 460;

                // Left Window Render Pass (Quick Sort) - 65% lightness creates a vivid glowing river
                const qVal = op.left[idx];
                const qWidth = ((qVal + 1) / TOTAL_ELEMENTS) * maxBarWidth;
                const qHue = (qVal / TOTAL_ELEMENTS) * 280 + this.leftRainbowOffset;
                ctx.fillStyle = `hsl(${qHue % 360}, 100%, 65%)`;
                ctx.fillRect(MID_X - qWidth, yCoord, qWidth, BAR_HEIGHT);

                // Right Window Render Pass (Heap Sort)
                const hVal = op.right[idx];
                const hWidth = ((hVal + 1) / TOTAL_ELEMENTS) * maxBarWidth;
                const hHue = (hVal / TOTAL_ELEMENTS) * 280 + this.rightRainbowOffset;
                ctx.fillStyle = `hsl(${hHue % 360}, 100%, 65%)`;
                ctx.fillRect(MID_X, yCoord, hWidth, BAR_HEIGHT);
            }
        }

        // =====================================================================
        // LAYER 3: Ambient Grid Structures & Full-Screen Flow Particles
        // =====================================================================
        // Drawn on top so lines/particles elegantly cross through open window views seamlessly
        this.background.updateAndRender(ctx);

        // =====================================================================
        // LAYER 4: Static UI Typography Overlay Panels (Preserving neon text assets)
        // =====================================================================
        if (this.timelineState === "INTRO") {
            this.drawGlowText("Sorting Visualizer", MID_X, 120, 24, "300", "rgba(0,0,0,0)", "#dddddd");
            this.drawGlowText("Quick Sort vs Heap Sort", MID_X, 160, 18, "400", "rgba(0,0,0,0)", "#dddddd");
            this.drawGlowText("QUICK", MID_X, 830, 95, "bold", "#ff2a5f");
            this.drawGlowText("VS", MID_X, 960, 45, "italic", "#a020f0");
            this.drawGlowText("HEAP", MID_X, 1090, 95, "bold", "#00f0ff");

            this.currentTimelineTime += 1 / FPS;
            if (this.currentTimelineTime >= INTRO_DURATION) {
                this.timelineState = "SORTING";
                this.currentTimelineTime = 0;
            }
        } 
        else if (this.timelineState === "SORTING" || this.timelineState === "HOLD") {
            ctx.strokeStyle = "rgba(255,255,255,0.15)";
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(MID_X, 280); ctx.lineTo(MID_X, 1700); ctx.stroke();

            this.drawGlowText("SORTING VISUALIZER", MID_X, 120, 36, "bold", "#a020f0");
            this.drawGlowText("QUICK SORT   vs   HEAP SORT", MID_X, 180, 20, "bold", "rgba(0,0,0,0)", "#dddddd");
            this.drawGlowText("QUICK SORT", 260, 250, 24, "bold", "#ff2a5f", "#ff5588");
            this.drawGlowText("HEAP SORT", 820, 250, 24, "bold", "#00f0ff", "#55ffff");
            this.drawGlowText("VS", MID_X, 960, 22, "bold", "#ffffff");
            this.drawGlowText("Comparing algorithms...", 280, 1750, 18, "400", "rgba(0,0,0,0)", "#00f0ff");
            this.drawGlowText(`${TOTAL_ELEMENTS} elements per side`, 800, 1750, 18, "400", "rgba(0,0,0,0)", "#ff2a5f");

            if (this.timelineState === "SORTING") {
                let stepsPerFrame = 2;
                if (this.sortingFrameIndex > this.engine.quickTotalSteps || this.sortingFrameIndex > this.engine.heapTotalSteps) {
                    stepsPerFrame = 8; // Intelligent async algorithm dynamic sync catch up acceleration
                }
                this.sortingFrameIndex += stepsPerFrame;

                if (this.sortingFrameIndex >= this.engine.snapshots.length) {
                    this.timelineState = "HOLD";
                    this.currentTimelineTime = 0;
                }
            } else if (this.timelineState === "HOLD") {
                this.currentTimelineTime += 1 / FPS;
                if (this.currentTimelineTime >= HOLD_DURATION) {
                    this.timelineState = "OUTRO";
                    this.currentTimelineTime = 0;
                }
            }
        } 
        else if (this.timelineState === "OUTRO") {
            this.drawGlowText("THANKS", MID_X, 760, 90, "bold", "#00f0ff");
            this.drawGlowText("FOR", MID_X, 900, 60, "bold", "#a020f0");
            this.drawGlowText("WATCHING", MID_X, 1040, 90, "bold", "#ff2a5f");
            
            // AI Production Credits Footer Interface Layout Placement
            this.drawGlowText("MAKE BY AI", MID_X, 1220, 22, "normal", "rgba(0,0,0,0)", "#ffffff");

            this.currentTimelineTime += 1 / FPS;
            if (this.currentTimelineTime >= OUTRO_DURATION) {
                this.timelineState = "FINISHED";
                if (this.mediaRecorder && this.mediaRecorder.state !== "inactive") {
                    this.mediaRecorder.stop();
                }
                this.audio.stop();
                statusText.innerText = "Export Complete!";
                startBtn.disabled = false;
                cancelAnimationFrame(this.animationFrameId);
                return;
            }
        }
        
        canvas.toBlob(async (blob) => {
            await this.sendFrameToPipe(blob);
        }, 'image/png');

        if (this.timelineState !== "FINISHED") {
            this.animationFrameId = requestAnimationFrame(() => this.render());
        }
    }

    start() {
        startBtn.disabled = true;
        statusText.innerText = "Pre-rendering Harmonic Scales & Capturing Framerate Stream...";

        // 1. One-shot execution precalculations remove performance bottlenecks out of rAF loops
        this.engine.precalculateTraces();
        
        // 2. Identify the faster algorithm dynamically and scale its river velocity by 20%
        const baseSpeed = 5.0;
        if (this.engine.quickTotalSteps < this.engine.heapTotalSteps) {
            this.leftSpeed = baseSpeed * 1.2; // Quick Sort is faster, flows 20% quicker
            this.rightSpeed = baseSpeed;
        } else {
            this.leftSpeed = baseSpeed;
            this.rightSpeed = baseSpeed * 1.2; // Heap Sort is faster
        }

        // 3. Bake and schedule the gorgeous ambient soundscape progression across the track length
        const sortingSeconds = (this.engine.snapshots.length / 2) / FPS; 
        const totalDuration = INTRO_DURATION + sortingSeconds + HOLD_DURATION + OUTRO_DURATION;
        this.audio.schedulePeacefulMelody(totalDuration);

        this.timelineState = "INTRO";
        this.currentTimelineTime = 0;
        this.sortingFrameIndex = 0;
        this.recordedChunks = [];

        const stream = canvas.captureStream(FPS);
        if (this.audio.audioCtx) {
            const audioDestination = this.audio.audioCtx.createMediaStreamDestination();
            this.audio.mainGainNode.connect(audioDestination);
            stream.addTrack(audioDestination.stream.getAudioTracks()[0]);
        }

        try {
            this.mediaRecorder = new MediaRecorder(stream, { mimeType: 'video/webm; codecs=vp9' });
        } catch (e) {
            this.mediaRecorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
        }

        this.mediaRecorder.ondataavailable = (e) => {
            if (e.data && e.data.size > 0) this.recordedChunks.push(e.data);
        };

        this.mediaRecorder.onstop = () => {
            const blob = new Blob(this.recordedChunks, { type: 'video/webm' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `Sorting_Visualizer_V9${Date.now()}.webm`;
            document.body.appendChild(a);
            a.click();
            setTimeout(() => {
                document.body.removeChild(a);
                window.URL.revokeObjectURL(url);
            }, 100);
        };

        this.mediaRecorder.start();
        if (this.animationFrameId) cancelAnimationFrame(this.animationFrameId);
        this.render();
    }
}

// --- App Entry Run Activation ---
const app = new VisualizerApp();
startBtn.addEventListener('click', () => app.start());

