export const PageHero = ({ children }: { children: string }) => (
  <p className="hidden lg:block bg-ink-soft border-b border-white/5 px-4 py-4 text-[15px] text-ivory tracking-wide text-center">
    {children}
  </p>
);
