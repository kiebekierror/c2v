class DustParticleEffect extends Effect {
  constructor(params = {}) {
    super(params);
    this.particles = [];
    const count = params.count || 80;
    const w = params.width || 1920;
    const h = params.height || 1080;
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 2 + 0.5,
        vx: (Math.random() - 0.5) * 0.1,
        vy: (Math.random() - 0.5) * 0.1
      });
    }
  }

  update(dt) {
    super.update(dt);
    const w = this.params.width || 1920;
    const h = this.params.height || 1080;
    this.particles.forEach(p => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.x < 0) p.x += w;
      if (p.x > w) p.x -= w;
      if (p.y < 0) p.y += h;
      if (p.y > h) p.y -= h;
    });
  }

  render(ctx) {
    const alpha = this.params.alpha || 0.4;
    ctx.save();
    ctx.fillStyle = `rgba(255,255,255,${alpha})`;
    this.particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }
}

