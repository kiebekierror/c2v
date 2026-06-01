class Effect {
  constructor(params = {}) {
    this.params = params;
    this.elapsed = 0;
    this.duration = params.duration || 1000; // ms
    this.finished = false;
  }

  update(dt) {
    if (this.finished) return;
    this.elapsed += dt;
    if (this.elapsed >= this.duration) {
      this.elapsed = this.duration;
      this.finished = true;
    }
  }

  render(ctx, baseState) {
    // 子類實作
  }

  isFinished() {
    return this.finished;
  }
}

