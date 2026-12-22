import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeftIcon } from '@/components/shared/icons';
import { ProductImage } from '@/components/shared/ProductImage';
import { getImageUrl } from '@/utils/imageUrl';

const EDGE = 10;
const arrowClass = 'absolute z-10 w-8 h-8 flex items-center justify-center rounded-full bg-white/90 shadow-sm text-gold hover:bg-white top-1/2 -translate-y-1/2 md:left-1/2 md:right-auto md:-translate-x-1/2 md:translate-y-0';

interface ThumbnailsProps {
  images: string[];
  selected: number;
  onSelect: (index: number) => void;
}

/** A row on phones and a column on wider screens, with arrows when it does not fit. */
const Thumbnails = ({ images, selected, onSelect }: ThumbnailsProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const [canScroll, setCanScroll] = useState({ back: false, forward: false });

  const updateArrows = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    // Only one of the two directions can overflow.
    const position = el.scrollTop + el.scrollLeft;
    const max = (el.scrollHeight - el.clientHeight) + (el.scrollWidth - el.clientWidth);
    setCanScroll({ back: position > EDGE, forward: position < max - EDGE });
  }, []);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new ResizeObserver(updateArrows);
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [updateArrows, images]);

  const scroll = (direction: 1 | -1) => {
    const el = ref.current;
    el?.scrollBy({ top: direction * el.clientHeight / 2, left: direction * el.clientWidth / 2, behavior: 'smooth' });
  };

  return (
    <div className="relative w-full md:w-20 lg:w-24 md:h-0 md:min-h-full flex-shrink-0">
      {canScroll.back && (
        <button onClick={() => scroll(-1)} aria-label="Попередні фото" className={`${arrowClass} left-1 md:top-1`}>
          <ChevronLeftIcon className="w-5 h-5 md:rotate-90" strokeWidth={2.5} />
        </button>
      )}
      <div ref={ref} onScroll={updateArrows} className="h-full flex md:flex-col gap-3 overflow-x-auto md:overflow-x-hidden md:overflow-y-auto [scrollbar-width:none]">
        {images.map((url, index) => (
          <button
            key={url}
            onClick={() => onSelect(index)}
            aria-label={`Фото ${index + 1}`}
            aria-pressed={index === selected}
            className={`aspect-[3/4] w-20 md:w-full flex-shrink-0 rounded-xl overflow-hidden border-2 transition-all ${index === selected ? 'border-gold shadow-md' : 'border-transparent opacity-60 hover:opacity-100'}`}
          >
            <img src={getImageUrl(url)} alt="" className="w-full h-full object-cover" />
          </button>
        ))}
      </div>
      {canScroll.forward && (
        <button onClick={() => scroll(1)} aria-label="Наступні фото" className={`${arrowClass} right-1 md:top-auto md:bottom-1`}>
          <ChevronLeftIcon className="w-5 h-5 rotate-180 md:-rotate-90" strokeWidth={2.5} />
        </button>
      )}
    </div>
  );
};

export const ProductGallery = ({ images, name }: { images: string[]; name: string }) => {
  const [selected, setSelected] = useState(0);

  return (
    <div className="min-w-0 flex flex-col-reverse md:flex-row gap-3 lg:gap-4 justify-center lg:justify-start">
      {images.length > 1 && <Thumbnails images={images} selected={selected} onSelect={setSelected} />}
      <div className="w-full max-w-[500px] mx-auto md:mx-0 aspect-[3/4] bg-slate-50 rounded-2xl overflow-hidden shadow-sm border border-slate-200">
        <ProductImage url={images[selected]} alt={name} />
      </div>
    </div>
  );
};
