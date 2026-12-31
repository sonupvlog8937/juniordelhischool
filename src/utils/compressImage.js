/**
 * Compress a high-resolution image File into a crisp JPEG data URL targeting 100 KB – 200 KB.
 * Never rejects large camera/phone photos (accepts up to maxInputMB, default 25 MB).
 */
const MAX_INPUT_BYTES_DEFAULT = 25 * 1024 * 1024;

function dataUrlByteSize(dataUrl = "") {
  const commaIdx = dataUrl.indexOf(",");
  if (commaIdx === -1) return 0;
  const base64 = dataUrl.slice(commaIdx + 1);
  let padding = 0;
  if (base64.endsWith("==")) padding = 2;
  else if (base64.endsWith("=")) padding = 1;
  return Math.max(0, Math.round((base64.length * 3) / 4 - padding));
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Unable to read image file."));
    reader.readAsDataURL(file);
  });
}

function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Invalid or unsupported image file."));
    img.src = src;
  });
}

function renderToCanvas(source, width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas compression is not supported in this browser.");
  // White backdrop ensures transparent PNGs render cleanly as JPEG
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas;
}

function encodeJpegBestFit(canvas, minBytes, maxBytes) {
  // Binary search quality so we get the sharpest image <= maxBytes (preferring >= minBytes)
  let low = 0.35;
  let high = 0.94;
  let bestUnderMax = null;
  let bestSize = 0;

  // Quick check at high quality first — keeps crisp images sharp when already small enough
  const highUrl = canvas.toDataURL("image/jpeg", high);
  const highSize = dataUrlByteSize(highUrl);
  if (highSize <= maxBytes) {
    return { dataUrl: highUrl, sizeBytes: highSize };
  }

  for (let i = 0; i < 8; i += 1) {
    const mid = (low + high) / 2;
    const url = canvas.toDataURL("image/jpeg", mid);
    const size = dataUrlByteSize(url);
    if (size <= maxBytes) {
      bestUnderMax = url;
      bestSize = size;
      if (size >= minBytes) {
        // Still try nudging higher slightly to stay near the upper crisp end of 100-200 KB
        low = mid;
      } else {
        low = mid;
      }
    } else {
      high = mid;
    }
  }

  if (bestUnderMax) {
    return { dataUrl: bestUnderMax, sizeBytes: bestSize };
  }

  const fallbackUrl = canvas.toDataURL("image/jpeg", 0.35);
  return { dataUrl: fallbackUrl, sizeBytes: dataUrlByteSize(fallbackUrl) };
}

export async function compressStudentPhoto(
  file,
  {
    targetMinKB = 100,
    targetMaxKB = 200,
    maxDimension = 1200,
    maxInputMB = 25,
  } = {}
) {
  if (!file) throw new Error("Please select an image file.");
  if (!String(file.type || "").startsWith("image/")) {
    throw new Error("Select a valid image file (JPG, PNG, or WebP).");
  }
  const maxInputBytes = maxInputMB * 1024 * 1024;
  if (file.size > maxInputBytes) {
    throw new Error(`Image file is too large (max ${maxInputMB} MB).`);
  }

  const minBytes = targetMinKB * 1024;
  const maxBytes = targetMaxKB * 1024;
  const originalSizeKB = Math.max(1, Math.round(file.size / 1024));

  const rawDataUrl = await readFileAsDataUrl(file);
  const img = await loadImageElement(rawDataUrl);
  const origW = img.naturalWidth || img.width || 1;
  const origH = img.naturalHeight || img.height || 1;

  // If the file is already <= targetMaxKB and a standard web photo, keep it crisp as-is
  if (file.size <= maxBytes && /^image\/(jpeg|jpg|png|webp)$/i.test(file.type)) {
    return {
      dataUrl: rawDataUrl,
      sizeBytes: file.size,
      sizeKB: originalSizeKB,
      originalSizeKB,
      width: origW,
      height: origH,
      compressed: false,
    };
  }

  // Try progressive max dimensions until JPEG fits cleanly within 200 KB
  const dimensionSteps = [...new Set([maxDimension, 1024, 860, 720, 600, 480].filter((d) => d <= Math.max(origW, origH, 480)))];
  let result = null;
  let finalW = origW;
  let finalH = origH;

  for (const stepDim of dimensionSteps) {
    const scale = Math.min(1, stepDim / Math.max(origW, origH));
    finalW = Math.max(1, Math.round(origW * scale));
    finalH = Math.max(1, Math.round(origH * scale));
    const canvas = renderToCanvas(img, finalW, finalH);
    const candidate = encodeJpegBestFit(canvas, minBytes, maxBytes);
    result = candidate;
    if (candidate.sizeBytes <= maxBytes) break;
  }

  // Safety guarantee: if still slightly above maxBytes on extreme textures, downscale once more
  if (result && result.sizeBytes > maxBytes) {
    const ratio = Math.sqrt(maxBytes / result.sizeBytes) * 0.92;
    finalW = Math.max(160, Math.round(finalW * ratio));
    finalH = Math.max(160, Math.round(finalH * ratio));
    const canvas = renderToCanvas(img, finalW, finalH);
    result = encodeJpegBestFit(canvas, minBytes, maxBytes);
  }

  return {
    dataUrl: result.dataUrl,
    sizeBytes: result.sizeBytes,
    sizeKB: Math.max(1, Math.round(result.sizeBytes / 1024)),
    originalSizeKB,
    width: finalW,
    height: finalH,
    compressed: true,
  };
}
