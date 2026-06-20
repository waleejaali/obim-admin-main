import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary";

interface AuthButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

const variantClasses: Record<Variant, string> = {
  primary:
    "bg-gradient-to-b from-[hsl(355,90%,65%)] to-[hsl(350,80%,52%)] text-white shadow-lg shadow-[hsl(355,80%,50%)]/30 hover:brightness-110",
  secondary: "bg-[hsl(280,25%,75%)] text-white hover:bg-[hsl(280,25%,80%)]",
};

export function AuthButton({
  variant = "primary",
  className = "",
  children,
  ...props
}: AuthButtonProps) {
  return (
    <button
      {...props}
      className={`w-full rounded-md py-3.5 text-sm font-semibold transition-all duration-200 active:scale-[0.99] ${variantClasses[variant]} ${className}`}
    >
      {children}
    </button>
  );
}
