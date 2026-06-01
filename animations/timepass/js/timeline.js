// js/timeline.js
// 敘事時間軸：在特定時間點觸發效果（EffectLibrary）

// 時間常數（與 main.js 保持一致）
const INTRO_DURATION = 2000;
const OUTRO_DURATION = 2000;
const HOLD_DURATION = 1500;
const TRANSITION_DURATION = 800;

// 計算某一段的開始時間（第 n 段）
function seg(n) {
  return INTRO_DURATION + n * (HOLD_DURATION + TRANSITION_DURATION);
}

// timelineEvents: 每個事件在某個時間點觸發一組效果
// create(effectManager, width, height)
const timelineEvents = [

  // -------------------------
  // 01 → 02：春天（光線變綠 + 花粉）
  // -------------------------
  {
    time: seg(0),
    create: (em, w, h) => {
      em.add(new LightShiftEffect({
        duration: HOLD_DURATION + TRANSITION_DURATION,
        fadeIn: 400,
        fadeOut: 400,
        from: { r: 255, g: 255, b: 255 },
        to:   { r: 210, g: 255, b: 210 }
      }));

      em.add(new PollenEffect({
        duration: HOLD_DURATION + TRANSITION_DURATION,
        fadeIn: 300,
        fadeOut: 300,
        width: w,
        height: h,
        count: 60
      }));
    }
  },

  // -------------------------
  // 02 → 03：夏天（光線變黃 + 灰塵 + 落葉）
  // -------------------------
  {
    time: seg(1),
    create: (em, w, h) => {
      em.add(new LightShiftEffect({
        duration: HOLD_DURATION + TRANSITION_DURATION,
        fadeIn: 400,
        fadeOut: 400,
        from: { r: 210, g: 255, b: 210 },
        to:   { r: 255, g: 245, b: 200 }
      }));

      em.add(new DustParticleEffect({
        duration: HOLD_DURATION + TRANSITION_DURATION,
        fadeIn: 300,
        fadeOut: 300,
        width: w,
        height: h,
        count: 80
      }));

      em.add(new LeafMaskEffect({
        duration: HOLD_DURATION + TRANSITION_DURATION,
        fadeIn: 300,
        fadeOut: 300,
        width: w,
        height: h,
        count: 25
      }));
    }
  },

  // -------------------------
  // 03 → 04：秋天（橙色光線 + 落葉遮罩）
  // -------------------------
  {
    time: seg(2),
    create: (em, w, h) => {
      em.add(new LightShiftEffect({
        duration: HOLD_DURATION + TRANSITION_DURATION,
        fadeIn: 400,
        fadeOut: 400,
        from: { r: 255, g: 245, b: 200 },
        to:   { r: 255, g: 200, b: 150 }
      }));

      em.add(new LeafMaskEffect({
        duration: HOLD_DURATION + TRANSITION_DURATION,
        fadeIn: 300,
        fadeOut: 300,
        width: w,
        height: h,
        count: 40
      }));
    }
  },

  // -------------------------
  // 04 → 05：冬天（霜 + 冷光）
  // -------------------------
  {
    time: seg(3),
    create: (em, w, h) => {
      em.add(new LightShiftEffect({
        duration: HOLD_DURATION + TRANSITION_DURATION,
        fadeIn: 400,
        fadeOut: 400,
        from: { r: 255, g: 200, b: 150 },
        to:   { r: 200, g: 220, b: 255 }
      }));

      em.add(new FreezeSpreadEffect({
        duration: HOLD_DURATION + TRANSITION_DURATION,
        fadeIn: 300,
        fadeOut: 300
      }));
    }
  },

  // -------------------------
  // 05 → 06：老化開始（裂痕 + 褪色）
  // -------------------------
  {
    time: seg(4),
    create: (em, w, h) => {
      em.add(new CrackEffect({
        duration: HOLD_DURATION + TRANSITION_DURATION,
        fadeIn: 300,
        fadeOut: 300,
        width: w,
        height: h,
        count: 12
      }));

      em.add(new ErosionEffect({
        duration: HOLD_DURATION + TRANSITION_DURATION,
        fadeIn: 300,
        fadeOut: 300
      }));
    }
  },

  // -------------------------
  // 06 → 07：老化深化（侵蝕加劇）
  // -------------------------
  {
    time: seg(5),
    create: (em, w, h) => {
      em.add(new ErosionEffect({
        duration: HOLD_DURATION + TRANSITION_DURATION,
        fadeIn: 300,
        fadeOut: 300
      }));
    }
  },

  // -------------------------
  // 07 → 08：骨化開始（剪影粉化）
  // -------------------------
  {
    time: seg(6),
    create: (em, w, h) => {
      em.add(new ShadowErosionEffect({
        duration: HOLD_DURATION + TRANSITION_DURATION,
        fadeIn: 400,
        fadeOut: 400
      }));
    }
  },

  // -------------------------
  // 08 → 09：骨化完成（骨骼顯露 + 侵蝕）
  // -------------------------
  {
    time: seg(7),
    create: (em, w, h) => {
      em.add(new BoneRevealEffect({
        duration: HOLD_DURATION + TRANSITION_DURATION,
        fadeIn: 400,
        fadeOut: 400
      }));

      em.add(new ErosionEffect({
        duration: HOLD_DURATION + TRANSITION_DURATION,
        fadeIn: 300,
        fadeOut: 300
      }));
    }
  },

  // -------------------------
  // 09 → 10：植物入侵（藤蔓 + 苔蘚）
  // -------------------------
  {
    time: seg(8),
    create: (em, w, h) => {
      em.add(new VineGrowthEffect({
        duration: HOLD_DURATION + TRANSITION_DURATION * 2,
        fadeIn: 400,
        fadeOut: 400,
        width: w,
        height: h,
        branches: 14
      }));

      em.add(new MossSpreadEffect({
        duration: HOLD_DURATION + TRANSITION_DURATION * 2,
        fadeIn: 300,
        fadeOut: 300
      }));
    }
  },

  // -------------------------
  // 10 → 11：植物爆發（更強烈的生長）
  // -------------------------
  {
    time: seg(9),
    create: (em, w, h) => {
      em.add(new VineGrowthEffect({
        duration: HOLD_DURATION + TRANSITION_DURATION,
        fadeIn: 400,
        fadeOut: 400,
        width: w,
        height: h,
        branches: 20
      }));

      em.add(new MossSpreadEffect({
        duration: HOLD_DURATION + TRANSITION_DURATION,
        fadeIn: 300,
        fadeOut: 300
      }));
    }
  },

  // -------------------------
  // 11 → 12：冰封（霜凍 + 熱死亡）
  // -------------------------
  {
    time: seg(10),
    create: (em, w, h) => {
      em.add(new FreezeSpreadEffect({
        duration: HOLD_DURATION + TRANSITION_DURATION,
        fadeIn: 400,
        fadeOut: 400
      }));

      em.add(new HeatDeathEffect({
        duration: HOLD_DURATION + TRANSITION_DURATION,
        fadeIn: 300,
        fadeOut: 300
      }));
    }
  }
];

