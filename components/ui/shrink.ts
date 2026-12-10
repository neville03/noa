/** Resize an image file in the browser and return a JPEG data URL. */
export function shrink(file: File, max = 1200, quality = 0.8): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onerror = () => reject(new Error("Could not read file"));
    r.onload = () => {
      const im = new Image();
      im.onerror = () => reject(new Error("Not an image"));
      im.onload = () => {
        const k = Math.min(1, max / Math.max(im.width, im.height));
        const c = document.createElement("canvas");
        c.width = Math.round(im.width * k);
        c.height = Math.round(im.height * k);
        c.getContext("2d")!.drawImage(im, 0, 0, c.width, c.height);
        resolve(c.toDataURL(file.type === "image/png" && max <= 500 ? "image/png" : "image/jpeg", quality));
      };
      im.src = r.result as string;
    };
    r.readAsDataURL(file);
  });
}
