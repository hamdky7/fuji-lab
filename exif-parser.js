// Lightweight zero-dependency JPEG EXIF reader
const EXIF_TAGS = {
  0x010f: 'Make',
  0x0110: 'Model',
  0x0112: 'Orientation',
  0x0132: 'DateTime',
  0x8769: 'ExifIFDPointer',
  0x829a: 'ExposureTime',
  0x829d: 'FNumber',
  0x8827: 'ISOSpeedRatings',
  0x9003: 'DateTimeOriginal',
  0x920a: 'FocalLength',
  0xa405: 'FocalLengthIn35mmFilm',
  0xa433: 'LensMake',
  0xa434: 'LensModel'
};

function getString(view, offset, length) {
  let out = '';
  for (let i = 0; i < length; i++) {
    const code = view.getUint8(offset + i);
    if (code === 0) break;
    out += String.fromCharCode(code);
  }
  return out.trim();
}

function readTagValue(view, tiffStart, entryOffset, littleEndian) {
  const type = view.getUint16(entryOffset + 2, littleEndian);
  const count = view.getUint32(entryOffset + 4, littleEndian);
  const valueOffset = entryOffset + 8;

  const typeSizes = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8 };
  const byteSize = (typeSizes[type] || 1) * count;
  const dataOffset = byteSize <= 4 ? valueOffset : tiffStart + view.getUint32(valueOffset, littleEndian);

  if (dataOffset < 0 || dataOffset >= view.byteLength) return null;

  if (type === 2) {
    return getString(view, dataOffset, Math.min(count, view.byteLength - dataOffset));
  }
  if (type === 3) {
    if (count === 1) return view.getUint16(dataOffset, littleEndian);
    return view.getUint16(dataOffset, littleEndian);
  }
  if (type === 4) {
    return view.getUint32(dataOffset, littleEndian);
  }
  if (type === 5) {
    if (dataOffset + 8 > view.byteLength) return null;
    const num = view.getUint32(dataOffset, littleEndian);
    const den = view.getUint32(dataOffset + 4, littleEndian);
    return den === 0 ? 0 : num / den;
  }
  if (type === 10) {
    if (dataOffset + 8 > view.byteLength) return null;
    const num = view.getInt32(dataOffset, littleEndian);
    const den = view.getInt32(dataOffset + 4, littleEndian);
    return den === 0 ? 0 : num / den;
  }
  return null;
}

function readIFD(view, tiffStart, dirOffset, littleEndian) {
  const result = {};
  if (dirOffset + 2 > view.byteLength) return result;
  const entries = view.getUint16(dirOffset, littleEndian);
  for (let i = 0; i < entries; i++) {
    const entryOffset = dirOffset + 2 + i * 12;
    if (entryOffset + 12 > view.byteLength) break;
    const tagId = view.getUint16(entryOffset, littleEndian);
    const tagName = EXIF_TAGS[tagId];
    if (tagName) {
      result[tagName] = readTagValue(view, tiffStart, entryOffset, littleEndian);
    }
  }
  return result;
}

export function parseExifFromBuffer(buffer, fallbackTimestamp = Date.now()) {
  const view = new DataView(buffer);
  const raw = {};

  try {
    if (view.byteLength >= 12 && view.getUint16(0, false) === 0xffd8) {
      let offset = 2;
      while (offset + 4 < view.byteLength) {
        const marker = view.getUint16(offset, false);
        if (marker === 0xffe1) {
          // APP1 Exif header: "Exif\0\0"
          if (
            offset + 10 < view.byteLength &&
            view.getUint32(offset + 4, false) === 0x45786966 &&
            view.getUint16(offset + 8, false) === 0x0000
          ) {
            const tiffStart = offset + 10;
            const endianMarker = view.getUint16(tiffStart, false);
            const littleEndian = endianMarker === 0x4949; // 'II'
            const firstIfdOffset = view.getUint32(tiffStart + 4, littleEndian);
            const ifd0 = readIFD(view, tiffStart, tiffStart + firstIfdOffset, littleEndian);
            Object.assign(raw, ifd0);
            if (ifd0.ExifIFDPointer) {
              const exifIfd = readIFD(view, tiffStart, tiffStart + ifd0.ExifIFDPointer, littleEndian);
              Object.assign(raw, exifIfd);
            }
          }
          break;
        }
        if ((marker & 0xff00) !== 0xff00) break;
        const segLen = view.getUint16(offset + 2, false);
        if (segLen < 2) break;
        offset += 2 + segLen;
      }
    }
  } catch {
    // Graceful fallback if non-JPEG or malformed EXIF
  }

  return normalizeExif(raw, fallbackTimestamp);
}

export function normalizeExif(raw, fallbackTimestamp = Date.now()) {
  const make = raw.Make ? String(raw.Make).replace(/\s+/g, ' ').trim() : '';
  const model = raw.Model ? String(raw.Model).replace(/\s+/g, ' ').trim() : '';
  let camera = 'PERSONAL CAMERA';
  if (model) {
    if (make && !model.toLowerCase().startsWith(make.toLowerCase())) {
      camera = `${make} ${model}`;
    } else {
      camera = model;
    }
  }

  const lens = raw.LensModel ? String(raw.LensModel).trim() : '';
  const focalVal = raw.FocalLengthIn35mmFilm || raw.FocalLength;
  const focal = focalVal ? `${Math.round(focalVal)}mm` : '35mm';

  const fNum = raw.FNumber ? `f/${Number(raw.FNumber).toFixed(1).replace(/\.0$/, '')}` : 'f/2.0';

  let shutter = '1/125s';
  if (raw.ExposureTime && raw.ExposureTime > 0) {
    if (raw.ExposureTime >= 1) {
      shutter = `${raw.ExposureTime.toFixed(1).replace(/\.0$/, '')}s`;
    } else {
      shutter = `1/${Math.round(1 / raw.ExposureTime)}s`;
    }
  }

  const iso = raw.ISOSpeedRatings ? `ISO ${raw.ISOSpeedRatings}` : 'ISO 160';

  // Date parsing: "YYYY:MM:DD HH:MM:SS"
  let dateObj = new Date(fallbackTimestamp);
  const dtStr = raw.DateTimeOriginal || raw.DateTime;
  if (typeof dtStr === 'string') {
    const m = dtStr.match(/(\d{4}):(\d{2}):(\d{2})/);
    if (m) {
      dateObj = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    }
  }

  const yy = String(dateObj.getFullYear()).slice(-2);
  const yyyy = String(dateObj.getFullYear());
  const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
  const dd = String(dateObj.getDate()).padStart(2, '0');

  return {
    hasRealExif: Boolean(raw.Model || raw.FNumber || raw.ExposureTime || raw.ISOSpeedRatings),
    camera,
    lens,
    focal,
    aperture: fNum,
    shutter,
    iso,
    dateFull: `${yyyy}.${mm}.${dd}`,
    dateFilmStamp: `'${yy} ${mm} ${dd}`,
    caption: ''
  };
}
