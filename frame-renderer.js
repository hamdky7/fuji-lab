import { getFilmById } from './film-profiles.js';

export const FRAME_STYLES = [
  { id: 'none', name: '無邊框', desc: '滿版呈現' },
  { id: 'gallery_white', name: '畫廊白框', desc: '極簡拍攝參數' },
  { id: 'darkroom_black', name: '暗房黑框', desc: '銀鹽膠片銘牌' },
  { id: 'film_strip', name: '35mm 底片框', desc: '齒孔與片號' },
  { id: 'instax', name: '拍立得留白', desc: '經典拍立得底邊' }
];

function drawDateStamp(ctx, text, x, y, fontSize) {
  ctx.save();
  ctx.font = `700 ${fontSize}px "Courier New", "SF Mono", monospace`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';
  // Glowing orange-amber 90s quartz date back look
  ctx.shadowColor = 'rgba(255, 88, 24, 0.85)';
  ctx.shadowBlur = fontSize * 0.45;
  ctx.fillStyle = 'rgba(255, 132, 44, 0.92)';
  ctx.fillText(text, x, y);
  ctx.shadowBlur = fontSize * 0.12;
  ctx.fillStyle = 'rgba(255, 185, 92, 0.95)';
  ctx.fillText(text, x, y);
  ctx.restore();
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * Composites graded photo canvas with optional film border, EXIF watermark, and retro date stamp.
 */
export function compositeFramedPhoto(sourceCanvas, params, exif) {
  const imgW = sourceCanvas.width;
  const imgH = sourceCanvas.height;
  const shortSide = Math.min(imgW, imgH);
  const film = getFilmById(params.filmId);
  const frameStyle = params.frameStyle || 'none';

  const out = document.createElement('canvas');
  const ctx = out.getContext('2d');

  if (frameStyle === 'none') {
    out.width = imgW;
    out.height = imgH;
    ctx.drawImage(sourceCanvas, 0, 0);
    if (params.dateStamp) {
      const fSize = Math.max(16, Math.round(shortSide * 0.032));
      drawDateStamp(
        ctx,
        exif.dateFilmStamp,
        imgW - Math.round(shortSide * 0.045),
        imgH - Math.round(shortSide * 0.038),
        fSize
      );
    }
    return out;
  }

  if (frameStyle === 'gallery_white' || frameStyle === 'darkroom_black') {
    const isDark = frameStyle === 'darkroom_black';
    const padSide = Math.round(shortSide * 0.055);
    const padTop = padSide;
    const footerH = Math.round(shortSide * (params.showExif ? 0.145 : 0.08));

    out.width = imgW + padSide * 2;
    out.height = imgH + padTop + footerH;

    ctx.fillStyle = isDark ? '#0D0E11' : '#F6F4EF';
    ctx.fillRect(0, 0, out.width, out.height);

    // Subtle inner hairline
    ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.07)';
    ctx.lineWidth = Math.max(1, Math.round(shortSide * 0.002));
    ctx.strokeRect(padSide - 1, padTop - 1, imgW + 2, imgH + 2);

    ctx.drawImage(sourceCanvas, padSide, padTop);

    if (params.dateStamp) {
      const fSize = Math.max(15, Math.round(shortSide * 0.03));
      drawDateStamp(
        ctx,
        exif.dateFilmStamp,
        padSide + imgW - Math.round(shortSide * 0.038),
        padTop + imgH - Math.round(shortSide * 0.032),
        fSize
      );
    }

    if (params.showExif) {
      const centerY = padTop + imgH + footerH * 0.52;
      const titleSize = Math.max(13, Math.round(shortSide * 0.025));
      const subSize = Math.max(11, Math.round(shortSide * 0.019));

      // Left: Camera & Film badge
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = isDark ? '#ECEAE4' : '#18191D';
      ctx.font = `700 ${titleSize}px -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif`;
      const camText = (exif.camera || 'FUJI LAB').toUpperCase();
      ctx.fillText(camText, padSide, centerY - titleSize * 0.58);

      ctx.fillStyle = isDark ? '#9BA0AA' : '#6A6E78';
      ctx.font = `500 ${subSize}px "SF Mono", "Courier New", monospace`;
      const specText = `${exif.focal}  ${exif.aperture}  ${exif.shutter}  ${exif.iso}`;
      ctx.fillText(specText, padSide, centerY + titleSize * 0.62);

      // Right: Fujifilm Simulation Pill + Date
      ctx.textAlign = 'right';
      ctx.font = `700 ${subSize}px "SF Mono", "Courier New", monospace`;
      const badgeLabel = `FUJIFILM  ${film.name.toUpperCase()}`;
      const badgeW = ctx.measureText(badgeLabel).width + subSize * 1.95;
      const badgeH = subSize * 1.9;
      const badgeX = out.width - padSide - badgeW;
      const badgeY = centerY - titleSize * 0.58 - badgeH * 0.5;

      ctx.fillStyle = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(24,25,29,0.07)';
      drawRoundedRect(ctx, badgeX, badgeY, badgeW, badgeH, badgeH * 0.28);
      ctx.fill();

      // Colored accent dot
      ctx.fillStyle = film.badgeColor || '#E64A2E';
      ctx.beginPath();
      ctx.arc(badgeX + subSize * 0.65, badgeY + badgeH * 0.5, subSize * 0.26, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = isDark ? '#EAE6DC' : '#1E2024';
      ctx.fillText(badgeLabel, out.width - padSide - subSize * 0.55, badgeY + badgeH * 0.52);

      ctx.fillStyle = isDark ? '#7C818C' : '#7B7F88';
      ctx.font = `500 ${subSize}px "SF Mono", "Courier New", monospace`;
      const rightSub = exif.caption ? `${exif.caption}  •  ${exif.dateFull}` : exif.dateFull;
      ctx.fillText(rightSub, out.width - padSide, centerY + titleSize * 0.62);
    }

    return out;
  }

  if (frameStyle === 'film_strip') {
    const borderX = Math.round(shortSide * 0.045);
    const rebateY = Math.round(shortSide * 0.11);
    out.width = imgW + borderX * 2;
    out.height = imgH + rebateY * 2;

    ctx.fillStyle = '#09090B';
    ctx.fillRect(0, 0, out.width, out.height);

    // Sprocket holes top and bottom
    const holeW = Math.round(shortSide * 0.036);
    const holeH = Math.round(rebateY * 0.42);
    const holePitch = Math.round(holeW * 1.9);
    const holeR = Math.max(2, Math.round(holeW * 0.18));
    ctx.fillStyle = '#1E1F24';
    for (let x = borderX; x < out.width - borderX - holeW; x += holePitch) {
      drawRoundedRect(ctx, x, Math.round(rebateY * 0.18), holeW, holeH, holeR);
      ctx.fill();
      drawRoundedRect(ctx, x, out.height - Math.round(rebateY * 0.18) - holeH, holeW, holeH, holeR);
      ctx.fill();
    }

    ctx.drawImage(sourceCanvas, borderX, rebateY);

    if (params.dateStamp) {
      const fSize = Math.max(15, Math.round(shortSide * 0.03));
      drawDateStamp(
        ctx,
        exif.dateFilmStamp,
        borderX + imgW - Math.round(shortSide * 0.036),
        rebateY + imgH - Math.round(shortSide * 0.03),
        fSize
      );
    }

    // Film rebate orange-amber lettering
    const rebateFont = Math.max(11, Math.round(rebateY * 0.22));
    ctx.font = `700 ${rebateFont}px "SF Mono", "Courier New", monospace`;
    ctx.fillStyle = '#D9933B';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText(`FUJI ${film.name.toUpperCase()}`, borderX, rebateY * 0.78);

    ctx.textAlign = 'center';
    ctx.fillText('◀  24A  ▶', out.width * 0.5, rebateY * 0.78);

    ctx.textAlign = 'right';
    ctx.fillText(exif.dateFull, out.width - borderX, rebateY * 0.78);

    if (params.showExif) {
      const bottomTextY = out.height - rebateY * 0.78;
      ctx.textAlign = 'left';
      ctx.fillStyle = '#C98535';
      ctx.fillText((exif.camera || 'FUJI LAB').toUpperCase(), borderX, bottomTextY);
      ctx.textAlign = 'right';
      ctx.fillText(`${exif.focal}  ${exif.aperture}  ${exif.shutter}  ${exif.iso}`, out.width - borderX, bottomTextY);
    }

    return out;
  }

  // instax / polaroid frame
  const padSide = Math.round(shortSide * 0.068);
  const padTop = padSide;
  const padBottom = Math.round(shortSide * 0.24);
  out.width = imgW + padSide * 2;
  out.height = imgH + padTop + padBottom;

  ctx.fillStyle = '#F7F5F0';
  ctx.fillRect(0, 0, out.width, out.height);

  // Subtle recessed border around photo
  ctx.fillStyle = '#E6E2D8';
  ctx.fillRect(padSide - 2, padTop - 2, imgW + 4, imgH + 4);
  ctx.drawImage(sourceCanvas, padSide, padTop);

  if (params.dateStamp) {
    const fSize = Math.max(15, Math.round(shortSide * 0.03));
    drawDateStamp(
      ctx,
      exif.dateFilmStamp,
      padSide + imgW - Math.round(shortSide * 0.036),
      padTop + imgH - Math.round(shortSide * 0.03),
      fSize
    );
  }

  const chinCenterY = padTop + imgH + padBottom * 0.5;
  const titleSize = Math.max(15, Math.round(shortSide * 0.032));
  const subSize = Math.max(11, Math.round(shortSide * 0.02));

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#23252A';
  ctx.font = `600 ${titleSize}px "Georgia", "Times New Roman", serif`;
  const mainNote = exif.caption ? exif.caption : `Fujifilm ${film.name}`;
  ctx.fillText(mainNote, out.width * 0.5, chinCenterY - titleSize * 0.45);

  if (params.showExif) {
    ctx.fillStyle = '#757882';
    ctx.font = `500 ${subSize}px "SF Mono", "Courier New", monospace`;
    ctx.fillText(
      `${exif.camera.toUpperCase()}  •  ${exif.focal} ${exif.aperture} ${exif.shutter}  •  ${exif.dateFull}`,
      out.width * 0.5,
      chinCenterY + titleSize * 0.72
    );
  }

  return out;
}
