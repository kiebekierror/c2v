class ErosionEffect extends Effect {
  render(ctx) {
    const p = this.elapsed / this.duration;
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;
    const steps = 40;
    for (let i = 0; i < steps; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const r = (Math.random() * 80 + 40) * p;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

