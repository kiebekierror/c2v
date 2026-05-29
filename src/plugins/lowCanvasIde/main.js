import { IdeRenderer } from './ideRenderer.js';

const canvas = document.getElementById('videoCanvas');
const ctx = canvas.getContext('2d');

// 實時自適應畫布大小
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let ide;
let config;
let fileList;
let frame = 0;

function renderRainbowSortAnimation(f) {
    const animConfig = config.timeline.animation;
    ctx.fillStyle = animConfig.color;
    ctx.font = animConfig.font;
    ctx.textAlign = 'center';
    
    // 渲染動態範本字串
    const text = animConfig.textTemplate.replace('${f}', f);
    ctx.fillText(text, canvas.width / 2, canvas.height / 2);
}

function renderVideoTimeline(currentFrame) {
    ctx.fillStyle = '#111111';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (!ide) return;

    const timeline = config.timeline;

    if (currentFrame < timeline.ideDuration) {
        let activeFile = 'index.html';
        let activeIndex = 0;

        // 依據 config 中定義的 switchPoints 動態判斷當前編輯檔案
        for (const point of timeline.switchPoints) {
            if (currentFrame >= point.start && currentFrame < point.end) {
                activeFile = point.file;
                activeIndex = point.index;
                break;
            }
        }

        const linesToDraw = config.sourceFiles[activeFile];
        ide.render(ctx, canvas.width, canvas.height, fileList, activeIndex, linesToDraw);
    } else {
        renderRainbowSortAnimation(currentFrame - timeline.ideDuration);
    }
}

// 驅動動畫循環
function loop() {
    renderVideoTimeline(frame);
    frame = (frame + 1) % config.timeline.totalFrames;
    requestAnimationFrame(loop);
}

// 異步讀取設定檔並初始化
async function init() {
    try {
        const response = await fetch('./config.json');
        config = await response.json();
        
        fileList = Object.keys(config.sourceFiles);
        ide = new IdeRenderer(config);
        
        loop();
    } catch (error) {
        console.error('Failed to load JSON config:', error);
    }
}

init();

