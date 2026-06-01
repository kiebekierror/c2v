// js/MossSpreadEffect.js
// 苔蘚擴散（生命蔓延）

class MossSpreadEffect extends Effect {
  constructor(params = {}) {
    super(params);
    this.w = params.width || 1920;
    this.h = params.height || 1080;
    this.count = params.count || 200;
  }

  render(ctx) {
    const alpha = this.getAlpha();
    if (alpha <= 0) return;

    const p = this.elapsed / this.duration;

    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = `rgba(40,120,40,0.5)`;

    for (let i = 0; i < this.count; i++) {
      const x = this.rand() * this.w;
      const y = this.rand() * this.h;
      const r = (this.rand() * 30 + 5) * p;

      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}

