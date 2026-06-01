// 單位：毫秒
const FPS = 60;
const INTRO_DURATION = 2000;
const OUTRO_DURATION = 2000;
const HOLD_DURATION = 1500;
const TRANSITION_DURATION = 800;

function computeTotalDuration(frameCount) {
  const transitions = frameCount - 1;
  const mainDuration = frameCount * HOLD_DURATION + transitions * TRANSITION_DURATION;
  return INTRO_DURATION + mainDuration + OUTRO_DURATION;
}

// 時間軸事件：time 是全局時間（ms）
const timelineEvents = [
  // 春 → 夏 → 秋 → 冬：光線 + 空氣
  {
    time: INTRO_DURATION + 0,
    create: (em, w, h) => {
      em.add(new LightShiftEffect({
        duration: HOLD_DURATION + TRANSITION_DURATION,
        from: { r: 255, g: 255, b: 255 },
        to: { r: 210, g: 255, b: 210 }
      }));
      em.add(new PollenEffect({ duration: HOLD_DURATION + TRANSITION_DURATION, width: w, height: h }));
    }
  },
  {
    time: INTRO_DURATION + HOLD_DURATION + TRANSITION_DURATION,
    create: (em, w, h) => {
      em.add(new LightShiftEffect({
        duration: HOLD_DURATION + TRANSITION_DURATION,
        from: { r: 210, g: 255, b: 210 },
        to: { r: 255, g: 245, b: 200 }
      }));
      em.add(new DustParticleEffect({ duration: HOLD_DURATION + TRANSITION_DURATION, width: w, height: h }));
      em.add(new LeafMaskEffect({ duration: HOLD_DURATION + TRANSITION_DURATION, width: w, height: h }));
    }
  },

  // 老化開始
  {
    time: INTRO_DURATION + 4 * (HOLD_DURATION + TRANSITION_DURATION),
    create: (em, w, h) => {
      em.add(new CrackEffect({ duration: HOLD_DURATION + TRANSITION_DURATION, width: w, height: h }));
      em.add(new ErosionEffect({ duration: HOLD_DURATION + TRANSITION_DURATION }));
    }
  },

  // 骨化開始
  {
    time: INTRO_DURATION + 6 * (HOLD_DURATION + TRANSITION_DURATION),
    create: (em, w, h) => {
      em.add(new ShadowErosionEffect({ duration: HOLD_DURATION + TRANSITION_DURATION }));
    }
  },

  // 骨化完成
  {
    time: INTRO_DURATION + 7 * (HOLD_DURATION + TRANSITION_DURATION),
    create: (em, w, h) => {
      em.add(new BoneRevealEffect({ duration: HOLD_DURATION + TRANSITION_DURATION }));
      em.add(new ErosionEffect({ duration: HOLD_DURATION + TRANSITION_DURATION }));
    }
  },

  // 植物入侵
  {
    time: INTRO_DURATION + 8 * (HOLD_DURATION + TRANSITION_DURATION),
    create: (em, w, h) => {
      em.add(new VineGrowthEffect({ duration: HOLD_DURATION + TRANSITION_DURATION * 2, width: w, height: h, branches: 14 }));
      em.add(new MossSpreadEffect({ duration: HOLD_DURATION + TRANSITION_DURATION * 2 }));
    }
  },

  // 冰封 + 熱死亡
  {
    time: INTRO_DURATION + 10 * (HOLD_DURATION + TRANSITION_DURATION),
    create: (em, w, h) => {
      em.add(new FreezeSpreadEffect({ duration: HOLD_DURATION + TRANSITION_DURATION }));
      em.add(new HeatDeathEffect({ duration: HOLD_DURATION + TRANSITION_DURATION }));
    }
  }
];
