type ColorSwatchProps = {
  hex: string;
  size?: number;
  title?: string;
  className?: string;
};

export function ColorSwatch({ hex, size = 16, title, className = "" }: ColorSwatchProps) {
  return (
    <span
      aria-hidden
      title={title}
      className={`inline-block shrink-0 rounded-full ${className}`}
      style={{
        width: size,
        height: size,
        backgroundColor: hex,
        boxShadow: "inset 0 0 0 1px rgba(0, 0, 0, 0.12)",
      }}
    />
  );
}
