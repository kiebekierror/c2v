// js/LeafMaskEffect.js
// 落葉遮罩（自然遮擋 → 揭露下一幀）

class LeafMaskEffect extends Effect {
  constructor(params = {}) {
    super(params);

    const count = params.count || 25;
    const w = params.width || 1920;
    const h = params.height || 1080;

    this.leaves = [];
    for (let i = 0; i < count; i++) {
      this.leaves.push({
        x: this.rand() * w,
        y: -this.rand() * h,
        size: this.rand() * 40 + 20,
        vy: this.rand() * 0.25 + 0.1,
        vx: (this.rand() - 0.5) * 0.1,
        rot: this.rand() * Math.PI * 2,
        vr: (this.rand() - 0.5) * 0.002
      });
    }

    this.w = w;
    this.h = h;
  }

  update(dt) {
    super.update(dt);

    this.leaves.forEach(l => {
      l.x += l.vx * dt;
      l.y += l.vy * dt;
      l.rot += l.vr * dt;

      if (l.y > this.h + 50) {
        l.y = -50;
        l.x = this.rand() * this.w;
      }
    });
  }

  render(ctx) {
    const alpha = this.getAlpha();
    if (alpha <= 0) return;

    ctx.save();
    ctx.globalAlpha *= alpha;

    ctx.fillStyle = 'rgba(200,120,40,0.9)';

    this.leaves.forEach(l => {
      ctx.save();
      ctx.translate(l.x, l.y);
      ctx.rotate(l.rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, l.size * 0.4, l.size, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    ctx.restore();
  }
}

