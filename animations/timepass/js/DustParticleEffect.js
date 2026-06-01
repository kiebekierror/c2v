// js/DustParticleEffect.js
// 灰塵粒子（緩慢漂浮）

class DustParticleEffect extends Effect {
  constructor(params = {}) {
    super(params);

    const count = params.count || 80;
    const w = params.width || 1920;
    const h = params.height || 1080;

    this.particles = [];
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: this.rand() * w,
        y: this.rand() * h,
        r: this.rand() * 2 + 0.5,
        vx: (this.rand() - 0.5) * 0.05,
        vy: (this.rand() - 0.5) * 0.05
      });
    }

    this.w = w;
    this.h = h;
  }

  update(dt) {
    super.update(dt);

    this.particles.forEach(p => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      if (p.x < 0) p.x += this.w;
      if (p.x > this.w) p.x -= this.w;
      if (p.y < 0) p.y += this.h;
      if (p.y > this.h) p.y -= this.h;
    });
  }

  render(ctx) {
    const alpha = this.getAlpha();
    if (alpha <= 0) return;

    ctx.save();
    ctx.globalAlpha *= alpha * 0.6;
    ctx.fillStyle = 'white';

    this.particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();
  }
}
