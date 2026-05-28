import { IdeRenderer } from './ideRenderer.js';

const canvas = document.getElementById('videoCanvas');
const ctx = canvas.getContext('2d');
let ide; // Declare ide here, initialize after config loads

// 實時自適應畫布大小
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const sourceFiles = {
    'index.html': ['<!DOCTYPE html>', '<html>', '<head>', '  <link rel="stylesheet" href="style.css">', '</head>', '<body>', '  <canvas id="stage"></canvas>', '  <script src="main.js"></script>', '</body>', '</html>'],
    'style.css': ['html, body {', '  margin: 0;', '  padding: 0;', '  background: #111;', '  overflow: hidden;', '}', '#stage {', '  width: 100vw;', '  height: 100vh;', '}'],
    'main.js': [
        'import { RainbowSort } from "./sort.js";', 
        'const canvas = document.getElementById("stage");', 
        'const ctx = canvas.getContext("2d");', 
        '', 
        'function init() {', 
        '  const data = Array.from({ length: 360 }, (_, i) => i);', 
        '  shuffle(data);', 
        '  // Execute hard work...', 
        '  RainbowSort.start(data);', 
        '}'
    ]
};

const fileList = Object.keys(sourceFiles);
let frame = 0;

function renderRainbowSortAnimation(f) {
    // 預留的彩虹排序正片繪製邏輯
    ctx.fillStyle = '#abb2bf';
    ctx.font = '20px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText(`Rainbow Sort Playing... Frame: ${f}`, canvas.width / 2, canvas.height / 2);
}

function renderVideoTimeline(currentFrame) {
    ctx.fillStyle = '#111111';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (!ide) { // Ensure ide is initialized before rendering
        console.warn("IDE Renderer not initialized yet.");
        return;
    }

    if (currentFrame < 120) {
        let activeFile = 'index.html';
        let activeIndex = 0;

        if (currentFrame >= 30 && currentFrame < 60) {
            activeFile = 'style.css';
            activeIndex = 1;
        } else if (currentFrame >= 60) {
            activeFile = 'main.js';
            activeIndex = 2;
        }

        const linesToDraw = sourceFiles[activeFile];
        ide.render(ctx, canvas.width, canvas.height, fileList, activeIndex, linesToDraw);
    } else {
        renderRainbowSortAnimation(currentFrame - 120);
    }
}

// 驅動動畫循環
function loop() {
    renderVideoTimeline(frame);
    frame = (frame + 1) % 240; // 循環播放整體效果
    requestAnimationFrame(loop);
}

// Function to load config and start the main logic
async function initIdePluginAndLoop() {
    try {
        const response = await fetch('./config.json');
        const config = await response.json();
        ide = new IdeRenderer(config);
        console.log('IDE Renderer initialized with config:', config);
        loop(); // Start the animation loop after config is loaded
    } catch (error) {
        console.error('Failed to load IDE config:', error);
    }
}

initIdePluginAndLoop();

