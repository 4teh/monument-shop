import type { PixelCrop } from 'react-image-crop';

/** Crops at the original resolution, not at the size of the preview on the screen. */
export const cropImage = (image: HTMLImageElement, crop: PixelCrop, fileName: string) => {
  const scaleX = image.naturalWidth / image.width;
  const scaleY = image.naturalHeight / image.height;

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(crop.width * scaleX);
  canvas.height = Math.round(crop.height * scaleY);
  canvas.getContext('2d')?.drawImage(
    image,
    crop.x * scaleX, crop.y * scaleY, crop.width * scaleX, crop.height * scaleY,
    0, 0, canvas.width, canvas.height,
  );

  return new Promise<File>((resolve, reject) => {
    canvas.toBlob(
      blob => (blob ? resolve(new File([blob], fileName, { type: blob.type })) : reject(new Error('The crop is empty'))),
      'image/jpeg',
      0.92,
    );
  });
};
