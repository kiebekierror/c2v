// js/LightShiftEffect.js
// 色溫變化（overlay 柔光）

class LightShiftEffect extends Effect {
  constructor(params = {}) {
    super(params);
    this.from = params.from || { r: 255, g: 255, b: 255 };
    this.to   = params.to   || { r: 220, g: 255, b: 220 };
  }

  render(ctx) {
    const alpha = this.getAlpha();
    if (alpha <= 0) return;

    const p = this.elapsed / this.duration;

    const r = this.from.r + (this.to.r - this.from.r) * p;
    const g = this.from.g + (this.to.g - this.from.g) * p;
    const b = this.from.b + (this.to.b - this.from.b) * p;

    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.globalCompositeOperation = 'overlay';
    ctx.fillStyle = `rgba(${r},${g},${b},0.35)`;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.restore();
  }
}
