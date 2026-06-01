// js/Effect.js
// 基底效果類：支援 duration、fadeIn、fadeOut、alpha 曲線

class Effect {
  /**
   * params:
   *  - duration: 總時長（ms）
   *  - fadeIn: 淡入時間（ms）
   *  - fadeOut: 淡出時間（ms）
   *  - seed: 可選，用於 deterministic 隨機
   */
  constructor(params = {}) {
    this.params = params;
    this.elapsed = 0;
    this.duration = params.duration != null ? params.duration : 1000; // ms
    this.fadeIn = params.fadeIn != null ? params.fadeIn : 200;       // ms
    this.fadeOut = params.fadeOut != null ? params.fadeOut : 200;    // ms
    this.finished = false;

    // 可選：簡單的 deterministic 隨機種子
    this._seed = params.seed || Math.floor(Math.random() * 1e9);
  }

  // 簡單的 deterministic random（線性同餘）
  rand() {
    this._seed = (this._seed * 1664525 + 1013904223) % 4294967296;
    return this._seed / 4294967296;
  }

  update(dt) {
    if (this.finished) return;
    this.elapsed += dt;
    if (this.elapsed >= this.duration) {
      this.elapsed = this.duration;
      this.finished = true;
    }
  }

  /**
   * 計算當前 alpha（0..1），考慮 fadeIn / fadeOut
   */
  getAlpha() {
    const t = this.elapsed;
    const d = this.duration;

    if (d <= 0) return 0;

    let alpha = 1;

    // 淡入
    if (this.fadeIn > 0 && t < this.fadeIn) {
      alpha *= t / this.fadeIn;
    }

    // 淡出
    if (this.fadeOut > 0 && t > d - this.fadeOut) {
      const remain = d - t;
      alpha *= remain / this.fadeOut;
    }

    // 保底
    if (alpha < 0) alpha = 0;
    if (alpha > 1) alpha = 1;

    return alpha;
  }

  /**
   * 子類應該覆寫 render(ctx, baseState)
   * baseState 可以用來傳遞當前場景資訊（如當前幀 index 等）
   */
  render(ctx, baseState) {
    // 子類實作
  }

  isFinished() {
    return this.finished;
  }
}
