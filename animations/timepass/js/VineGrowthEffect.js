// js/VineGrowthEffect.js
// 藤蔓生長（生命重新佔據）

class VineGrowthEffect extends Effect {
  constructor(params = {}) {
    super(params);

    const count = params.branches || 12;
    const w = params.width || 1920;
    const h = params.height || 1080;

    this.branches = [];
    for (let i = 0; i < count; i++) {
      const x = this.rand() * w;
      const y = h + this.rand() * 100; // 從畫面下方生長
      const len = this.rand() * 400 + 200;
      const angle = - (this.rand() * 0.8 + 0.4); // 向上

      this.branches.push({ x, y, len, angle });
    }

    this.w = w;
    this.h = h;
  }

  render(ctx) {
    const alpha = this.getAlpha();
    if (alpha <= 0) return;

    const p = this.elapsed / this.duration;

    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.strokeStyle = 'rgba(80,200,80,0.9)';
    ctx.lineWidth = 4;

    this.branches.forEach(b => {
      const len = b.len * p;
      const dx = Math.cos(b.angle) * len;
      const dy = Math.sin(b.angle) * len;

      ctx.beginPath();
      ctx.moveTo(b.x, b.y);
      ctx.lineTo(b.x + dx, b.y + dy);
      ctx.stroke();
    });

    ctx.restore();
  }
}

