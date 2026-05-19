// c2v/animations/rainbowSorting/node/export.mjs
import { createCanvas } from 'canvas';
import fs from 'fs';
import { SortingEngine } from './sortingEngine.mjs';
import { FrameGenerator } from './frameGenerator.mjs';

const canvas = createCanvas(1080, 1920);
const ctx = canvas.getContext('2d');
const engine = new SortingEngine(383);
const generator = new FrameGenerator(canvas, ctx);

async function runExport() {
    console.log("計算排序軌跡中...");
    engine.precalculateTraces();
    
    if (!fs.existsSync('./frames')) fs.mkdirSync('./frames');
    
    let leftOffset = 0, rightOffset = 0;
    const lStep = engine.quickTotalSteps < engine.heapTotalSteps ? 6 : 5;
    const rStep = engine.quickTotalSteps < engine.heapTotalSteps ? 5 : 6;

    console.log(`開始渲染，共 ${engine.snapshots.length} 幀...`);
    for (let i = 0; i < engine.snapshots.length; i++) {
        generator.draw(engine.snapshots[i], { left: leftOffset, right: rightOffset });
        leftOffset += lStep; rightOffset += rStep;
        
        fs.writeFileSync(`./frames/frame_${String(i).padStart(5, '0')}.png`, canvas.toBuffer('image/png'));
        if (i % 100 === 0) console.log(`已處理: ${i} 幀`);
    }
    console.log("導出完成，請執行 FFmpeg 合併。");
}

runExport();

