// js/ShadowErosionEffect.js
// 剪影粉化（生命離開 → 骨化開始）

class ShadowErosionEffect extends Effect {
  constructor(params = {}) {
    super(params);
    this.w = params.width || 1920;
    this.h = params.height || 1080;
    this.count = params.count || 250;
  }

  render(ctx) {
    const alpha = this.getAlpha();
    if (alpha <= 0) return;

    const p = this.elapsed / this.duration;

    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.globalCompositeOperation = 'destination-out';

    for (let i = 0; i < this.count; i++) {
      const x = this.rand() * this.w;
      const y = this.rand() * this.h;
      const r = (this.rand() * 12 + 3) * p;

      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}

