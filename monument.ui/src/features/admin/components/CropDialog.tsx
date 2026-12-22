import { useRef, useState, type SyntheticEvent } from 'react';
import toast from 'react-hot-toast';
import ReactCrop, { centerCrop, makeAspectCrop, type Crop, type PixelCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import { Button } from '@/components/shared/Button';
import { Modal } from '@/components/shared/Modal';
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
    <Modal title="Обрізати зображення" onClose={onCancel} className="max-w-xl space-y-4">
      <div className="flex justify-center bg-gray-50 rounded-lg p-2 border border-gray-200">
        <ReactCrop crop={crop} onChange={setCrop} onComplete={setPixelCrop} aspect={ASPECT} className="max-h-[50vh]">
          <img ref={imageRef} src={src} alt="" onLoad={handleLoad} />
        </ReactCrop>
      </div>
      <div className="flex justify-end gap-3">
        <Button variant="cancel" onClick={onCancel}>Скасувати</Button>
        <Button variant="success" onClick={handleSave} disabled={!pixelCrop?.width}>Обрізати</Button>
      </div>
    </Modal>
  );
};
