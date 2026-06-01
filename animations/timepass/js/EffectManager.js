// js/EffectManager.js
// 管理所有當前活躍的效果

class EffectManager {
  constructor() {
    this.effects = [];
  }

  add(effect) {
    this.effects.push(effect);
  }

  update(dt) {
    // 更新所有效果，移除已完成的
    this.effects = this.effects.filter(e => {
      e.update(dt);
      return !e.isFinished();
    });
  }

  render(ctx, baseState) {
    // 依序渲染所有效果（疊加）
    this.effects.forEach(e => {
      const alpha = e.getAlpha();
      if (alpha <= 0) return;
      ctx.save();
      ctx.globalAlpha *= alpha;
      e.render(ctx, baseState);
      ctx.restore();
    });
  }

  clear() {
    this.effects = [];
  }
}
