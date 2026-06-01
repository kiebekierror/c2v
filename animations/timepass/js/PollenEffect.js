// js/PollenEffect.js
// 花粉（向上飄）

class PollenEffect extends Effect {
  constructor(params = {}) {
    super(params);

    const count = params.count || 60;
    const w = params.width || 1920;
    const h = params.height || 1080;

    this.particles = [];
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: this.rand() * w,
        y: this.rand() * h,
        r: this.rand() * 3 + 1,
        vy: - (this.rand() * 0.05 + 0.02),
        vx: (this.rand() - 0.5) * 0.05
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

      if (p.y < -20) {
        p.y = this.h + 20;
        p.x = this.rand() * this.w;
      }
    });
  }

  render(ctx) {
    const alpha = this.getAlpha();
    if (alpha <= 0) return;

    ctx.save();
    ctx.globalAlpha *= alpha * 0.7;
    ctx.fillStyle = 'rgba(255,255,200,1)';

    this.particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();
  }
}

