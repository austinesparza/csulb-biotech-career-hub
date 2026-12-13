import Image from 'next/image';

export function EmployerLogo({ src, name, decorative = false }: {src: string; name: string; decorative?: boolean}) {
  // Keep employer tracking and unreliable remote images out of the public directory.
  if (src.startsWith('https://')) return <span className="logo-fallback" aria-hidden={decorative}>{name}</span>;
  return <Image src={src} alt={decorative ? '' : name}
    width={180} height={64} />;
}
