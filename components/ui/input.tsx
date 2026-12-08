import type { InputHTMLAttributes } from "react";

export default function Input({
  className = "",
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={`w-full rounded-full border border-line bg-surface-2 px-4 py-2 text-sm text-text placeholder:text-muted focus:border-accent focus:outline-none ${className}`}
      {...props}
    />
  );
}
