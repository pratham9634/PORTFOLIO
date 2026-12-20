import {useEffect,useRef,useState} from 'react';
import {ArrowRight} from 'lucide-react';
import {lightMode} from '../hooks/useSmoothScroll';
import './deskIntro.css';

const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const portrait=matchMedia('(max-aspect-ratio: 9/10)');
const atlas='/images/portfolio-grid.webp';

function showIntro(){
  const navigation=performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming|undefined;
  return !lightMode&&!reduced.matches&&scrollY===0&&!location.hash&&navigation?.type!=='back_forward'
    &&(!location.search||location.search.startsWith('?intro='));
}

// Two extra tiles on each side keep the edges covered during the marquee.
const rows=[
  [0,4,6,9,1,7,12,15,10],
  [8,2,10,5,13,3,4,11,6],
  [9,15,8,12,1,2,0,14,5],
  [4,3,1,7,5,11,6,9,13],
  [12,8,13,4,2,15,9,7,1],
  [5,14,2,10,8,0,3,12,6],
  [1,11,14,6,13,12,10,5,15],
  [6,0,7,10,5,2,4,3,9],
  [4,12,11,13,15,8,0,1,7],
];

export function DeskIntro(){
  const [active,setActive]=useState(showIntro);
  const grid=useRef<HTMLDivElement>(null);
  const tall=portrait.matches;
  useEffect(()=>{
    if(!active)return;
    const main=document.querySelector('main')!;
    const stage=main.querySelector<HTMLElement>('.studio-stage')!;
    const board=grid.current!;
    const controller=new AbortController();
    const {signal}=controller;
    const options={passive:true,signal};
    const finish=()=>setActive(false);
    main.inert=true;
    document.documentElement.dataset.desk='grid';
    window.addEventListener('wheel',finish,options);
    window.addEventListener('touchmove',finish,options);
    window.addEventListener('scroll',()=>{if(scrollY>0)finish()},options);
    window.addEventListener('keydown',e=>{if(e.key!=='Tab')finish()},options);
    window.addEventListener('pagehide',finish,options);
    reduced.addEventListener('change',finish,options);
    portrait.addEventListener('change',finish,options);

    // The title and role should already be readable at thumbnail size.
    for(const animation of stage.getAnimations({subtree:true})){
      if(animation instanceof CSSAnimation&&['studio-title','studio-rise','studio-write','card-drop'].includes(animation.animationName)){
        animation.finish();
      }
    }
    const scale=tall ? 0.44 : 0.30;
    const duration=3550;
    // Render a still copy at the hero's native size. It shares the strip's
    // transform and never needs to chase the grid on a separate timeline.
    const slot=board.querySelector<HTMLElement>('.hero-slot')!;
    const preview=stage.cloneNode(true) as HTMLElement;
    preview.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
    slot.inert=true;
    slot.append(preview);
    const syncSize=()=>{
      preview.style.width=stage.offsetWidth+'px';
      preview.style.height=stage.offsetHeight+'px';
      preview.style.setProperty('--figure',stage.style.getPropertyValue('--figure'));
      preview.style.transform='scale('+scale+')';
    };
    syncSize();
    const observer=new ResizeObserver(syncSize);
    observer.observe(stage);
    const animations=[board.animate([
      {transform:'rotate(-14deg) scale(1.32)',easing:'cubic-bezier(.18,.72,.27,1)'},
      {transform:'rotate(-8deg) scale(1)',offset:.26,easing:'ease-in-out'},
      {transform:'rotate(-7deg) scale(1.02)',offset:.59,easing:'cubic-bezier(.58,.02,.16,1)'},
      {transform:`rotate(0deg) scale(${1/scale})`}
    ],{duration,fill:'both'})];
    const heroDistance=tall?1.45:1.85;
    const glide={duration:duration*.56,easing:'cubic-bezier(.28,.32,.35,1)',fill:'both'} as const;
    board.querySelectorAll<HTMLElement>('.portfolio-strip').forEach((strip,index)=>{
      const delta=Math.abs(index-(tall?3:2));
      const carriesHero=delta===0;
      const direction=delta%2===0?1:-1;
      const distance=carriesHero?heroDistance:direction*(index%3===0?1.95:1.65);
      animations.push(strip.animate([
        {transform:`translate3d(${distance*100/9}%,0,0)`},
        {transform:'translate3d(0,0,0)'}
      ],carriesHero?glide:{duration:duration*.72,easing:'cubic-bezier(.22,.38,.42,1)',fill:'both'}));
    });
    const skip=board.parentElement!.querySelector('button')!;
    animations.push(skip.animate([{opacity:1},{opacity:0}],{delay:duration-300,duration:250,fill:'both'}));
    animations.push(board.animate([{opacity:1},{opacity:0}],{delay:duration-175,duration:175,fill:'both'}));
    const header=main.querySelector<HTMLElement>('.journal-header');
    if(header)animations.push(header.animate([{opacity:0},{opacity:1}],{delay:duration-310,duration:310,fill:'both'}));
    // The WebP is preloaded in index.html. Start the strips and zoom on
    // the same frame so a late image decode cannot interrupt the motion.
    animations[0].onfinish=finish;
    const timeout=window.setTimeout(finish,duration+650);
    return ()=>{
      controller.abort();
      observer.disconnect();
      preview.remove();
      window.clearTimeout(timeout);
      animations[0].onfinish=null;
      animations.forEach(a=>a.cancel());
      main.inert=false;
      delete document.documentElement.dataset.desk;
    };
  },[active,tall]);

  if(!active)return null;
  return <div className="desk-intro">
    <div ref={grid} className="portfolio-grid" aria-hidden="true">
      {(tall?[0,1,2,3,6,7,8]:[2,3,4,5,6]).map(y=>{
        const group=tall&&y===3;
        return <div key={y} className={group?'portfolio-row triple':'portfolio-row'}>
          <div className="portfolio-strip">
            {rows.slice(y,y+(group?3:1)).map((row,i)=>row.map((tile,x)=>{
              if(x===4&&(group||y===4))return i===0?<div key="hero" className="hero-slot studio"/>:null;
              return <div key={i*9+x} style={{backgroundImage:`url(${atlas})`,
                backgroundPosition:`${tile%4*100/3}% ${Math.floor(tile/4)*100/3}%`}}/>;
            }))}
          </div>
        </div>;
      })}
    </div>
    <button className="skip-grid" onClick={()=>setActive(false)}>Skip intro <ArrowRight size={15}/></button>
  </div>;
}
