"use client";

import { useEffect, useRef, useState } from 'react';
import { Copy, Check, ArrowUpRight } from 'lucide-react';
import './evening.css';
import { lightMode } from '../hooks/useSmoothScroll';

const SOCIAL_LINKS = [
  {
    name: "GitHub",
    handle: "pratham9634",
    href: "https://github.com/pratham9634",
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
        />
      </svg>
    ),
  },
  {
    name: "LinkedIn",
    handle: "prathampetwal",
    href: "https://www.linkedin.com/in/prathampetwal",
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.2V10.9H6.46M7.83 6.25a1.62 1.62 0 1 0 0 3.24 1.62 1.62 0 0 0 0-3.24z" />
      </svg>
    ),
  },
  {
    name: "Discord",
    handle: "pratham9634",
    href: "https://discord.com/users/@pratham",
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
        <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.929 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.893.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
      </svg>
    ),
  },
  {
    name: "Resume / CV",
    handle: "Curriculum Vitae",
    href: "/PRATHAM_RESUME_J.pdf",
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
        <polyline points="10 9 9 9 8 9" />
      </svg>
    ),
  },
];

function LocalTime(){
  const [currentTime, setCurrentTime] = useState("");

  // Live Local Time ticker
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true, timeZone:"Asia/Kolkata",
        })
      );
    };
    let timer:number|undefined;
    const observer=new IntersectionObserver(([entry])=>{
      window.clearInterval(timer);
      if(entry.isIntersecting){
        updateTime();
        timer=window.setInterval(updateTime,1000);
      }
    });
    observer.observe(document.getElementById('contact')!);
    return ()=>{observer.disconnect();window.clearInterval(timer)};
  }, []);

  return <small>Remote / Worldwide · {currentTime} IST</small>;
}

export const Contact: React.FC = () => {
  const [copiedItem, setCopiedItem] = useState<string | null>(null);
  const handleCopy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedItem(label);
      setTimeout(() => setCopiedItem(null), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };


  const scene=useRef<HTMLElement>(null);
  const pool=useRef<HTMLDivElement>(null);
  const last=useRef(0);
  useEffect(()=>{
    const el=scene.current!;
    const quiet=matchMedia('(prefers-reduced-motion: reduce), (hover:none) and (update:slow)');
    let frame=0;
    const sun=el.querySelector<HTMLElement>('.sun-disc')!;
    const stars=el.querySelector<HTMLElement>('.constellations')!;
    const sky=el.querySelector<HTMLElement>('.dusk')!;
    let previous=-1;
    const clamp=(n:number)=>Math.max(0,Math.min(n,1));
    function paint(){
      frame=0;
      const rect=el.getBoundingClientRect();
      if(rect.top>innerHeight || rect.bottom<0){
        document.documentElement.classList.toggle('after-dark',rect.bottom<0);
        return;
      }
      const t=lightMode || quiet.matches?1:clamp((innerHeight*.82-rect.top)/(rect.height-innerHeight*.18));
      document.documentElement.classList.toggle('after-dark',rect.top<45 && t>.72);
      if(previous===t)return;
      previous=t;
      const night=clamp((t-.43)*2.1);
      sky.style.setProperty('--amber',String(clamp(t*2.2)));
      sky.style.setProperty('--night',String(night));
      stars.style.opacity=String(night);
      sun.style.opacity=String(1-night);
      sun.style.transform='translateY('+t*54+'svh)';
    }
    function update(){if(!frame)frame=requestAnimationFrame(paint)}
    paint();
    const observer=new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting) window.addEventListener('scroll',update,{passive:true});
      else window.removeEventListener('scroll',update);
      update();
    },{rootMargin:'150px'});
    observer.observe(el);
    window.addEventListener('resize',update);
    quiet.addEventListener('change',update);
    return ()=>{
      observer.disconnect();
      cancelAnimationFrame(frame);
      document.documentElement.classList.remove('after-dark');
      window.removeEventListener('scroll',update);
      window.removeEventListener('resize',update);
      quiet.removeEventListener('change',update);
    };
  },[]);
  function ripple(e:React.PointerEvent<HTMLDivElement>){
    if(lightMode||e.pointerType!=='mouse'||e.timeStamp-last.current<170||!pool.current||
       matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const rect=pool.current.getBoundingClientRect();
    last.current=e.timeStamp;
    const ring=document.createElement('i');
    ring.style.left=(e.clientX-rect.left)+'px';
    ring.style.top=(e.clientY-rect.top)+'px';
    pool.current.append(ring);
    ring.animate([{transform:'scale(.1)',opacity:.9},{transform:'scale(1.5)',opacity:0}],{duration:1350,easing:'ease-out'}).onfinish=()=>ring.remove();
  }
  return <section id="contact" ref={scene} className="evening">
    <div className="dusk" onPointerMove={ripple}>
      <div className="sun-disc"/>
      <div className="constellations" aria-hidden="true">{Array.from({length:66},(_,i)=>
        <span key={i} style={{left:(i*37.23%100)+'%',top:(i*i*7.37%95)+'%',fontSize:10+i%11}}>{i%4?'·':'✧'}</span>)}</div>
      <svg className="valley" viewBox="0 0 1440 390" preserveAspectRatio="none" aria-hidden="true">
        <defs><path id="pine" d="M0 0l-9 21 4 -1 -10 19 6 -2 -11 20 17 -3v12h6V54l17 3 -11 -20 6 2 -10 -19 5 1z"/></defs>
        <path fill="#355447" opacity=".36" d="M0 80L175 6 310 91 530 36 790 135 968 43 1034 70 1230 4 1440 84V390H0Z"/>
        <path fill="#214c43" opacity=".75" d="M0 64Q162 18 390 140T947 120L1150 68 1250 95 1440 21V390H0Z"/>
        <path fill="#12372f" d="M0 98 Q315 225 709 188T1440 86V390H0Z"/>
        <g fill="#12372f">{Array.from({length:72},(_,i)=><use href="#pine" key={i} transform={'translate('+i*21+' '+(55+84*Math.sin(i/22))+') scale('+(1+(i*7%11)/10)+')'}/>)}</g>
        <path fill="#092c27" d="M0 198Q735 174 1440 198V390H0Z"/>
        <path stroke="#ffda89" opacity=".55" strokeWidth="3" d="M980 202h160m-197 9h123m-51 13h156m-161 12h71m-30 17h57m-38 24h18M200 232h96m22 8h41m310 -16h70"/>
      </svg>
      <div ref={pool} className="star-pool" aria-hidden="true"/>
      <div className="letter">
        <small>06 / Contact</small>
        <h2>You've reached the last page.<br/><em>Let's write the next one together.</em></h2>
        {['prathampetwal100@gmail.com','+919634496058'].map((value,i)=>
          <div className="address" key={value}>
            <a href={(i?'tel:':'mailto:')+value}>{i?'+91 9634496058':value}</a>
            <button aria-label={copiedItem===value?'Copied':i?'Copy phone':'Copy email'} onClick={()=>handleCopy(value,value)}>
              {copiedItem===value?<Check size={17}/>:<Copy size={17}/>}
            </button>
          </div>)}
        <nav aria-label="Social links">{SOCIAL_LINKS.map(s=><a key={s.name} target="_blank" rel="noopener noreferrer" href={s.href}>{s.icon}{s.name}<ArrowUpRight size={13}/></a>)}</nav>
        <LocalTime/>
      </div>
      <svg className="desk-light" viewBox="0 0 380 370" aria-hidden="true">
        <defs><linearGradient id="brass"><stop stopColor="#89542c"/><stop offset=".45" stopColor="#ffe193"/><stop offset="1" stopColor="#a06229"/></linearGradient>
        <linearGradient id="beam" x2="0" y2="1"><stop stopColor="#ffe896" stopOpacity=".9"/><stop offset="1" stopColor="#ffbf50" stopOpacity="0"/></linearGradient></defs>
        <path fill="url(#beam)" d="M85 102L-65 346H198L167 141Z"/>
        <g stroke="#091f1c" strokeWidth="5" fill="url(#brass)" strokeLinejoin="round">
          <path d="M225 326l78 -169 -132 -111 -9 11 123 109 -76 157z"/>
          <path d="M199 321l74 -152 -115 -101 -8 8 107 98 -73 147z"/>
          <circle cx="279" cy="163" r="19"/><circle cx="279" cy="163" r="7" fill="#1c463a"/>
          <path d="M130 83l31 -41 24 18 -29 36Z"/>
          <circle cx="122" cy="116" r="25" fill="#fff7bf" className="filament"/>
          <path fill="#275846" d="M63 92Q134 14 171 87L175 151Z"/>
          <path d="M62 85l119 59 -6 12 -119 -59zM125 343q7 -30 87 -30t88 30Z"/>
          <rect x="114" y="341" width="194" height="14" rx="6" fill="#24483c"/>
          <path d="M-150 355H440v17h-590z"/>
          <path fill="#aa5439" d="M-15 323H95v30H-15z"/><path fill="#fff2c7" d="M-8 329H90v17H-8z"/>
          <path fill="#edbc66" d="M0 297h79v24H0z"/>
        </g>
      </svg>
    </div>
  </section>;
};
export default Contact;
