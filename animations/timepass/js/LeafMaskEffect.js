class LeafMaskEffect extends Effect {
  constructor(params = {}) {
    super(params);
    this.leaves = [];
    const count = params.count || 25;
    const w = params.width || 1920;
    const h = params.height || 1080;
    for (let i = 0; i < count; i++) {
      this.leaves.push({
        x: Math.random() * w,
        y: -Math.random() * h,
        size: Math.random() * 40 + 20,
        vy: Math.random() * 0.25 + 0.1,
        vx: (Math.random() - 0.5) * 0.1,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.002
      });
    }
  }

  update(dt) {
    super.update(dt);
    const w = this.params.width || 1920;
    const h = this.params.height || 1080;
    this.leaves.forEach(l => {
      l.x += l.vx * dt;
      l.y += l.vy * dt;
      l.rot += l.vr * dt;
      if (l.y > h + 50) {
        l.y = -50;
        l.x = Math.random() * w;
      }
    });
  }

  render(ctx) {
    ctx.save();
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
