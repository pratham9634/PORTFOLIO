import type {Pose} from './Engineer';
import {rigEngineer} from './engineerMotion';

const clamp=(n:number)=>Math.min(1,Math.max(0,n));
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
const ease=(x:number,start:number,end:number)=>{
  const t=clamp((x-start)/(end-start));
  return t*t*(3-2*t);
};
const arc=(t:number)=>4*t*(1-t);
const find=<T extends Element=HTMLElement>(selector:string)=>document.querySelector<T>(selector)!;
const projectKits:Record<string,string>={'api-guard':'shield','eval-chatbot-ui':'lens','campus-cart':'cart'};

export function guideChapters(update:()=>void){
  const projects=find('#projects'),map=find('.flight-map'),wall=find('#achievements');
  const path=find<SVGPathElement>('.flight-line>path');
  const contact=find('#contact'),lamp=find<SVGSVGElement>('.desk-light'),footer=find('#footer');
  const crowd=find('.crowd-guide'),canvas=find('#footer canvas');
  const inCrowd=rigEngineer(crowd.querySelector('svg')!);
  const wire=find('.story-takeoff'),land=find('.story-land');
  const events=new AbortController();
  const opts={signal:events.signal,passive:true};
  let focus:Element|null=null,peek=0,celebrate=0;
  const selector='.work-sheet,.wall-note,.letter a,.letter button';
  function interact(e:Event){
    const el=(e.target as Element).closest(selector);
    if(el===focus)return;
    focus=el;
    if(el?.matches('.wall-note.prize'))celebrate=performance.now();
    update();
  }
  function clear(){focus=null;update()}
  for(const section of [projects,wall,contact]){
    section.addEventListener('focusin',interact,opts);
    section.addEventListener('focusout',clear,opts);
    section.addEventListener('pointerover',interact,opts);
    section.addEventListener('pointerleave',clear,opts);
  }
  function crowdHover(e:PointerEvent){
    if(e.clientY<canvas.getBoundingClientRect().top || (peek && performance.now()-peek<2400) || footer.getBoundingClientRect().top>10)return;
    peek=performance.now();
    update();
  }
  footer.addEventListener('pointermove',crowdHover,opts);
  footer.addEventListener('pointerdown',crowdHover,opts);
  projects.addEventListener('scroll',update,{...opts,capture:true});
  const changes=new MutationObserver(update);
  changes.observe(contact,{attributes:true,subtree:true,attributeFilter:['aria-label']});
  changes.observe(path,{attributes:true,attributeFilter:['d']});
  changes.observe(projects,{childList:true,subtree:true});
  const sizes=new ResizeObserver(update);
  for(const el of [projects,map,wall,contact,footer])sizes.observe(el);

  function reset(){
    crowd.style.display='none';
    lamp.style.removeProperty('--lit');
  }

  function paint(w:number,h:number,scale:number,edge:number,resting:boolean,reverse:boolean){
    const mobile=w<845, now=performance.now();
    const position=scrollY/(96*scale);
    const pose:Pose={gesture:resting?'Idle':'Walk',phase:resting?0:(reverse?1-position%1:position%1),look:0,facing:-1};
    let x=edge,y=h*.77-22,zoom=scale,tilt=0,opacity=1,confetti=0;
    let behind=false, ladder=0;
    const end=footer.getBoundingClientRect();
    const letter=contact.getBoundingClientRect();

    const step=(el:HTMLElement)=>{
      const r=el.getBoundingClientRect();
      return clamp((h-r.top)/(h+r.height));
    };
    const arrive=step(wire);
    const depart=step(land);

    if(letter.top<h*.92){
      const entry=ease(h-letter.top,.08*h,.91*h);
      const desk=lamp.getBoundingClientRect();
      const dusk=clamp(-letter.top/Math.max(1,letter.height-h));
      const lit=.64+.36*ease(dusk,.13,.28);
      lamp.style.setProperty('--lit',String(lit));
      const small=w<=760;
      const perch=desk.left+desk.width*.09;
      const floor=desk.top+desk.height*.8;
      const departure=ease(h-letter.bottom,0,h*.55);
      const finale=clamp((h-end.top)/h);
      const deskScale=Math.min(small?.47:.75,desk.width/365);
      x=mix(edge,perch,entry);
      y=mix(h*.77-22,floor,entry)-arc(entry)*h*.13;
      zoom=mix(scale,deskScale,entry);
      pose.air=arc(entry);
      pose.facing=small?1:-1;
      if(entry>.6){
        pose.seat=ease(entry,.6,1)*(1-departure);
        pose.gesture='Idle';
        pose.phase=(dusk*5+entry*2)%1;
        pose.swing=.6;
        pose.kit=dusk<.13?'pencil':'';
        if(dusk>=.13 && dusk<.28){pose.facing=1;pose.gesture='Point'}
        if(dusk>.6){pose.kit='';pose.gesture='Wave'}
        if(focus && contact.contains(focus)){
          const href=focus.getAttribute('href')||'';
          pose.gesture='Idle';
          if(href.startsWith('mailto:'))pose.kit='mail';
          else if(href.includes('.pdf'))pose.kit='resume';
          else {pose.kit='';pose.gesture='Point'}
        }
        if(contact.querySelector('[aria-label="Copied"]')){pose.kit='thumb';pose.gesture='Idle'}
      }
      if(departure>0){
        pose.kit='';
        pose.gesture='Idle';
        pose.swing=0;
        x=mix(x,w*.81,departure);
        y=mix(y,h*.74,departure)-arc(departure)*h*.18;
        pose.air=arc(departure);
        zoom=mix(zoom,scale,departure);
      }
      if(finale>0){
        const walk=ease(finale,.08,.67);
        const merge=ease(finale,.78,1);
        const wave=ease(finale,.56,.8);
        const returning=peek?(now-peek)/1850:2;
        const pop=finale>.98 && returning<1?arc(returning):0;
        if(finale>.98 && returning>=0 && returning<1)update();
        x=mix(x,w*.86,walk)-merge*w*.14;
        y=mix(y,h*.81,walk)+merge*(h*.19+103)-pop*192;
        zoom=mix(zoom,Math.min(scale,.39),merge)+pop*.08;
        pose.facing=-1;
        pose.phase=pop?returning:wave;
        pose.gesture=pop || (finale>.56 && finale<.8)?'Wave':resting?'Idle':'Walk';
        if(pose.gesture==='Walk')pose.phase=position%1;
        if(finale>.18)pose.kit='';
        behind=finale>.8;
        if(behind){
          inCrowd(pose);
          crowd.style.transform='translate3d('+(x-end.left-124)+'px,'+(y-end.top-238)+'px,0) scale('+zoom+')';
          opacity=0;
        }
      }
    }else if(depart>.32){
      const route=map.getBoundingClientRect();
      const exit=ease(depart,.32,.67);
      const start=mobile?route.left+24:w*.5;
      x=mix(start,edge,exit);
      y=mix(route.bottom-5,h*.77-22,exit)-arc(exit)*h*.19;
      pose.air=arc(exit);
      pose.facing=exit<.73?1:-1;
      zoom=mix(mobile?.23:.405,scale,exit);
      const awards=wall.getBoundingClientRect();
      const intro=clamp((h-awards.top)/h);
      if(exit>.72){
        pose.gesture='Idle';
        pose.kit='pin';
        pose.phase=depart;
      }
      const climb=clamp((intro-.27)/.43);
      const climbed=ease(climb,0,1);
      ladder=ease(intro,.21,.38)*(1-ease(intro,.73,.96));
      if(climb>0 && climb<1){
        pose.gesture='Walk';
        pose.phase=(climb*3)%1;
        pose.kit='';
      }
      y-=climbed*(1-ease(intro,.73,1))*scale*130;
      if(intro>.7){
        const pin=clamp((intro-.7)/.15);
        pose.balance=arc(pin)*12;
        pose.gesture='Idle';
        const active=focus && wall.contains(focus)?focus:null;
        const pulse=celebrate?(now-celebrate)/950:2;
        const burst=clamp((intro-.81)/.19);
        confetti=pulse<1?pulse:burst;
        if(pulse<1)update();
        // Once the trophy lands, keep the pose stable as notes scroll past.
        pose.phase=confetti;
        pose.air=.36*arc(confetti);
        y-=28*arc(confetti);
        pose.kit=active?.matches('.credential')?'lens':active?.matches('.collectible')?'':'trophy';
        if(!pose.kit)pose.gesture='Point';
        if(pin<.85)pose.kit='pin';
        if(mobile){x+=10;zoom*=.88}
      }
    }else if(arrive>.29){
      // Sample the actual itinerary so filtering and expanded notes move the rider too.
      const route=map.getBoundingClientRect();
      const ride=clamp((h*.52-route.top)/route.height);
      const length=Number(path.dataset.length)||0;
      const p=path.getPointAtLength(ride*length);
      const ahead=path.getPointAtLength(Math.min(length,ride*length+4));
      const board=ease(arrive,.29,.8);
      const planeX=route.left+p.x;
      const planeY=route.top+p.y-6;
      const rideScale=mobile?.23:.405;
      const takeoff=wire.getBoundingClientRect();
      const approach=ease(arrive,.29,.49);
      const leap=ease(arrive,.49,.8);
      const edgeOfPaper=w*.5+Math.min(w*.28,140);
      x=mix(mix(edge,edgeOfPaper,approach),planeX,leap);
      y=mix(mix(y,takeoff.top+takeoff.height*.7,approach),planeY,leap)-arc(leap)*h*.24;
      zoom=mix(scale,rideScale,board);
      pose.air=arc(leap);
      pose.gesture=board<.42?'Jog':'Idle';
      pose.facing=mobile?1:reverse?-1:1;
      pose.balance=board*(ahead.x-p.x)*2;
      if(board===1)pose.phase=ride*2;
      pose.spring=board*.36;
      tilt=pose.balance*.8;
      if(board===1){
        const current=Array.from(map.querySelectorAll('article')).find(el=>{
          const r=el.getBoundingClientRect();
          return r.top<planeY+70 && r.bottom>planeY-30;
        });
        if(current?.id==='timeline-college')pose.kit='cap';
        if(current?.id==='timeline-internship')pose.kit='laptop';
        if(current?.id==='timeline-schooling-12th')pose.gesture='Wave';
      }
    }else{
      const project=projects.getBoundingClientRect();
      const approach=ease(h-project.top,0,h*.9);
      const workWire=find('.work-wire');
      const wireLine=workWire.getBoundingClientRect();
      const release=ease(arrive,.01,.29);
      const sit=approach*(1-release);
      const wireX=Math.min(wireLine.right-20,w*(mobile?.87:.93));
      const seatY=wireLine.top+59+scale*35;
      // Step away from the wire before it passes beneath the fixed navigation.
      const hop=ease(210-seatY,0,155);
      y=mix(y,mix(seatY,h*.77-22,hop),sit)-arc(hop)*h*.1;
      x=mix(edge,wireX,sit*(1-hop));
      pose.air=arc(hop);
      pose.seat=sit*(1-hop);
      pose.swing=sit;
      pose.phase=(scrollY/280)%1;
      if(sit>.4)pose.gesture='Idle';
      if(approach>.63 && release<.55 && hop<.6){
        const selected=focus?.closest<HTMLElement>('.work-sheet');
        const first=projects.querySelector<HTMLElement>('.work-sheet');
        const trackNow=first?.parentElement??workWire;
        const index=first?Math.round(trackNow.scrollLeft/(first.offsetWidth+24)):0;
        const sheet=selected??trackNow.children[index] as HTMLElement;
        pose.kit=projectKits[sheet?.dataset.project??'']??'pencil';
      }
    }
    crowd.style.display=behind?'block':'none';
    return {x,y,scale:zoom,pose,tilt,opacity,confetti,ladder};
  }

  return {paint,reset,destroy(){
    events.abort();changes.disconnect();sizes.disconnect();reset();
  }};
}
