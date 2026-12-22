import { getImageUrl } from '@/utils/imageUrl';
import { ImageIcon } from './icons';

interface ProductImageProps {
  url?: string;
  alt: string;
}

export const ProductImage = ({ url, alt }: ProductImageProps) => (url ? (
  <img src={getImageUrl(url)} alt={alt} loading="lazy" className="w-full h-full object-cover transition-transform duration-700 ease-out hover:scale-105 group-hover:scale-105" />
) : (
  <div className="w-full h-full flex flex-col items-center justify-center text-slate-300">
    <ImageIcon className="w-12 h-12 mb-3 opacity-50" strokeWidth={1} />
    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Фото очікується</span>
  </div>
));
