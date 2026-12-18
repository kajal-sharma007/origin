export function AnimatedHeading({ lines, className = "" }: { lines: readonly string[]; className?: string }) {
  return (
    <h2 className={`display ${className}`} aria-label={lines.join(" ")}>
      {lines.map((line, index) => (
        <span className="text-mask" key={line} aria-hidden="true">
          <span className={index === lines.length - 1 && index > 0 ? "last-line" : undefined} data-reveal>{line}</span>
        </span>
      ))}
    </h2>
  );
}
