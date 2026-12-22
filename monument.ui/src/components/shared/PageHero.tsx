/** The title is for screen readers: the design shows only the subtitle. */
export const PageHero = ({ title, children }: { title: string; children: string }) => (
  <>
    <h1 className="sr-only">{title}</h1>
    <p className="hidden lg:block bg-ink-soft border-b border-white/5 px-4 py-4 text-[15px] text-ivory tracking-wide text-center">
      {children}
    </p>
  </>
);
