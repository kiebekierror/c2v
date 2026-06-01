class ShadowErosionEffect extends Effect {
  render(ctx) {
    const p = this.elapsed / this.duration;
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;
    const count = 200;
    for (let i = 0; i < count; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const r = Math.random() * 10 + 3;
      ctx.beginPath();
      ctx.arc(x, y, r * p, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

