import type { InputHTMLAttributes } from "react";

interface AuthFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  id: string;
}

export function AuthField({ label, id, className = "", ...props }: AuthFieldProps) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-medium text-white/60">
        {label}
      </label>
      <input
        id={id}
        {...props}
        className={`w-full rounded-md bg-[hsl(270,50%,18%)]/70 px-4 py-3.5 text-sm text-white placeholder:text-white/40 outline-none transition focus:ring-2 focus:ring-[hsl(355,85%,60%)]/50 ${className}`}
      />
    </div>
  );
}
