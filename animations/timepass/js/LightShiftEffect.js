class LightShiftEffect extends Effect {
  render(ctx) {
    const p = this.elapsed / this.duration;
    const from = this.params.from || { r: 255, g: 255, b: 255 };
    const to = this.params.to || { r: 200, g: 255, b: 200 };

    const r = from.r + (to.r - from.r) * p;
    const g = from.g + (to.g - from.g) * p;
    const b = from.b + (to.b - from.b) * p;

    ctx.save();
    ctx.globalCompositeOperation = 'overlay';
    ctx.fillStyle = `rgba(${r},${g},${b},0.25)`;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.restore();
  }
}

