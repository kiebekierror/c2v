// js/FreezeSpreadEffect.js
// 霜凍蔓延（生命停止）

class FreezeSpreadEffect extends Effect {
  constructor(params = {}) {
    super(params);
    this.w = params.width || 1920;
    this.h = params.height || 1080;
    this.branches = params.branches || 80;
  }

  render(ctx) {
    const alpha = this.getAlpha();
    if (alpha <= 0) return;

    const p = this.elapsed / this.duration;

    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.strokeStyle = `rgba(200,230,255,0.8)`;
    ctx.lineWidth = 1;

    for (let i = 0; i < this.branches; i++) {
      const corner = i % 4;

      let x = corner === 0 ? 0 : corner === 1 ? this.w : corner === 2 ? this.w : 0;
      let y = corner === 0 ? 0 : corner === 1 ? 0 : corner === 2 ? this.h : this.h;

      const angle = this.rand() * Math.PI * 2;
      const len = (this.rand() * 400 + 200) * p;

      const dx = Math.cos(angle) * len;
      const dy = Math.sin(angle) * len;

      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + dx, y + dy);
      ctx.stroke();
    }

    ctx.restore();
  }
}

