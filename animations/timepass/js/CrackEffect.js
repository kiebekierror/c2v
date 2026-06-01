class CrackEffect extends Effect {
  constructor(params = {}) {
    super(params);
    this.lines = [];
    const count = params.count || 12;
    const w = params.width || 1920;
    const h = params.height || 1080;
    for (let i = 0; i < count; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const len = Math.random() * 300 + 150;
      const angle = Math.random() * Math.PI * 2;
      this.lines.push({ x, y, len, angle });
    }
  }

  render(ctx) {
    const p = this.elapsed / this.duration;
    ctx.save();
    ctx.strokeStyle = `rgba(255,255,255,${0.4 * p})`;
    ctx.lineWidth = 1;
    this.lines.forEach(l => {
      const dx = Math.cos(l.angle) * l.len * p;
      const dy = Math.sin(l.angle) * l.len * p;
      ctx.beginPath();
      ctx.moveTo(l.x, l.y);
      ctx.lineTo(l.x + dx, l.y + dy);
      ctx.stroke();
    });
    ctx.restore();
  }
}

