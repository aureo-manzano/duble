import type { ButtonHTMLAttributes } from "react";

type Variant = "accent" | "outline" | "ghost";
type Size = "sm" | "md" | "lg";

const VAR: Record<Variant, string> = {
  accent: "btn-accent font-semibold",
  outline: "border border-line bg-transparent text-text hover:bg-surface-2 rounded-full font-medium",
  ghost: "bg-transparent text-muted hover:text-text rounded-full font-medium",
};

const SZ: Record<Size, string> = {
  sm: "px-3 py-1 text-xs",
  md: "px-4 py-1.5 text-sm",
  lg: "px-6 py-2.5 text-base",
};

export default function Button({
  variant = "accent",
  size = "md",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size }) {
  return (
    <button
      className={`${VAR[variant]} ${SZ[size]} transition-opacity hover:opacity-85 ${className}`}
      {...props}
    />
  );
}
