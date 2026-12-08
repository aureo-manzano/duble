export default function Chip({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`rounded-full border border-line bg-surface-2 px-2.5 py-1 text-xs text-muted ${className}`}
    >
      {children}
    </span>
  );
}
