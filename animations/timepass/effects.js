// effects.js
// transitions[i](ctx, fromImg, toImg, progress[0..1], WIDTH, HEIGHT)

(function () {
  function drawCover(ctx, img, w, h) {
    const iw = img.width;
    const ih = img.height;
    const ir = iw / ih;
    const cr = w / h;

    let dw, dh, dx, dy;
    if (ir > cr) {
      dh = h;
      dw = ih * (w / h);
      dx = (w - dw) / 2;
      dy = 0;
    } else {
      dw = w;
      dh = iw * (h / w);
      dx = 0;
      dy = (h - dh) / 2;
    }
    ctx.drawImage(img, dx, dy, dw, dh);
  }

  function crossfade(ctx, fromImg, toImg, p, w, h) {
    ctx.save();
    ctx.globalAlpha = 1 - p;
    drawCover(ctx, fromImg, w, h);
    ctx.globalAlpha = p;
    drawCover(ctx, toImg, w, h);
    ctx.restore();
  }

  function slideLeft(ctx, fromImg, toImg, p, w, h) {
    ctx.save();
    ctx.globalAlpha = 1;
    ctx.translate(-p * w, 0);
    drawCover(ctx, fromImg, w, h);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.translate((1 - p) * w, 0);
    drawCover(ctx, toImg, w, h);
    ctx.restore();
  }

  function slideRight(ctx, fromImg, toImg, p, w, h) {
    ctx.save();
    ctx.translate(p * w, 0);
    drawCover(ctx, fromImg, w, h);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.translate(-(1 - p) * w, 0);
    drawCover(ctx, toImg, w, h);
    ctx.restore();
  }

  function slideUp(ctx, fromImg, toImg, p, w, h) {
    ctx.save();
    ctx.translate(0, -p * h);
    drawCover(ctx, fromImg, w, h);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.translate(0, (1 - p) * h);
    drawCover(ctx, toImg, w, h);
    ctx.restore();
  }

  function slideDown(ctx, fromImg, toImg, p, w, h) {
    ctx.save();
    ctx.translate(0, p * h);
    drawCover(ctx, fromImg, w, h);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.translate(0, -(1 - p) * h);
    drawCover(ctx, toImg, w, h);
    ctx.restore();
  }

  function zoomCrossfade(ctx, fromImg, toImg, p, w, h) {
    ctx.save();
    const zFrom = 1 + 0.1 * p;
    const zTo = 1 + 0.1 * (1 - p);

    // from
    ctx.globalAlpha = 1 - p;
    ctx.translate(w / 2, h / 2);
    ctx.scale(zFrom, zFrom);
    ctx.translate(-w / 2, -h / 2);
    drawCover(ctx, fromImg, w, h);

    // to
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = p;
    ctx.translate(w / 2, h / 2);
    ctx.scale(zTo, zTo);
    ctx.translate(-w / 2, -h / 2);
    drawCover(ctx, toImg, w, h);

    ctx.restore();
  }

  function radialFade(ctx, fromImg, toImg, p, w, h) {
    ctx.save();
    drawCover(ctx, toImg, w, h);

    const maxR = Math.sqrt(w * w + h * h) / 2;
    const r = maxR * (1 - p);

    const cx = w / 2;
    const cy = h / 2;

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    drawCover(ctx, fromImg, w, h);
    ctx.restore();

    ctx.restore();
  }

  function verticalWipe(ctx, fromImg, toImg, p, w, h) {
    ctx.save();
    drawCover(ctx, fromImg, w, h);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w, h * p);
    ctx.clip();
    drawCover(ctx, toImg, w, h);
    ctx.restore();
    ctx.restore();
  }

  function horizontalWipe(ctx, fromImg, toImg, p, w, h) {
    ctx.save();
    drawCover(ctx, fromImg, w, h);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w * p, h);
    ctx.clip();
    drawCover(ctx, toImg, w, h);
    ctx.restore();
    ctx.restore();
  }

  function blurFade(ctx, fromImg, toImg, p, w, h) {
    const maxBlur = 12;
    const blurFrom = maxBlur * p;
    const blurTo = maxBlur * (1 - p);

    ctx.save();
    ctx.filter = `blur(${blurFrom}px)`;
    ctx.globalAlpha = 1 - p;
    drawCover(ctx, fromImg, w, h);

    ctx.filter = `blur(${blurTo}px)`;
    ctx.globalAlpha = p;
    drawCover(ctx, toImg, w, h);
    ctx.restore();
  }

  function flashCut(ctx, fromImg, toImg, p, w, h) {
    ctx.save();
    if (p < 0.3) {
      drawCover(ctx, fromImg, w, h);
      ctx.globalAlpha = p / 0.3;
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, w, h);
    } else if (p < 0.6) {
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, w, h);
    } else {
      const pp = (p - 0.6) / 0.4;
      drawCover(ctx, toImg, w, h);
      ctx.globalAlpha = 1 - pp;
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();
  }

  function diagonalReveal(ctx, fromImg, toImg, p, w, h) {
    ctx.save();
    drawCover(ctx, fromImg, w, h);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, h * p);
    ctx.lineTo(w * p, 0);
    ctx.lineTo(w, 0);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.clip();
    drawCover(ctx, toImg, w, h);
    ctx.restore();
    ctx.restore();
  }

  window.transitions = [
    crossfade,        // 0
    slideLeft,        // 1
    slideRight,       // 2
    slideUp,          // 3
    slideDown,        // 4
    zoomCrossfade,    // 5
    radialFade,       // 6
    verticalWipe,     // 7
    horizontalWipe,   // 8
    blurFade,         // 9
    flashCut,         // 10
    // 如果你想再加，可以繼續往後推
  ];
})();

