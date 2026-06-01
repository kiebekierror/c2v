class VineGrowthEffect extends Effect {
  constructor(params = {}) {
    super(params);
    this.branches = [];
    const count = params.branches || 10;
    const w = params.width || 1920;
    const h = params.height || 1080;
    for (let i = 0; i < count; i++) {
      const x = Math.random() * w;
      const y = h + Math.random() * 100;
      const len = Math.random() * 400 + 200;
      const angle = - (Math.random() * 0.8 + 0.4);
      this.branches.push({ x, y, len, angle });
    }
  }

  render(ctx) {
    const p = this.elapsed / this.duration;
    ctx.save();
    ctx.strokeStyle = 'rgba(80,200,80,0.9)';
    ctx.lineWidth = 4;
    this.branches.forEach(b => {
      const len = b.len * p;
      const dx = Math.cos(b.angle) * len;
      const dy = Math.sin(b.angle) * len;
      ctx.beginPath();
      ctx.moveTo(b.x, b.y);
      ctx.lineTo(b.x + dx, b.y + dy);
      ctx.stroke();
    });
    ctx.restore();
  }
}
