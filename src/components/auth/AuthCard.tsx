import type { ReactNode } from "react";

interface AuthCardProps {
  title: string;
  children: ReactNode;
}

export function AuthCard({ title, children }: AuthCardProps) {
  return (
    <div className="w-full max-w-[680px] rounded-md bg-[hsl(270,55%,12%)]/95 px-8 py-14 shadow-2xl sm:px-14 sm:py-16">
      <h1 className="text-center text-3xl font-bold tracking-tight text-white sm:text-4xl">
        {title}
      </h1>
      <div className="mt-10">{children}</div>
    </div>
  );
}
