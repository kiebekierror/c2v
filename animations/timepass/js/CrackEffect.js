// js/CrackEffect.js
// 裂痕（老化開始）

class CrackEffect extends Effect {
  constructor(params = {}) {
    super(params);

    const count = params.count || 12;
    const w = params.width || 1920;
    const h = params.height || 1080;

    this.lines = [];
    for (let i = 0; i < count; i++) {
      const x = this.rand() * w;
      const y = this.rand() * h;
      const len = this.rand() * 300 + 150;
      const angle = this.rand() * Math.PI * 2;

      this.lines.push({ x, y, len, angle });
    }
  }

  render(ctx) {
    const alpha = this.getAlpha();
    if (alpha <= 0) return;

    const p = this.elapsed / this.duration;

    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.strokeStyle = `rgba(255,255,255,0.5)`;
    ctx.lineWidth = 1;

    this.lines.forEach(l => {
      const dx = Math.cos(l.angle) * l.len * p;
      const dy = Math.sin(l.angle) * l.len * p;

      ctx.beginPath();
      ctx.moveTo(l.x, l.y);
      ctx.lineTo(l.x + dx, l.y + dy);
      ctx.stroke();
    });

    ctx.restore();
  }
}

