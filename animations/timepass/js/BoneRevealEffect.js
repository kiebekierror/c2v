// js/BoneRevealEffect.js
// 骨骼顯露（骨化完成）

class BoneRevealEffect extends Effect {
  constructor(params = {}) {
    super(params);
    this.w = params.width || 1920;
    this.h = params.height || 1080;
  }

  render(ctx) {
    const alpha = this.getAlpha();
    if (alpha <= 0) return;

    const p = this.elapsed / this.duration;

    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.globalCompositeOperation = 'screen';

    // 兩個長橢圓，模擬胸腔骨骼
    ctx.fillStyle = `rgba(230,230,230,${0.5 * p})`;

    ctx.beginPath();
    ctx.ellipse(this.w * 0.45, this.h * 0.55, 80 * p, 200 * p, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(this.w * 0.55, this.h * 0.55, 80 * p, 200 * p, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

