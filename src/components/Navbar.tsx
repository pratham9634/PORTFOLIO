import { useEffect, useRef, useState } from 'react';
import { Recruiter } from './Recruiter';
import { ArrowUpRight } from 'lucide-react';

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
        <feDisplacementMap in="SourceGraphic" in2="lens" scale="23" xChannelSelector="R" yChannelSelector="G" />
        <feGaussianBlur stdDeviation="2.2" />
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
      if (document.querySelector('dialog[open]') || event.repeat || event.ctrlKey || event.altKey || event.metaKey ||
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

  const [active,setActive]=useState('hero');
  useEffect(()=>{
    const items=['hero',...sections.map(([id])=>id),'footer'].map(id=>document.getElementById(id)!);
    let frame=0,lastIndex=-1,positions:number[]=[];
    function paint(){
      frame=0;
      const y=window.scrollY;
      const index=positions.reduce((current,top,i)=>top<=y+innerHeight*.33?i:current,0);
      if(index!==lastIndex){lastIndex=index;setActive(items[index].id)}
    }
    function schedule(){if(!frame)frame=requestAnimationFrame(paint)}
    function measure(){
      positions=items.map(el=>el.getBoundingClientRect().top+scrollY);
      schedule();
    }
    const resize=new ResizeObserver(measure);
    items.forEach(el=>resize.observe(el));
    measure();
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',measure);
    return ()=>{
      resize.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll',schedule);
      window.removeEventListener('resize',measure);
    };
  },[]);

  const close = () => setOpen(false);
  return (
    <><header ref={header} className="journal-header" data-glass={glass} data-open={open} data-section={active}>
      {glass && <>
        <GlassFilter id="nav-lens" width={400} height={56} radius={28} />

      </>}
      <nav aria-label="Main navigation" className="glass-bar">
        <a href="#projects" aria-current={active==='projects'?'location':undefined} onClick={close}>Projects</a>
        <a href="/PRATHAM_RESUME_J.pdf" target="_blank" rel="noopener noreferrer" onClick={close}>Résumé <ArrowUpRight size={15}/></a>
        <button className="recruit-link" aria-label="Recruiter mode" aria-keyshortcuts="r" onClick={()=>{close();window.dispatchEvent(new Event('recruiter'))}}>Recruiter<span> mode</span></button>
        <button type="button" ref={toggle} onClick={() => setOpen(!open)}
          aria-expanded={open} aria-controls="journal-index" aria-keyshortcuts="m">
          <i className="island-toggle" aria-hidden="true"/><span className="sr-only">{open ? 'Close menu' : 'Menu'}</span>
        </button>
      </nav>
      <div className="island-expansion" aria-hidden={!open} ref={node=>{if(node)node.inert=!open}}>
      <div><nav id="journal-index" aria-label="All sections">
        <div className="index-title">Journal index <kbd>Esc</kbd></div>
        <a href="#hero" onClick={close} aria-current={active==='hero'?'location':undefined}><small>00</small>Home<ArrowUpRight size={17}/></a>
        {sections.map(([id, title], index) => (
          <a key={id} href={'#' + id} aria-current={active===id?'location':undefined} onClick={close} style={{transitionDelay:open?index*27+'ms':'0ms'}}>
            <small>0{index + 1}</small>{title}<ArrowUpRight size={17}/>
          </a>
        ))}
        <div className="index-links">
          <a href="https://github.com/pratham9634">GitHub</a>
          <a href="https://www.linkedin.com/in/prathampetwal">LinkedIn</a>
          <a href="mailto:prathampetwal100@gmail.com">Email</a>
        </div>
      </nav></div></div>
    </header><Recruiter/></>
  );
}
