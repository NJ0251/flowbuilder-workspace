// Reads and compresses image files selected or dropped onto the canvas.
export function compressImageFile(file, { maxDimension = 1400, quality = 0.82 } = {}) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type?.startsWith("image/")) {
      reject(new Error("Please choose a valid image file."));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read the selected image file."));

    // Preserve SVGs directly without rasterizing
    if (file.type === "image/svg+xml") {
      reader.onload = () => resolve(String(reader.result));
      reader.readAsDataURL(file);
      return;
    }

    reader.onload = () => {
      const dataUrl = String(reader.result);
      const img = new Image();
      img.onerror = () => resolve(dataUrl);
      img.onload = () => {
        const { width, height } = img;
        const scale = Math.min(1, maxDimension / Math.max(width, height, 1));
        const targetW = Math.max(1, Math.round(width * scale));
        const targetH = Math.max(1, Math.round(height * scale));
        if (scale === 1 && file.size < 350 * 1024) {
          resolve(dataUrl);
          return;
        }
        try {
          const canvas = document.createElement("canvas");
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext("2d");
          if (!ctx) return resolve(dataUrl);
          ctx.drawImage(img, 0, 0, targetW, targetH);
          const mime = file.type === "image/png" ? "image/png" : "image/webp";
          const compressed = canvas.toDataURL(mime, quality);
          resolve(compressed.length < dataUrl.length ? compressed : dataUrl);
        } catch {
          resolve(dataUrl);
        }
      };
      img.src = dataUrl;
    };

    reader.readAsDataURL(file);
  });
}
