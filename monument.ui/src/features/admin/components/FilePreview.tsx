import { useEffect, useRef } from 'react';

/** Shows a file that is not uploaded yet. */
export const FilePreview = ({ file, className }: { file: File; className: string }) => {
  const ref = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    if (ref.current) ref.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return <img ref={ref} alt="" className={className} />;
};
