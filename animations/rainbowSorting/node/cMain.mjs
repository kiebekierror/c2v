const { createCanvas } = require('canvas');
const { spawn } = require('child_process');
const fs = require('fs');

// --- Configuration Constants ---
const FPS = 60;
const BAR_HEIGHT = 4;        
const TOTAL_ELEMENTS = Math.floor((1920 - 1) / 5); 
const CANVAS_WIDTH = 1080;
const CANVAS_HEIGHT = 1920;
const MID_X = CANVAS_WIDTH / 2;

const INTRO_DURATION = 2.0;
const HOLD_DURATION = 2.0;   
const OUTRO_DURATION = 2.0;

const canvas = createCanvas(CANVAS_WIDTH, CANVAS_HEIGHT);
const ctx = canvas.getContext('2d');

// --- 1. Particle & Mesh Background System ---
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
        context.lineWidth = 1;
        context.strokeStyle = "rgba(45, 55, 95, 0.15)";
        for (let i = 0; i < this.gridLines.length; i++) {
            const line = this.gridLines[i];
            context.beginPath(); context.moveTo(line.x1, line.y1); context.lineTo(line.x2, line.y2); context.stroke();
        }

        this.spawnParticle();
        
        // Optimize loop via O(1) swap-and-pop
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx; 
            p.y += p.vy; 
            p.life--;

            if (p.life <= 0) {
                const lastIdx = this.particles.length - 1;
                this.particles[i] = this.particles[lastIdx];
                this.particles.pop();
                continue;
            }

            const alpha = p.life / p.maxLife;
            // Fallback for gradient in node-canvas
            const gradient = context.createLinearGradient(p.x, p.y, p.x - p.vx * 5, p.y - p.vy * 5);
            gradient.addColorStop(0, `hsla(${p.hue}, 100%, 75%, ${alpha})`);
            gradient.addColorStop(1, `hsla(${p.hue}, 100%, 50%, 0)`);

            context.lineWidth = 2.0;
            context.strokeStyle = gradient;
            context.beginPath(); context.moveTo(p.x, p.y); context.lineTo(p.x - p.vx * 15, p.y - p.vy * 15); context.stroke();
        }
    }
}

// --- 2. Sorting Execution Engine ---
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
            const qSnap = quickStates[i] || quickStates[quickStates.length - 1];
            const hSnap = heapStates[i] || heapStates[heapStates.length - 1];
            this.snapshots.push({ left: qSnap, right: hSnap });
        }
        
        this.quickTotalSteps = quickStates.length;
        this.heapTotalSteps = heapStates.length;
    }
}

// --- 3. Main Visualizer Application Core ---
class VisualizerApp {
    constructor() {
        this.background = new ParticleSystem(CANVAS_WIDTH, CANVAS_HEIGHT);
        this.engine = new SortingEngine(TOTAL_ELEMENTS);

        this.timelineState = "INTRO"; 
        this.currentTimelineTime = 0;
        this.sortingFrameIndex = 0;
        
        this.leftRainbowOffset = 0;
        this.rightRainbowOffset = 0;
        this.leftSpeed = 4.5;
        this.rightSpeed = 4.5;
    }

    drawGlowText(text, x, y, fontSize, fontStyle, glowColor, textColor = "#ffffff") {
        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        // Node-canvas standard fallback font mapping
        ctx.font = `${fontStyle} ${fontSize}px sans-serif`;
        ctx.shadowBlur = 25;
        ctx.shadowColor = glowColor;
        ctx.fillStyle = textColor;
        ctx.fillText(text, x, y);
        ctx.fillText(text, x, y); 
        ctx.restore();
    }

    renderFrame() {
        // Clear Pass
        ctx.fillStyle = '#05050b';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        // Sorting Logic Render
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
                const qHue = (qVal / TOTAL_ELEMENTS) * 280 + this.leftRainbowOffset;
                ctx.fillStyle = `hsl(${qHue % 360}, 100%, 65%)`;
                ctx.fillRect(MID_X - qWidth, yCoord, qWidth, BAR_HEIGHT);

                const hVal = op.right[idx];
                const hWidth = ((hVal + 1) / TOTAL_ELEMENTS) * maxBarWidth;
                const hHue = (hVal / TOTAL_ELEMENTS) * 280 + this.rightRainbowOffset;
                ctx.fillStyle = `hsl(${hHue % 360}, 100%, 65%)`;
                ctx.fillRect(MID_X, yCoord, hWidth, BAR_HEIGHT);
            }
        }

        // Particle Render
        this.background.updateAndRender(ctx);

        // Typography Overlays & State Management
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
                    stepsPerFrame = 8; 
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
            this.drawGlowText("MAKE BY AI", MID_X, 1220, 22, "normal", "rgba(0,0,0,0)", "#ffffff");

            this.currentTimelineTime += 1 / FPS;
            if (this.currentTimelineTime >= OUTRO_DURATION) {
                this.timelineState = "FINISHED";
            }
        }
    }

    init() {
        this.engine.precalculateTraces();
        
        const baseSpeed = 5.0;
        if (this.engine.quickTotalSteps < this.engine.heapTotalSteps) {
            this.leftSpeed = baseSpeed * 1.2; 
            this.rightSpeed = baseSpeed;
        } else {
            this.leftSpeed = baseSpeed;
            this.rightSpeed = baseSpeed * 1.2;
        }

        this.timelineState = "INTRO";
        this.currentTimelineTime = 0;
        this.sortingFrameIndex = 0;
    }
}

// --- 4. FFmpeg Export Pipeline (Handles Stream Backpressure) ---
async function startExport() {
    const app = new VisualizerApp();
    app.init();

    const outputPath = 'output_sorting_visualizer.mp4';
    
    // Configured for high quality, fast encoding, no audio payload
    const ffmpegArgs = [
        '-y', 
        '-f', 'image2pipe', 
        '-vcodec', 'png', 
        '-r', FPS.toString(), 
        '-i', '-', 
        '-c:v', 'libx264', 
        '-pix_fmt', 'yuv420p', 
        '-preset', 'fast', 
        '-crf', '18',
        '-an', // Disable audio completely
        outputPath
    ];

    console.log(`[INFO] Spawning FFmpeg...`);
    const ffmpegProcess = spawn('ffmpeg', ffmpegArgs);

    ffmpegProcess.stderr.on('data', (data) => {
        // Uncomment to debug FFmpeg process logs
        // console.log(data.toString());
    });

    return new Promise((resolve, reject) => {
        let frameCount = 0;

        // Async loop to handle Node.js buffer stream backpressure properly
        function writeNextFrame() {
            if (app.timelineState === "FINISHED") {
                ffmpegProcess.stdin.end();
                console.log(`[SUCCESS] Rendering complete. Exporting to ${outputPath}`);
                return;
            }

            app.renderFrame();
            const buffer = canvas.toBuffer('image/png');
            const canWrite = ffmpegProcess.stdin.write(buffer);
            frameCount++;

            if (frameCount % 100 === 0) {
                process.stdout.write(`\r[INFO] Rendered ${frameCount} frames...`);
            }

            // Stream control: Wait for drain event if buffer is full
            if (!canWrite) {
                ffmpegProcess.stdin.once('drain', writeNextFrame);
            } else {
                setImmediate(writeNextFrame);
            }
        }

        ffmpegProcess.on('close', (code) => {
            if (code === 0) resolve();
            else reject(new Error(`FFmpeg exited with code ${code}`));
        });

        // Start processing loop
        writeNextFrame();
    });
}

startExport().catch(console.error);

