import { useEffect, useRef, type RefObject } from 'react';
import { lightMode } from '../hooks/useSmoothScroll';
import './handoff.css';

const clamp=(v:number)=>Math.max(0,Math.min(1,v));
function ease(value:number){
  const t=clamp(value);
  return t*t*(3-2*t);
}

export function Handoff({stage}:{stage:RefObject<HTMLDivElement>}){
  const model=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    if(lightMode)return;
    const scene=stage.current!;
    const hero=scene.parentElement!;
    const device=model.current!;
    const lid=device.querySelector<HTMLElement>('.hinged-lid')!;
    const deck=device.querySelector<HTMLElement>('.key-deck')!;
    const rig=scene.querySelector<HTMLElement>('.camera-rig')!;
    const ui=scene.querySelector<HTMLElement>('.case-controls')!;
    const paper=scene.querySelector<HTMLElement>('.studio-paper')!;
    const about=document.getElementById('about')!;
    const diary=about.querySelector<HTMLElement>('.diary-stage')!;
    const front=diary.querySelector<HTMLElement>('.diary-front')!;
    const quiet=matchMedia('(prefers-reduced-motion:reduce), (max-height:480px)');
    let start=0,span=1,screen=0,screenY=0,finalWidth=0,finalHeight=0,finalY=0;
    let frame=0,last=-1,viewport=0;
    function reset(){
      last=-1;
      hero.classList.remove('connected','closing');
      for(const el of [device,lid,deck,rig,ui,paper,diary])el.removeAttribute('style');
      about.style.removeProperty('--desk');
      diary.inert=false;
      rig.inert=false;
      ui.inert=false;
    }
    function paint(){
      frame=0;
      if(quiet.matches)return;
      const t=clamp((window.scrollY-start)/span);
      if(last===t)return;
      last=t;
      const appear=ease(t/.14);
      const close=ease((t-.11)/.42);
      const rotate=ease((t-.48)/.3);
      const leather=ease((t-.775)/.19);
      const pull=ease((t-.04)/.48);
      const w=screen*1.045;
      const h=screen*.59;
      const shrink=1-.27*pull;
      // Rotate the closed landscape lid into the portrait footprint of the real cover.
      const sx=shrink+(finalHeight/w-shrink)*rotate;
      const sy=shrink+(finalWidth/h-shrink)*rotate;
      const baseAngle=73*(1-close);
      const y=screenY+h*.5+(finalY-h*shrink*.5-screenY-h*.5)*pull;
      const radians=rotate*Math.PI/2;
      const fit=Math.min(1,(viewport*.925)/(w*sx*Math.cos(radians)+h*sy*Math.sin(radians)));
      const center=y+h*.5*shrink;
      device.style.transform='translateY('+center+'px) rotate('+(-90*rotate)+'deg) scale('+(sx*fit)+','+(sy*fit)+') translate(-50%,-50%)';
      device.style.opacity=String(appear*(1-ease((t-.87)/.09)));
      lid.style.transform='rotateX('+(-180*close)+'deg)';
      deck.style.transform='rotateX('+(-baseAngle)+'deg)';
      deck.style.opacity=String(1-ease((t-.52)/.13));
      lid.style.setProperty('--monogram',String(1-ease((t-.58)/.16)));
      rig.style.opacity=String(1-appear);
      rig.inert=t>.08;
      ui.inert=t>.1;
      ui.style.setProperty('--retreat',String(1-ease(t/.14)));
      hero.classList.toggle('closing',t>0);
      paper.style.opacity=String(ease((t-.13)/.62));
      about.style.setProperty('--desk',String(ease((t-.88)/.12)));
      diary.style.opacity=String(leather);
      diary.style.translate=t===1?'':'0 '+(window.scrollY-start-span)+'px';
      diary.inert=t<.93;
      diary.style.pointerEvents=t<.93?'none':'';
      document.documentElement.classList.toggle('in-studio',t<.54);
    }
    function update(){if(!frame)frame=requestAnimationFrame(paint)}
    function measure(){
      if(quiet.matches){reset();return}
      hero.classList.add('connected');
      const width=scene.clientWidth,height=scene.clientHeight;
      viewport=width;
      const portrait=width<=1100 && width<=height;
      screen=portrait?Math.min(width*.78,height*.515):Math.min(width*.51,height*.89);
      screenY=height*(portrait ? .61 : .5);
      start=height*2.1;
      span=hero.offsetHeight-height-start;
      const scale=Number(diary.dataset.scale)||1;
      finalWidth=front.offsetWidth*scale;
      finalHeight=front.offsetHeight*scale;
      finalY=parseFloat(getComputedStyle(diary).top)+Number(diary.dataset.drop||0)+finalHeight/2;
      device.style.width=screen*1.045+'px';
      device.style.height=screen*.59+'px';
      last=-1;
      paint();
    }
    const observer=new ResizeObserver(measure);
    for(const el of [scene,front,diary])observer.observe(el);
    measure();
    window.addEventListener('scroll',update,{passive:true});
    quiet.addEventListener('change',measure);
    return ()=>{
      cancelAnimationFrame(frame);
      observer.disconnect();
      quiet.removeEventListener('change',measure);
      window.removeEventListener('scroll',update);
      reset();
    };
  },[stage]);
  return <>
    <div className="studio-paper" aria-hidden="true"/>
    <div ref={model} className="hinge-model" aria-hidden="true">
      <div className="key-deck"><div/><i/></div>
      <div className="hinged-lid"><div className="lid-display"/><div className="lid-metal"><span>PP</span></div></div>
    </div>
  </>;
}
