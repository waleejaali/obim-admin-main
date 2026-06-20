import type { ReactNode } from "react";

interface AuthLayoutProps {
  background: string;
  children: ReactNode;
}

export function AuthLayout({ background, children }: AuthLayoutProps) {
  return (
    <div
      className="relative min-h-screen w-full bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: `url(${background})` }}
    >
      <div className="absolute inset-0 bg-black/40" />
      <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-10">
        {children}
      </div>
    </div>
  );
}
