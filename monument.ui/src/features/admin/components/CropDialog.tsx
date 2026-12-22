import { useRef, useState, type SyntheticEvent } from 'react';
import toast from 'react-hot-toast';
import ReactCrop, { centerCrop, makeAspectCrop, type Crop, type PixelCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import { Button } from '@/components/shared/Button';
import { cropImage } from '../utils/cropImage';

const ASPECT = 1;

const largestCenteredCrop = (width: number, height: number) => {
  const cropWidth = (Math.min(width, height * ASPECT) / width) * 100;
  return centerCrop(makeAspectCrop({ unit: '%', width: cropWidth }, ASPECT, width, height), width, height);
};

interface CropDialogProps {
  src: string;
  fileName: string;
  onSave: (file: File) => void;
  onCancel: () => void;
}

export const CropDialog = ({ src, fileName, onSave, onCancel }: CropDialogProps) => {
  const imageRef = useRef<HTMLImageElement>(null);
  const [crop, setCrop] = useState<Crop>();
  const [pixelCrop, setPixelCrop] = useState<PixelCrop>();

  const handleLoad = (e: SyntheticEvent<HTMLImageElement>) =>
    setCrop(largestCenteredCrop(e.currentTarget.width, e.currentTarget.height));

  const handleSave = async () => {
    if (!imageRef.current || !pixelCrop) return;
    try {
      onSave(await cropImage(imageRef.current, pixelCrop, fileName));
    } catch {
      toast.error('Не вдалося обрізати зображення');
    }
  };

  return (
    <div role="dialog" aria-modal="true" aria-label="Обрізати зображення" className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-xl shadow-2xl max-w-xl w-full p-6 space-y-4">
        <h3 className="text-xl font-bold text-gray-900 border-b pb-2">Обрізати зображення</h3>
        <div className="flex justify-center bg-gray-50 rounded-lg p-2 border border-gray-200">
          <ReactCrop crop={crop} onChange={setCrop} onComplete={setPixelCrop} aspect={ASPECT} className="max-h-[50vh]">
            <img ref={imageRef} src={src} alt="" onLoad={handleLoad} />
          </ReactCrop>
        </div>
        <div className="flex justify-end gap-3">
          <Button variant="cancel" onClick={onCancel}>Скасувати</Button>
          <Button variant="success" onClick={handleSave} disabled={!pixelCrop?.width}>Обрізати</Button>
        </div>
      </div>
    </div>
  );
};
