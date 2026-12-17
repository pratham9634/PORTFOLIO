import {useEffect} from 'react';
import {lightMode} from './useSmoothScroll';

const ns='http://www.w3.org/2000/svg';
const frames='.journal-header,.diary-front,.practice-left,.practice-right,.wall-note,.skill-leaf,.work-sheet,.case-ticket,.proof-note,.pass-sleeve,.travel-slip button,.field-notes,.inspect-hint,.journal-page,.diary-open,.studio-profile button,.case-copy button,.address,.leaf-badges>*,.leaf-tab,.pass-print,.recruit-link,.studio-screen,.credential-window,.passport,.visa,.inspect-note,.archive-tabs button,.case-step';
const controls='a,button,summary,[role=button],[role=checkbox]';
const skip='.inspect-zone,.leaf-toggle,.lens-window';

// One local displacement brush shared by all surfaces. Neutral grey outside
// the brush preserves the layout, text and hit testing of the original element.
function brush(){
  const svg=document.createElementNS(ns,'svg');
  svg.setAttribute('width','0');
  svg.setAttribute('height','0');
  svg.setAttribute('aria-hidden','true');
  svg.style.position='fixed';
  svg.innerHTML='<defs><filter id="ink-elastic" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feFlood flood-color="#808080" result="base"/><feImage preserveAspectRatio="none" result="pull"/><feComposite in="pull" in2="base" operator="over" result="field"/><feDisplacementMap in="SourceGraphic" in2="field" xChannelSelector="R" yChannelSelector="G" scale="0"/></filter></defs>';
  const filter=svg.querySelector('filter')!,image=svg.querySelector('feImage')!,warp=svg.querySelector('feDisplacementMap')!;
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=96;
  const ctx=canvas.getContext('2d')!;
  const maps=['255,128,128','128,255,128'].map(rgb=>{
    const gradient=ctx.createRadialGradient(48,48,0,48,48,48);
    for(const [r,a] of [[0,1],[.27,.88],[.55,.47],[.8,.1],[1,0]])gradient.addColorStop(r,'rgba('+rgb+','+a+')');
    ctx.clearRect(0,0,96,96);
    ctx.fillStyle=gradient;
    ctx.fillRect(0,0,96,96);
    return canvas.toDataURL();
  });
  document.body.append(svg);
  return {svg,filter,image,warp,maps};
}

function localPoint(el:HTMLElement,x:number,y:number){
  const r=el.getBoundingClientRect();
  const w=el.offsetWidth,h=el.offsetHeight;
  let angle=0;
  for(let node:HTMLElement|null=el;node&&node!==document.body;node=node.parentElement){
    const style=getComputedStyle(node);
    if(style.transform!=='none'){
      const m=new DOMMatrixReadOnly(style.transform);
      angle+=Math.atan2(m.b,m.a);
    }
    if(style.rotate.endsWith('deg'))angle+=parseFloat(style.rotate)*Math.PI/180;
  }
  const c=Math.cos(angle),s=Math.sin(angle);
  const dx=x-r.left-r.width/2,dy=y-r.top-r.height/2;
  const scale=Math.max(.1,(r.width+r.height)/((w+h)*(Math.abs(c)+Math.abs(s))));
  return {w,h,x:w/2+(dx*c+dy*s)/scale,y:h/2+(dy*c-dx*s)/scale};
}

function edgeAt(target:Element,x:number,y:number){
  // The cover sits above the inert pages and deliberately passes events through.
  if(target.closest('.diary-stage')&&!target.closest('button')){
    const cover=target.closest('.diary-stage')!.querySelector<HTMLElement>('.diary-front');
    if(cover?.style.visibility==='visible')target=cover;
  }
  for(let el:Element|null=target;el&&el!==document.body;el=el.parentElement){
    if(!(el instanceof HTMLElement)||el.matches(skip))continue;
    const style=getComputedStyle(el);
    const framed=el.matches(frames)||parseFloat(style.borderLeftWidth)>0||parseFloat(style.borderRightWidth)>0||parseFloat(style.borderTopWidth)>0||parseFloat(style.borderBottomWidth)>0||
      (el.matches(controls)&&style.backgroundColor!=='rgba(0, 0, 0, 0)');
    if(!framed||el.offsetWidth<15||el.offsetHeight<12||style.display==='inline'||el.matches('main,section,footer'))continue;
    const p=localPoint(el,x,y);
    const distances=[p.x,p.w-p.x,p.y,p.h-p.y];
    const d=Math.min(...distances);
    const band=Math.min(34,Math.min(p.w,p.h)*.49);
    if(d< -4||d>band)continue;
    const side=distances.indexOf(d);
    return {el,...p,side,force:(1-Math.max(0,d)/band)**.52};
  }
}

export function useElasticEdges(){
  useEffect(()=>{
    if(lightMode)return;
    const media=matchMedia('(prefers-reduced-motion:no-preference) and (any-pointer:fine)');
    if(!matchMedia('(any-pointer:fine)').matches)return;
    const {svg,filter,image,warp,maps}=brush();
    let current:HTMLElement|undefined,previous='',side=-1;
    let frame=0,last=0,value=0,speed=0,goal=0,dirty=false,x=0,y=0;
    let center=0,destination=0;
    let target:Element|null=null;
    function clear(){
      if(current)current.style.filter=previous;
      current=undefined;
      speed=value=goal=0;
      side=-1;
    }
    function draw(time:number){
      frame=0;
      const dt=Math.min(.032,(time-last)/1000);
      last=time;
      if(dirty){
        dirty=false;
        const hit=target&&edgeAt(target,x,y);
        goal=0;
        if(hit){
          const {el,w,h}=hit;
          const changed=el!==current||side!==hit.side;
          if(changed){
            clear();
            current=el;side=hit.side;
            previous=el.style.filter;
            for(const [name,n] of Object.entries({x:-60,y:-60,width:w+120,height:h+120}))filter.setAttribute(name,String(n));
            image.setAttribute('href',maps[side<2?0:1]);
            const base=getComputedStyle(el).filter;
            el.style.filter=(base==='none'?'':base+' ')+'url(#ink-elastic)';
          }
          const vertical=side<2;
          const depth=Math.min(21,Math.min(w,h)*.32);
          const extent=Math.min(160,(vertical?h:w)*1.15);
          const bw=vertical?depth*2:extent,bh=vertical?extent:depth*2;
          destination=(vertical?hit.y:hit.x)-extent/2;
          if(changed)center=destination;
          image.setAttribute(vertical?'x':'y',String((side%2===0?0:vertical?w:h)-depth));
          image.setAttribute('width',String(bw));
          image.setAttribute('height',String(bh));
          goal=(side%2===0?1:-1)*depth*1.22*hit.force;
        }
      }
      if(!current)return;
      // Ease along the edge independently of the bounce perpendicular to it.
      center+=(destination-center)*(1-Math.exp(-dt*32));
      image.setAttribute(side<2?'y':'x',center.toFixed(2));
      // Substep the spring so it responds consistently at 60 and 120 Hz.
      const steps=Math.ceil(dt/.008);
      for(let i=0;i<steps;i++){
        speed+=((goal-value)*540-speed*15)*dt/steps;
        value+=speed*dt/steps;
      }
      if(Math.abs(value-goal)<.04&&Math.abs(speed)<.5&&Math.abs(destination-center)<.08){
        if(!goal){clear();return}
        value=goal;speed=0;
      }else schedule();
      warp.setAttribute('scale',value.toFixed(2));
    }
    function schedule(){if(!frame)frame=requestAnimationFrame(draw)}
    function move(e:PointerEvent){
      if(!media.matches||e.pointerType==='touch'||!(e.target instanceof Element))return;
      target=e.target;x=e.clientX;y=e.clientY;
      dirty=true;schedule();
    }
    function release(){target=null;dirty=true;schedule()}
    function stop(){cancelAnimationFrame(frame);frame=0;target=null;dirty=false;clear()}
    const events=new AbortController();
    const options={passive:true,signal:events.signal};
    document.addEventListener('pointermove',move,options);
    document.addEventListener('pointerleave',release,options);
    window.addEventListener('blur',stop,options);
    window.addEventListener('scroll',stop,{...options,capture:true});
    window.addEventListener('resize',stop,options);
    media.addEventListener('change',stop,options);
    return ()=>{events.abort();stop();svg.remove()};
  },[]);
}

