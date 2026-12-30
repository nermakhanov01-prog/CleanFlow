export function MobileProfileLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto min-h-dvh w-full max-w-[440px] overflow-x-hidden bg-[var(--background)] pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[env(safe-area-inset-top)]">
      {children}
    </main>
  );
}
