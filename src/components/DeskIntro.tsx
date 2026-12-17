import {useEffect,useRef,useState} from 'react';
import {Assembly} from './Assembly';
import {ArrowRight} from 'lucide-react';
import {lightMode} from '../hooks/useSmoothScroll';
import './deskIntro.css';

const reduced=matchMedia('(prefers-reduced-motion: reduce)');

function initialVisit(){
  const navigation=performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming|undefined;
  if(lightMode||reduced.matches||navigation?.type==='back_forward')return 'off';
  if(navigation?.type==='reload')return 'full';
  return scrollY>0||location.hash||(location.search&&location.search!=='?intro=assembly')?'off':'full';
}

export function DeskIntro(){
  const [mode,setMode]=useState(initialVisit);
  const overlay=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    if(mode==='off')return;
    const root=document.documentElement;
    const main=document.querySelector('main')!;
    const node=overlay.current!;
    const controls=new AbortController();
    const {signal}=controls;
    const timers:number[]=[];
    let finished=false;
    function finish(){
      if(finished||signal.aborted)return;
      finished=true;
      setMode('off');
    }
    function later(action:()=>void,ms:number){timers.push(window.setTimeout(action,ms))}
    root.dataset.desk=mode;
    main.inert=true;
    const options={signal,passive:true};
    node.querySelector('button')?.addEventListener('click',finish,options);
    window.addEventListener('wheel',finish,options);
    window.addEventListener('touchmove',finish,options);
    window.addEventListener('keydown',e=>{if(e.key!=='Tab')finish()},{signal,capture:true});
    reduced.addEventListener('change',finish,options);
    window.addEventListener('pagehide',finish,options);

    const find=(selector:string)=>node.querySelector<HTMLElement>(selector)!;
    const counter=find('.build-status b'),bar=find('.build-status i');
    const portrait=main.querySelector<HTMLImageElement>('.ink-portrait')!;
    const machine=find('.part-machine');
    const box=machine.getBoundingClientRect();
    // Mounted after Hero so its responsive --figure is applied before measuring.
    const screen=portrait.getBoundingClientRect();
    // The pass cord is already swinging. Read its resting layout, not its animated bounds.
    const pass=main.querySelector<HTMLElement>('.pass-sleeve')!;
    const anchor=pass.closest('.pass-drop')!.getBoundingClientRect();
    const badge={left:anchor.left,top:anchor.top+pass.offsetTop,width:pass.offsetWidth,height:pass.offsetHeight};
    const centered=scrollY<10&&screen.width>0&&screen.top<innerHeight;
    const cx=box.left+box.width/2,cy=box.top+box.height/2;
    const hingeX=centered?screen.left+screen.width*.503:cx;
    const hingeY=centered?screen.top+screen.height*.675:cy;
    const size=centered?screen.width*.517/box.width:1;
    let decoded=false;
    portrait.decode().then(()=>{decoded=true},()=>{decoded=true});
    const transitions:Animation[]=[];
    const snap='cubic-bezier(.43,0,.19,1.045)';
    function animate(el:HTMLElement,frames:Keyframe[],delay:number,duration:number,easing=snap,fill:FillMode='forwards'){
      const animation=el.animate(frames,{delay,duration,easing,fill});
      transitions.push(animation);
      return animation;
    }
    function fade(selector:string,delay:number,duration:number){
      return animate(find(selector),[{opacity:1},{opacity:0}],delay,duration,'ease-in-out');
    }
    const travel=(x:number,y:number,k:number)=>`translate3d(${x}px,${y}px,0) scale(${k})`;
    // Sample each curved entrance once. The browser interpolates between the
    // samples on its own timeline, independently of the numeric readout.
    function enter(name:string,dx:number,dy:number,bend:number,turn:number,delay:number){
      const el=find('.part-'+name+' .build-object');
      const frames=Array.from({length:25},(_,i)=>{
        const t=i/24, u=1-t,arc=4*t*u*bend;
        const x=innerWidth*(dx*u-dy*arc),y=innerHeight*(dy*u+dx*arc);
        const transform=`perspective(750px) translate3d(${x}px,${y}px,${-220*u}px) rotateZ(${turn*u}deg) rotateY(${turn*.85*u+9*t}deg) rotateX(${26*u-6}deg)`;
        return {transform,opacity:Math.min(1,t*3)};
      });
      animate(el,frames,delay,1020,'cubic-bezier(.17,.69,.21,1)','both');
      animate(el,[frames[24],{transform:'perspective(750px) translate3d(0,-5px,0) rotateZ(-4deg) rotateY(-8deg) rotateX(8deg)',offset:.45},
        {transform:'perspective(750px) translate3d(0,0,0) rotateZ(0deg) rotateY(0deg) rotateX(0deg)'}],delay+1020,1650,'ease-in-out');
    }
    enter('audio',-.39,-.28,.28,-48,115);
    enter('diary',-.4,.13,-.32,43,360);
    enter('pencil',.15,-.45,.28,68,505);
    enter('coffee',.38,-.11,-.25,-31,240);
    enter('badge',-.13,.47,.32,-47,635);
    enter('plane',.42,.27,.44,68,765);
    function dock(name:string,x:number,y:number,width:number,delay:number,duration:number,bend:number){
      const part=find('.part-'+name);
      const r=part.getBoundingClientRect();
      const scale=width/part.offsetWidth;
      const dx=x-r.left-r.width/2,dy=y-r.top-r.height/2;
      const angle=parseFloat(getComputedStyle(part).rotate)||0;
      const frames=Array.from({length:25},(_,i)=>{
        const t=i/24,arc=t*(1-t)*bend;
        return {transform:travel(dx*t-dy*arc,dy*t+dx*arc,1+(scale-1)*t),rotate:angle*(1-t)+'deg'};
      });
      animate(part,frames,delay,duration,'cubic-bezier(.48,0,.2,1)');
      fade('.part-'+name,delay+duration-165,290);
    }
    dock('plane',cx,cy,6,1810,740,1.04);
    dock('coffee',cx,cy,15,1930,775,-.52);
    dock('pencil',cx,cy,14,2050,715,.36);
    dock('diary',cx,cy,10,2160,785,-.48);
    dock('audio',hingeX,centered?screen.top+screen.height*.355:cy,box.width*size*.63,2600,1050,-.41);
    dock('badge',centered&&badge.width?badge.left+badge.width/2:cx,centered&&badge.width?badge.top+badge.height/2:cy,badge.width||10,2760,1150,-.35);
    const timeline=animate(machine,[
      {transform:'perspective(950px) rotateY(-25deg) rotateZ(-10deg) scale(.84)',easing:'ease-out'},
      {transform:'perspective(950px) rotateY(-12deg) rotateZ(-6deg) scale(.95)',offset:.32,easing:'ease-in-out'},
      {transform:'perspective(950px) rotateY(9deg) rotateZ(3deg) scale(1)',offset:.63,easing:'cubic-bezier(.42,0,.18,1)'},
      {transform:travel(hingeX-cx,hingeY-cy,size)}
    ],0,3760,'linear');
    // The deck rises from below, the keys slide in from the left and the
    // display descends from above. All three use the same hinge origin.
    function arrive(selector:string,start:string,rest:string,delay:number){
      animate(find(selector),[{transform:start,opacity:0},{transform:rest,opacity:1}],delay,1010,
        'cubic-bezier(.14,.71,.18,1)','both');
    }
    arrive('.build-deck','translate3d(9vw,65vh,-80px) rotateX(12deg)','translate3d(0,0,0) rotateX(59deg)',0);
    arrive('.build-keys','translate3d(-75vw,10vh,-110px) rotateX(16deg)','translate3d(0,-30cqw,0) rotateX(56deg)',290);
    arrive('.build-lid','translate3d(3vw,-63vh,-100px) rotateX(-22deg)','translate3d(0,-40cqw,0) rotateX(-79deg)',150);
    animate(find('.build-keys'),[
      {transform:'translateY(-30cqw) rotateX(56deg)'},
      {transform:'translateY(1.5cqw) rotateX(59deg)'}
    ],2060,640);
    animate(find('.build-lid'),[
      {transform:'translateY(-40cqw) rotateX(-79deg)',easing:'cubic-bezier(.4,0,.21,1)'},
      {transform:'translateY(0) rotateX(-90deg)',offset:.42,easing:'cubic-bezier(.25,0,.19,1.04)'},
      {transform:'translateY(0) rotateX(0deg)'}
    ],2280,1310,'linear');
    animate(find('.build-deck'),[{transform:'rotateX(59deg)'},{transform:'rotateX(77deg)'}],2790,900);
    animate(find('.build-keys'),[{transform:'translateY(1.5cqw) rotateX(59deg)'},{transform:'translateY(.7cqw) rotateX(77deg)'}],2790,900);
    animate(find('.build-lid span'),[{opacity:0},{opacity:1}],3090,420,'ease-out');
    animate(find('.build-shadow'),[
      {opacity:0,transform:'scale(.45)'},
      {opacity:.68,transform:'scale(.85)',offset:.36},
      {opacity:.95,transform:'scale(1)',offset:.74},
      {opacity:0,transform:'scale(.75)'}
    ],0,3330,'ease-in-out');
    fade('.build-guides',2120,790);
    fade('.build-dial',2360,820);
    fade('.assembly-paper',3090,850);
    fade('.build-status',3070,300);
    // Keep the registered hinge still. One feathered sweep exposes the real
    // portrait underneath the lid, keys and chassis in the same coordinate space.
    if(centered&&CSS.supports('mask-image','linear-gradient(black,transparent)')){
      const maskImage='linear-gradient(107deg,transparent 42%,black 58%)';
      const maskSize='260% 100%';
      animate(find('.build-sweep'),[
        {maskImage,maskSize,maskPosition:'100% 50%'},
        {maskImage,maskSize,maskPosition:'0% 50%'}
      ],3760,850,'cubic-bezier(.28,.04,.65,1)');
    }else fade('.part-machine',3760,850);
    const end=fade('.skip-assembly',4080,550);
    if(centered){
      // Let the portrait appear behind the laptop before the rest of the
      // studio. Cancel these effects on skip to restore natural hover states.
      for(const [selector,delay] of [['.studio-intro',3600],['.journal-header',3950],['.pass-drop',3650],['.inspect-hint',4000]] as const){
        const el=main.querySelector<HTMLElement>(selector);
        if(el)animate(el,[{opacity:0},{opacity:1}],delay,520,'ease-in-out','both');
      }
    }
    // Allow a short pause before exposing the hero on a slow connection.
    later(()=>{
      if(decoded)return;
      transitions.forEach(animation=>animation.pause());
      later(()=>{
        transitions.forEach(animation=>animation.play());
        frame=requestAnimationFrame(update);
      },180);
      cancelAnimationFrame(frame);
    },2810);
    let frame=0;
    function update(){
      const progress=Math.max(0,Math.min(1,Number(timeline.currentTime)/3050));
      counter.textContent=Math.floor(progress*100)+'%';
      bar.style.transform='scaleX('+progress+')';
      if(progress<1)frame=requestAnimationFrame(update);
    }
    frame=requestAnimationFrame(update);
    end.onfinish=finish;
    later(finish,5050);
    return ()=>{
      cancelAnimationFrame(frame);
      controls.abort();
      end.onfinish=null;
      transitions.forEach(animation=>animation.cancel());
      timers.forEach(window.clearTimeout);
      main.inert=false;
      delete root.dataset.desk;
    };
  },[mode]);
  if(mode==='off')return null;
  return <div ref={overlay} className="desk-intro">
    <div className="assembly-paper"/>
    <Assembly/>
    <div className="build-status" role="status">Assembling <b>0%</b><i/></div>
    <button className="skip-assembly">Skip intro <ArrowRight size={15}/></button>
  </div>
}

