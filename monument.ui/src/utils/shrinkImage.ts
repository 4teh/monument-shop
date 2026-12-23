// Enough for the product page on a large screen. Photos from a phone are two or three times bigger.
const MAX_SIDE = 1600;
const QUALITY = 0.85;

/** Makes a big photo smaller before the upload. Returns the original when there is nothing to gain. */
export const shrinkImage = async (file: File): Promise<File> => {
  // Drawing a GIF would keep only its first frame.
  if (file.type === 'image/gif') return file;

  try {
    const bitmap = await createImageBitmap(file);
    const scale = MAX_SIDE / Math.max(bitmap.width, bitmap.height);
    if (scale >= 1) return file;

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();

    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, file.type, QUALITY));
    return blob && blob.size < file.size ? new File([blob], file.name, { type: blob.type }) : file;
  } catch {
    // The browser cannot read it. The API decides whether it is an image at all.
    return file;
  }
};
