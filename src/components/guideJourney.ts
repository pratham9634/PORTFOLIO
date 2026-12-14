import {guideChapters} from './guideChapters';
﻿import {rigEngineer} from './engineerMotion';
import type {Pose} from './Engineer';

const clamp=(n:number)=>Math.max(0,Math.min(1,n));
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
const curve=(n:number,a:number,b:number)=>{
  const p=clamp((n-a)/(b-a));
  return p*p*(3-2*p);
};
const arc=(t:number)=>4*t*(1-t);

export function guideJourney(rail:HTMLElement,book:HTMLElement,skills:HTMLElement,update:()=>void){
  const nook=rail.querySelector<HTMLElement>('.reading-nook')!;
  const drawing=nook.querySelector<SVGSVGElement>('.engineer')!;
  const mug=nook.querySelector<SVGElement>('.parked-mug')!;
  const guide=document.querySelector<HTMLElement>('.travelling-guide')!;
  const actor=guide.querySelector<SVGSVGElement>('.engineer')!;
  const draw=rigEngineer(actor), sit=rigEngineer(drawing);
  const dust=guide.querySelector<HTMLElement>('.landing-dust')!;

  const bubble=guide.querySelector<HTMLElement>('.guide-aside')!;
  const fan=skills.querySelector<HTMLElement>('.skill-fan')!;
  const chapters=guideChapters(update);
  const ladder=guide.querySelector<SVGElement>('.guide-ladder')!;
  const burst=guide.querySelector<HTMLElement>('.guide-burst')!;
  let startX=0,feet=0,size=1,width=1,height=1,stop=0,mobile=false;
  let hovered:HTMLElement|null=null;
  let lastPose='',lastSeat=-1, lastScroll=0, movedAt=0, salute=0;
  let resting=true, reverse=false;


  function measure(viewport:number,offset:number,read:number){
    width=document.documentElement.clientWidth;
    height=viewport;
    mobile=width<1024;
    size=Math.min(nook.offsetWidth/248,nook.offsetHeight/252);
    // Measure in the unturned page's coordinates, even when the cover is shut.
    startX=rail.getBoundingClientRect().left+nook.offsetWidth/2;
    feet=offset+nook.offsetHeight/2+112*size;
    for(let el:HTMLElement|null=nook;el && el!==book;el=el.offsetParent as HTMLElement|null){
      startX+=el.offsetLeft;
      feet+=el.offsetTop;
    }
    stop=Math.max(0,Math.min(read,feet-height*(mobile?.73:.86)));
    return stop;
  }

  function reset(){
    chapters.reset();

    guide.style.display='none';
    drawing.style.visibility='';
    mug.style.opacity='0';
    lastPose='';
    lastSeat=-1;
  }

  function paint(beat:number,remaining:number,exit:number,skillsTop:number){
    if(beat===0){
      if(lastSeat!==0){
        reset();
        sit({gesture:'Coffee',seat:1,phase:.16,facing:1,look:0});
        lastSeat=0;
      }
      return;
    }
    const rise=curve(beat,.31,.54);
    const jump=clamp((beat-.59)/.37);
    const airborne=arc(jump);
    const release=curve(beat,.22,.31);
    const coffee=beat<.31;
    const ready=arc(clamp((beat-.49)/.11));
    const bounce=arc(clamp((beat-.95)/.05));
    const skillsEnd=skillsTop+skills.offsetHeight;
    const entering=curve(height-skillsTop,0,height*.82);
    const leave=curve(height-skillsEnd,0,height*.42);

    const pose:Pose={
      gesture:coffee?'Coffee':'Idle',seat:1-rise,setDown:release,
      phase:coffee?.16+.84*clamp(beat/.24):0,
      spring:ready*.7+bounce*.88,air:airborne,strap:arc(clamp((beat-.32)/.17)),
      look:beat<.32?-.6:1,facing:1
    };
    if(lastSeat!==beat){
      mug.style.opacity=release===1?'1':'0';
      drawing.style.visibility=jump>0?'hidden':'';
      if(!jump)sit(pose);
      lastSeat=beat;
    }
    if(!jump){guide.style.display='none';return}
    const small=mobile?Math.min(.33,width/1380):Math.min(.6,width/2220);
    const right=width-(mobile?small*120:Math.max(54,(width-1270)/2));
    const left=mobile?right:Math.max(58,(width-1220)/2);
    const baseline=height-22;
    const flight=curve(jump,0,1);
    let scale=mix(size,small,flight);
    const cross=curve(exit,.07,.93);
    const walk=mix(left,right,cross);
    let x=mix(startX,walk,flight);
    let y=mix(feet-stop,baseline,jump)-Math.min(height*.23,165)*airborne;

    const progress=clamp((height-skillsTop)/height);
    let aim=0, tilt=0, opacity=1, confetti=0, climb=0;
    if(jump===1){
      if(scrollY!==lastScroll){
        reverse=scrollY<lastScroll;
        movedAt=performance.now();
        lastScroll=scrollY;
      }
      const pace=1-curve(performance.now()-movedAt,58,240);
      resting=pace===0;
      if(!resting)update();
      pose.pace=pace;
      if(leave>0){
        const next=chapters.paint(width,height,small,right,resting,reverse);
        x=next.x;y=next.y;scale=next.scale;tilt=next.tilt;opacity=next.opacity;confetti=next.confetti;climb=next.ladder;
        Object.assign(pose,next.pose);
      }else{
        chapters.reset();
        const card=fan.querySelector<HTMLElement>('.is-open')??hovered;
        const pressed=card?.querySelector('[aria-pressed=true]');
        const target=card?.getBoundingClientRect();
        const engaged=target && target.bottom>94 && target.top<height;
        const walkDistance=remaining+(walk-left)+exit*120;
        const cycle=(walkDistance/(96*small))%1;
        pose.phase=cycle;
        if(reverse && !mobile && exit>.07)pose.facing=-1;
        pose.gesture=exit<.93 && remaining+exit>0?'Walk':'Idle';
        if(mobile && exit>0)pose.gesture='Idle';
        pose.spring=Math.max(pose.spring??0,arc(clamp((exit-.37)/.19))*.8);
        if(exit>.93||progress>0){
          pose.facing=-1;
          pose.gesture='Point';
          pose.phase=progress;

          if(engaged && progress>.48){
            const badge=pressed?.getBoundingClientRect();
            const center=badge?badge.top+badge.height/2:target.top+Math.min(target.height*.45,190);
            aim=Math.max(96+small*196,Math.min(height-28,center+small*120));
            const elapsed=(performance.now()-salute)/900;
            pose.gesture=pressed && elapsed<1?'Wave':'Point';
            pose.phase=pose.gesture==='Wave'?elapsed:0;
            if(pose.gesture==='Wave')update();
            pose.look=-1;
          }else if(progress>.7){
            pose.gesture='Walk';
            pose.phase=((height-skillsTop)/(96*small))%1;
          }
        }
        y-=entering*(height*.23);
        if(mobile) x+=6*Math.sin(progress*Math.PI);
        if(pose.gesture==='Walk' && resting){
          pose.gesture='Idle';
          pose.phase=0;
          pose.facing=exit>.93||mobile?-1:1;
        }
      }
    }
    if(pose.gesture!=='Walk' && pose.gesture!=='Jog')delete pose.pace;
    const key=JSON.stringify(pose);
    if(lastPose!==key){draw(pose);lastPose=key}
    guide.style.display='block';
    guide.style.opacity=String(opacity);
    ladder.style.opacity=String(climb);
    burst.style.opacity=String(arc(confetti));
    burst.style.transform='scale('+(.35+confetti*1.2)+') rotate('+(confetti*60)+'deg)';
    guide.style.translate='0 '+(aim?aim-y:0)+'px';
    guide.style.transform='translate3d('+(x-124)+'px,'+(y-238)+'px,0) scale('+scale+') rotate('+tilt+'deg)';
    const puff=clamp((beat-.94)/.06);
    dust.style.opacity=String(arc(puff));
    dust.style.transform='scale('+(1+puff*2)+')';
    bubble.style.opacity=String(curve(exit,.91,1)*(1-curve(progress,.08,.29)));

  }

  function target(e:Event){
    const card=(e.target as Element).closest<HTMLElement>('.skill-leaf');
    if(hovered!==card){hovered=card;update()}
  }
  function clear(){hovered=null;update()}
  fan.addEventListener('pointerover',target);
  fan.addEventListener('pointerleave',clear);
  fan.addEventListener('focusin',target);
  fan.addEventListener('focusout',clear);
  const changes=new MutationObserver(entries=>{
    if(entries.some(e=>e.attributeName==='aria-pressed' && (e.target as Element).getAttribute('aria-pressed')==='true')){
      salute=performance.now();
    }
    update();
  });
  changes.observe(fan,{subtree:true,attributes:true,attributeFilter:['aria-pressed','aria-expanded']});
  const resize=new ResizeObserver(update);
  resize.observe(skills);
  return {measure,paint,reset,destroy(){
    reset();
    chapters.destroy();
    fan.removeEventListener('pointerover',target);
    fan.removeEventListener('pointerleave',clear);
    fan.removeEventListener('focusin',target);
    fan.removeEventListener('focusout',clear);
    resize.disconnect();
    changes.disconnect();
  }};
}
