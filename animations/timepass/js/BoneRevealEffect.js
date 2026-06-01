class BoneRevealEffect extends Effect {
  render(ctx) {
    const p = this.elapsed / this.duration;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = `rgba(230,230,230,${0.6 * p})`;
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;
    ctx.beginPath();
    ctx.ellipse(w * 0.45, h * 0.55, 80, 200, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(w * 0.55, h * 0.55, 80, 200, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
