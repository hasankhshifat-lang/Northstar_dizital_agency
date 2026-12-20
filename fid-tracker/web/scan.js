// Barcode / QR decoder for the Store page scanner (built to public/scan.txt with `npm run build:scan`).
// Used only where the browser has no native BarcodeDetector (e.g. iPhone Safari).
import MultiFormatReader from "@zxing/library/esm/core/MultiFormatReader.js";
import BarcodeFormat from "@zxing/library/esm/core/BarcodeFormat.js";
import DecodeHintType from "@zxing/library/esm/core/DecodeHintType.js";
import RGBLuminanceSource from "@zxing/library/esm/core/RGBLuminanceSource.js";
import BinaryBitmap from "@zxing/library/esm/core/BinaryBitmap.js";
import HybridBinarizer from "@zxing/library/esm/core/common/HybridBinarizer.js";

const reader = new MultiFormatReader();
const hints = new Map();
hints.set(DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.CODE_128, BarcodeFormat.CODE_39, BarcodeFormat.CODE_93, BarcodeFormat.EAN_13,
  BarcodeFormat.EAN_8, BarcodeFormat.UPC_A, BarcodeFormat.UPC_E, BarcodeFormat.ITF, BarcodeFormat.CODABAR, BarcodeFormat.QR_CODE, BarcodeFormat.DATA_MATRIX]);
hints.set(DecodeHintType.TRY_HARDER, true);
reader.setHints(hints);

// Returns the decoded text from a canvas 2D context region, or null.
function decode(ctx, w, h) {
  const rgba = ctx.getImageData(0, 0, w, h).data, lum = new Uint8ClampedArray(w * h);
  for (let i = 0, j = 0; i < lum.length; i++, j += 4) lum[i] = (rgba[j] * 77 + rgba[j + 1] * 150 + rgba[j + 2] * 29) >> 8;
  try { return reader.decodeWithState(new BinaryBitmap(new HybridBinarizer(new RGBLuminanceSource(lum, w, h)))).getText(); }
  catch { return null; } finally { reader.reset(); }
}
window.FidScan = { decode };
