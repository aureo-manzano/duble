export default function Badge({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold text-white ${className}`}
    >
      {children}
    </span>
  );
}
