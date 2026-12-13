import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';

const sections = [
  ['about', 'About me'], ['skills', 'Skills & tools'], ['projects', 'Selected projects'],
  ['timeline', 'Experience & education'], ['achievements', 'Achievements'], ['contact', 'Get in touch'],
];

// Encode the inward normal of a rounded rectangle in the red and green channels.
// A neutral center keeps content legible. The displacement peaks just inside the rim.
function lensMap(width: number, height: number, radius: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const pixels = ctx.createImageData(width, height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const dx = Math.max(radius - x, 0) - Math.max(x - width + radius, 0);
      const dy = Math.max(radius - y, 0) - Math.max(y - height + radius, 0);
      const length = Math.hypot(dx, dy);
      const depth = Math.max(0, radius - length);
      const strength = 120 * Math.sin(Math.PI * Math.min(1, depth / 16)) / (length || 1);
      const i = 4 * (y * width + x);
      pixels.data[i] = 128 + strength * dx;
      pixels.data[i + 1] = 128 + strength * dy;
      pixels.data[i + 3] = 255;
    }
  }
  ctx.putImageData(pixels, 0, 0);
  return canvas.toDataURL();
}

function GlassFilter({ id, width, height, radius }: {
  id: string; width: number; height: number; radius: number;
}) {
  const [map] = useState(() => lensMap(width, height, radius));
  return map ? (
    <svg width="0" height="0" aria-hidden="true" className="absolute">
      <filter id={id} x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feImage href={map} width="100%" height="100%" preserveAspectRatio="none" result="lens" />
        <feDisplacementMap in="SourceGraphic" in2="lens" scale="32" xChannelSelector="R" yChannelSelector="G" />
        <feGaussianBlur stdDeviation="1.6" />
      </filter>
    </svg>
  ) : null;
}

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [glass, setGlass] = useState(false);
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const media = matchMedia('(min-width: 800px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    const device = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    const update = () => setGlass(media.matches && !device.connection?.saveData &&
      (device.deviceMemory ?? 8) > 4 && (device.hardwareConcurrency || 8) > 4 &&
      CSS.supports('backdrop-filter', 'url("#nav-lens")') && 'chrome' in window);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const dismiss = (event: Event) => {
      if (!header.current?.contains(event.target as Node)) setOpen(false);
    };
    const key = (event: KeyboardEvent) => {
      if (event.repeat || event.ctrlKey || event.altKey || event.metaKey ||
          (event.target as HTMLElement).closest('input, textarea, select, [contenteditable=true], [role=dialog]')) return;
      if (event.key.toLowerCase() === 'm' || (open && event.key === 'Escape')) {
        event.preventDefault();
        toggle.current?.focus({ preventScroll: true });
        setOpen(!open);
      }
    };
    document.addEventListener('keydown', key);
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    return () => {
      document.removeEventListener('keydown', key);
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
    };
  }, [open]);

  const close = () => setOpen(false);
  return (
    <header ref={header} className="journal-header" data-glass={glass}>
      {glass && <>
        <GlassFilter id="nav-lens" width={340} height={56} radius={28} />
        <GlassFilter id="index-lens" width={340} height={406} radius={26} />
      </>}
      <a className="signature" href="#hero" onClick={close} aria-label="Pratham Petwal, home">
        <strong>PP</strong><span>Pratham Petwal</span>
      </a>
      <nav aria-label="Main navigation" className="glass-bar">
        <a href="#projects" onClick={close}>Projects</a>
        <a href="/PRATHAM_RESUME_J.pdf" target="_blank" rel="noopener noreferrer" onClick={close}>Résumé <ArrowUpRight size={15}/></a>
        <button type="button" ref={toggle} onClick={() => setOpen(!open)}
          aria-expanded={open} aria-controls="journal-index" aria-keyshortcuts="m">
          {open ? <X size={18}/> : <Menu size={18}/>} {open ? 'Close' : 'Menu'}
        </button>
      </nav>
      <nav id="journal-index" aria-label="All sections" hidden={!open}>
        <div className="index-title">Journal index <kbd>Esc</kbd></div>
        {sections.map(([id, title], index) => (
          <a key={id} href={'#' + id} onClick={close}>
            <small>0{index + 1}</small>{title}<ArrowUpRight size={17}/>
          </a>
        ))}
        <div className="index-links">
          <a href="https://github.com/pratham9634">GitHub</a>
          <a href="https://www.linkedin.com/in/prathampetwal">LinkedIn</a>
          <a href="mailto:prathampetwal100@gmail.com">Email</a>
        </div>
      </nav>
    </header>
  );
}
