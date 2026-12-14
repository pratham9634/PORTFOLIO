import {bindJournals} from './pageTransfer';
﻿import { useLayoutEffect, useRef } from 'react';
import { lightMode } from '../hooks/useSmoothScroll';
import './story.css';

type Scene = 'bind' | 'takeoff' | 'land';
const ease = (t:number, from:number, to:number) => {
  const x = Math.max(0, Math.min(1, (t-from)/(to-from)));
  return x*x*(3-2*x);
};

function Tools(){
  return <div className="relay">
    {['redis','python','react'].map(icon=><img key={icon} src={'/icons/'+icon+'.svg'} alt=""/>)}
  </div>
}

function Flight({landing}:{landing:boolean}){
  return <svg viewBox="0 0 480 240">
    <path className="air-route" d={landing?'M240 -80C240 60 25 30 90 148S374 38 240 120':'M240 120C342 0 460 124 343 173S240 204 240 320'} stroke="#a57443" strokeWidth="3" strokeLinecap="round" strokeDasharray="1 10" fill="none"/>
    <g className="craft" stroke="#29394c" strokeWidth="1.5" strokeLinejoin="round">
      <path className="sheet" fill="#fffdf4"/>
      <g className="print" stroke="#b18a55">
        <rect x="-91" y="-59" width="182" height="118" fill="none"/>
        <path d="M-48 -33H48M-69 -12H69M-69 1H69M-69 14H14" strokeWidth="3"/>
        {landing ? <g><circle cx="52" cy="27" r="19" fill="#b05c41"/><path d="M42 27l7 7 13 -15" stroke="#ffdfaa" strokeWidth="4"/></g>
          : <path d="M-68 44l34 -17 28 9 31 -18 20 12 23 -12" stroke="#29394c" fill="none"/>}
      </g>
      <path className="crease" fill="#ead6af"/>
      <path className="wing" fill="#c0cde0"/>
    </g>
    {landing && <g className="tack">
      <ellipse cx="247" cy="59" rx="13" ry="8" fill="#51281955"/>
      <path d="M240 58l-7 -17" stroke="#444" strokeWidth="3"/>
      <circle cx="234" cy="44" r="12" fill="#823728"/><circle cx="232" cy="40" r="11" fill="#bf573b"/>
      <circle cx="228" cy="36" r="3" fill="#ffcca0"/>
    </g>}
  </svg>
}

// Resolve artwork once, then scrub only the visible scene without React renders.
function animator(root:HTMLDivElement, scene:Scene){
  const find=(name:string)=>root.querySelector<SVGElement>(name)!;
  if(scene==='bind')return bindJournals(root);
  const landing=scene==='land', route=root.querySelector<SVGPathElement>('.air-route')!;
  let length=route.getTotalLength(), lastWidth=0;
  const craft=find('.craft'), paper=find('.sheet'), print=find('.print');
  const wing=find('.wing'), crease=find('.crease'), pin=find('.tack');
  return (t:number)=>{
    if(landing && lastWidth!==innerWidth){
      lastWidth=innerWidth;
      const x=innerWidth<845?240+(.05*innerWidth+24-innerWidth/2)*480/Math.min(innerWidth*.94,480):240;
      route.setAttribute('d',`M${x} -120C${x} 60 25 30 90 148S374 38 240 120`);
      length=route.getTotalLength();
    }
    const u=landing?1-t:t;
    const fold=landing?ease(u,.34,.52):ease(u,.22,.48);
    const fly=landing?ease(u,.52,.67):ease(u,.48,.78);
    const pos=length*(landing?1-fly:fly), p=route.getPointAtLength(pos);
    const before=route.getPointAtLength(Math.max(0,pos-1));
    const next=route.getPointAtLength(Math.min(length,pos+1));
    const angle=Math.atan2(next.y-before.y,next.x-before.x)*180/Math.PI;
    craft.setAttribute('transform','translate('+p.x+' '+p.y+') rotate('+(angle*fold)+') scale('+(1-.69*fly)+')');
    route.style.opacity=String(fold);
    craft.style.opacity=String(1-ease(u,.79,.88));
    print.style.opacity=String(1-ease(fold,0,.32));
    paper.setAttribute('d',`M100 ${-68*(1-fold)}L-100 -68L${-100+44*fold} 0L-100 68L100 ${68*(1-fold)}Z`);
    crease.setAttribute('d',`M100 0H-56L-84 ${43*fold}L-38 ${28*fold}Z`);
    wing.setAttribute('d',`M-56 0L-84 ${43*fold}L-30 ${16*fold}L100 0Z`);
    wing.style.opacity=crease.style.opacity=String(fold);
    if(pin){
      const drop=ease(t,.63,.71);
      pin.style.opacity=String(drop);
      pin.style.transform='translateY('+(-62*(1-drop))+'px)';
    }
  }
}

export function Story({scene}:{scene:Scene}){
  const ref=useRef<HTMLDivElement>(null);
  useLayoutEffect(()=>{
    const root=ref.current!;
    if(lightMode)return;
    const quiet=matchMedia('(prefers-reduced-motion: reduce)');
    const art=root.firstElementChild as HTMLElement;
    let draw:ReturnType<typeof animator>|undefined, frame=0;
    function paint(){
      frame=0;
      const {top,height}=root.getBoundingClientRect();
      if(!height||quiet.matches){if(scene==='bind')draw?.(0);return}
      const t=Math.min(1,Math.max(0,(innerHeight-top)/(innerHeight+height)));
      const travel=scene==='bind'?0:.32;
      art.style.transform='translateY('+((t-.5)*height*travel)+'px)';
      draw??=animator(root,scene);
      draw(t);
    }
    function update(){if(!frame)frame=requestAnimationFrame(paint)}
    const observer=new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting){
        window.addEventListener('scroll',update,{passive:true});
        window.addEventListener('resize',update);
        update();
      }else stop();
    },{rootMargin:'180px'});
    function stop(){
      if(scene==='bind')draw?.(0);
      window.removeEventListener('scroll',update);
      window.removeEventListener('resize',update);
      cancelAnimationFrame(frame);
      frame=0;
    }
    quiet.addEventListener('change',update);
    observer.observe(root);
    return ()=>{quiet.removeEventListener('change',update);observer.disconnect();stop()}
  },[scene]);
  return <div ref={ref} className={'story story-'+scene} aria-hidden="true">
    <div className="story-art">
      {scene==='bind'?<Tools/>:<Flight landing={scene==='land'}/>}
    </div>
  </div>
}
