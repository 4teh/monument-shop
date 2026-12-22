import { getImageUrl } from '@/utils/imageUrl';

export const Thumbnail = ({ url }: { url?: string }) => (
  <div className="w-16 h-12 mx-auto rounded-lg bg-gray-50 border border-gray-200 overflow-hidden flex items-center justify-center text-gray-400 text-[10px] font-bold">
    {url ? <img src={getImageUrl(url)} alt="" className="w-full h-full object-cover" /> : 'НЕМАЄ'}
  </div>
);
