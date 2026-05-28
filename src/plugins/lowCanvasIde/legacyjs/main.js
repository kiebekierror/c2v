import { IdeRenderer } from '../ideRenderer.js';
const canvas = document.getElementById('videoCanvas');
const ctx = canvas.getContext('2d');
let ide; // Declare ide here, initialize after config loads

// 模擬你的專案源碼內容
const sourceFiles = {
    'index.html': ['<!DOCTYPE html>', '<html>', '<head>', '  <link rel="stylesheet" href="style.css">', '</head>', '<body>', '  <canvas id="stage"></canvas>', '  <script src="main.js"></script>', '</body>', '</html>'],
    'style.css': ['html, body {', '  margin: 0;', '  padding: 0;', '  background: #111;', '  overflow: hidden;', '}', '#stage {', '  width: 100vw;', '  height: 100vh;', '}'],
    'main.js': ['import { RainbowSort } from "./sort.js";', 'const canvas = document.getElementById("stage");', 'const ctx = canvas.getContext("2d");', '', 'function init() {', '  const data = Array.from({ length: 360 }, (_, i) => i);', '  shuffle(data);', '  // Execute hard work...', '  RainbowSort.start(data);', '}']
};

const fileList = Object.keys(sourceFiles);

function renderVideoTimeline(currentFrame) {
    // 清空主畫布
    ctx.fillStyle = '#111111';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (!ide) { // Ensure ide is initialized before rendering
        console.warn("IDE Renderer not initialized yet.");
        return;
    }

    if (currentFrame < 120) {
        // --- 階段一：前 2 秒渲染自適應 IDE 畫面 ---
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

        // 呼叫 IDE 渲染類，傳入目前畫布的動態寬高，達成完美自適應
        ide.render(ctx, canvas.width, canvas.height, fileList, activeIndex, linesToDraw);

    } else {
        // --- 階段二：第 120 幀之後，渲染彩虹排序正片 ---
        renderRainbowSortAnimation(currentFrame - 120);
    }
}

// Function to load config and start the main logic
async function initIdePlugin() {
    try {
        const response = await fetch('./config.json');
        const config = await response.json();
        ide = new IdeRenderer(config);
        // Start any further rendering or animation loops here if needed for this legacy file
        console.log('IDE Renderer initialized with config:', config);
    } catch (error) {
        console.error('Failed to load IDE config:', error);
        // Fallback or error handling
    }
}

initIdePlugin(); // Initialize the plugin

