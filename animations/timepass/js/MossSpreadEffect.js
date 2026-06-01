class MossSpreadEffect extends Effect {
  render(ctx) {
    const p = this.elapsed / this.duration;
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;
    const count = 200;
    ctx.fillStyle = `rgba(40,120,40,${0.4})`;
    for (let i = 0; i < count; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const r = Math.random() * 30 * p + 5;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
