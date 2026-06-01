class HeatDeathEffect extends Effect {
  render(ctx) {
    const p = this.elapsed / this.duration;
    ctx.save();
    ctx.fillStyle = `rgba(0,0,0,${0.4 * p})`;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.restore();
  }
}
