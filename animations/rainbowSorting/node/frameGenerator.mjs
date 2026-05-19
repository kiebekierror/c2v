// c2v/animations/rainbowSorting/node/frameGenerator.mjs
export class FrameGenerator {
    constructor(canvas, ctx) {
        this.canvas = canvas;
        this.ctx = ctx;
    }

    draw(snapshot, offsets) {
        const ctx = this.ctx;
        ctx.fillStyle = '#05050b';
        ctx.fillRect(0, 0, 1080, 1920);

        for (let idx = 0; idx < snapshot.left.length; idx++) {
            const y = 280 + idx * 3.7;
            const qWidth = ((snapshot.left[idx] + 1) / 383) * 460;
            ctx.fillStyle = `hsl(${(snapshot.left[idx] / 383) * 280 + offsets.left}, 100%, 65%)`;
            ctx.fillRect(540 - qWidth, y, qWidth, 4);
            
            const hWidth = ((snapshot.right[idx] + 1) / 383) * 460;
            ctx.fillStyle = `hsl(${(snapshot.right[idx] / 383) * 280 + offsets.right}, 100%, 65%)`;
            ctx.fillRect(540, y, hWidth, 4);
        }
    }
}

