// js/HeatDeathEffect.js
// 熱死亡（生命終結 → 靜止）

class HeatDeathEffect extends Effect {
  constructor(params = {}) {
    super(params);
  }

  render(ctx) {
    const alpha = this.getAlpha();
    if (alpha <= 0) return;

    const p = this.elapsed / this.duration;

    ctx.save();
    ctx.globalAlpha *= alpha * 0.6;
    ctx.fillStyle = `rgba(0,0,0,${p})`;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.restore();
  }
}

