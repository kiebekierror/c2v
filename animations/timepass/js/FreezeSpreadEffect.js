class FreezeSpreadEffect extends Effect {
  render(ctx) {
    const p = this.elapsed / this.duration;
    ctx.save();
    ctx.strokeStyle = `rgba(200,230,255,${0.7})`;
    ctx.lineWidth = 1;
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;
    const branches = 80;
    for (let i = 0; i < branches; i++) {
      const fromCorner = i % 4;
      let x = fromCorner === 0 ? 0 : fromCorner === 1 ? w : fromCorner === 2 ? w : 0;
      let y = fromCorner === 0 ? 0 : fromCorner === 1 ? 0 : fromCorner === 2 ? h : h;
      const angle = Math.random() * Math.PI * 2;
      const len = (Math.random() * 400 + 200) * p;
      const dx = Math.cos(angle) * len;
      const dy = Math.sin(angle) * len;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + dx, y + dy);
      ctx.stroke();
    }
    ctx.restore();
  }
}
