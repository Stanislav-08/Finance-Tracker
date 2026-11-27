/** Single-colour SVG icon that takes the surrounding text colour, so it is right in light and dark mode. */
export default function Icon({ src, size = 22, className = "" }: { src: string; size?: number; className?: string }) {
  const mask = `url("${src}")`;
  return <span className={`icon ${className}`} aria-hidden="true" style={{ width: size, height: size, WebkitMaskImage: mask, maskImage: mask }} />;
}
