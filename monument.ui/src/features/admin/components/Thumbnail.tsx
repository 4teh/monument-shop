import { ImageIcon } from '@/components/shared/icons';
import { getImageUrl } from '@/utils/imageUrl';

export const Thumbnail = ({ url }: { url?: string }) => (
  <div className="w-16 h-12 rounded-lg bg-slate-50 border border-slate-200 overflow-hidden flex items-center justify-center">
    {url ? <img src={getImageUrl(url)} alt="" className="w-full h-full object-cover" /> : <ImageIcon className="h-5 w-5 text-slate-400" />}
  </div>
);
