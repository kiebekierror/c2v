class EffectManager {
  constructor() {
    this.effects = [];
  }

  add(effect) {
    this.effects.push(effect);
  }

  update(dt) {
    this.effects = this.effects.filter(e => {
      e.update(dt);
      return !e.isFinished();
    });
  }

  render(ctx, baseState) {
    this.effects.forEach(e => e.render(ctx, baseState));
  }

  clear() {
    this.effects = [];
  }
}
