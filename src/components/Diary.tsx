import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { ArrowDown } from 'lucide-react';
import type Lenis from 'lenis';
import { lightMode } from '../hooks/useSmoothScroll';
import { fanFromDiary } from './pageTransfer';
import { TravellingGuide } from './DiaryGuide';
import { guideJourney } from './guideJourney';
import './diary.css';

function Cover(){
  return <div className="diary-front" aria-hidden="true">
    <span className="cloth-strap"/>
    <span className="cloth-ribbon"/>
    <div className="cloth-sheen"><div className="foil-light"/></div>
  </div>
}

const clamp=(n:number)=>Math.min(1,Math.max(0,n));
function ease(n:number){
  const t=clamp(n);
  return t*t*(3-2*t);
}

export function Diary({children}:{children:ReactNode}){
  const track=useRef<HTMLDivElement>(null);
  const skip=useRef<HTMLButtonElement>(null);
  const end=useRef(0);
  useLayoutEffect(()=>{
    if(lightMode)return;
    const rail=track.current!;
    const stage=rail.querySelector<HTMLElement>('.diary-stage')!;
    const book=rail.querySelector<HTMLElement>('.diary-book')!;
    const pages=rail.querySelector<HTMLElement>('.practice-cover')!;
    const left=rail.querySelector<HTMLElement>('.practice-left')!;
    const face=rail.querySelector<HTMLElement>('.diary-front')!;
    const shine=rail.querySelector<HTMLElement>('.foil-light')!;
    const shade=rail.querySelector<HTMLElement>('.diary-shadow')!;
    const button=skip.current!;
    const quiet=matchMedia('(prefers-reduced-motion:reduce), (max-height:480px)');
    const single=matchMedia('(max-width:1023px)');
    const skills=document.getElementById('skills')!;
    const fan=fanFromDiary(skills);
    const guide=guideJourney(rail,book,skills,update);
    let stop=0, pause=0;
    let read=0, duration=1, windowHeight=1;
    let frame=0, distance=1, scale=1, height=1, closed=1, offset=0, drop=0, last=-1;
    function render(){
      frame=0;
      if(quiet.matches)return;
      const top=rail.getBoundingClientRect().top;
      const scroll=Math.max(0,offset-top);
      end.current=scrollY+top-offset+distance;
      const beat=clamp((scroll-distance-stop)/pause);
      const at=beat>0 && beat<1?distance+stop:Math.min(scroll-beat*pause,distance+read+duration);
      const skillTop=beat===1?skills.getBoundingClientRect().top:innerHeight;
      const exit=clamp((at-distance-read)/duration);
      guide.paint(beat,Math.max(0,at-distance-stop),exit,skillTop);
      fan.paint(exit,skillTop);
      if(last===at)return;
      const previous=last;
      last=at;
      // While reading, only the paper's vertical translation changes.
      if(at>distance && at<distance+read && previous>=distance && previous<distance+read){
        book.style.transform='translate3d(0,'+(distance-at)+'px,0)';
        return;
      }
      const mobile=single.matches;
      const p=clamp(at/distance);
      const reading=Math.max(0,Math.min(read,at-distance));
      const closing=ease((exit-.125)/.59);
      const hinge=ease((p-.035)/.79)*(1-closing);
      const angle=hinge*(mobile?108:180);
      const settle=mobile?ease((p-.5)/.5):ease((p-.71)/.29);
      const retreat=ease(exit/.79);
      const zoom=scale+(1-scale)*settle-(1-scale*.62)*retreat;
      const x=mobile?0:-25*(1-ease((p-.08)/.71)*(1-closing));
      const depth=mobile?2000:2950;
      const view='perspective('+depth+'px) rotateY(';
      // On a tall single page, close over the last visible leaf, keeping the reading position.
      const tail=mobile?height-closed:0;
      const y=drop*(1-settle)-reading*(1-retreat)+retreat*(windowHeight*.44-closed*scale*.31)
        -(exit>0?tail*(zoom-1+retreat):0);
      book.style.transform='translate3d(0,'+y+'px,0) scale('+zoom+') translateX('+x+'%)';
      if(mobile){
        face.style.top=shade.style.top=exit>0?tail+'px':'0';
      }else face.style.top=shade.style.top='';
      book.style.opacity=String(1-ease((exit-.74)/.26));
      face.style.transform=view+(-angle)+'deg)';
      face.style.visibility=angle>=90?'hidden':'visible';
      shine.style.transform='translateX('+(hinge*360-120)+'%)';
      shade.style.opacity=String(.47*(1-hinge));
      shade.style.transform='scaleX('+(1-hinge)+')';
      if(mobile){
        left.style.transform='';
        const hidden=(height-closed)*(1-ease((p-.46)/.54));
        pages.style.clipPath=exit>0?'inset('+(tail*ease(exit/.46))+'px 0 0 round 22px)':hidden>0?'inset(0 0 '+hidden+'px 0 round 22px)':'';
      }else{
        pages.style.clipPath='';
        left.style.transform=view+(180-angle)+'deg)';
      }
      rail.classList.toggle('past-spine',angle>=90);
      const folded=p<.83 || exit>.13;
      if(pages.inert!==folded)pages.inert=folded;
      button.style.opacity=String(1-ease(p/.22));
      if(button.hidden!==(p>=.22))button.hidden=p>=.22;
    }
    function update(){if(!frame)frame=requestAnimationFrame(render)}
    function measure(){
      rail.classList.toggle('diary-motion',!quiet.matches);
      if(quiet.matches){
        fan.reset();
        guide.reset();
        rail.style.height='';
        last=-1;
        for(const el of [book,face,shine,shade,left,pages,button])el.removeAttribute('style');
        pages.inert=false;
        return;
      }
      offset=parseFloat(getComputedStyle(stage).top);
      const viewport=rail.querySelector<HTMLElement>('.diary-measure')!.offsetHeight;
      windowHeight=viewport-offset;
      distance=viewport*(single.matches?2.05:2.2);
      height=pages.offsetHeight;
      read=Math.max(0,height-windowHeight+42);
      duration=viewport*1.64;
      fan.measure(viewport);
      stop=guide.measure(viewport,offset,read);
      pause=viewport*1.15;
      rail.style.height=(distance+read+duration+windowHeight+pause)+'px';
      const available=windowHeight-86;
      closed=single.matches?Math.min(height,book.offsetWidth*1.49):height;
      scale=Math.min(single.matches ? .91 : 1,available/closed);
      face.style.height=closed+'px';
      shade.style.height=closed+'px';
      drop=single.matches?Math.max(0,(available-closed*scale)/2):0;

      stage.dataset.scale=String(scale);
      stage.dataset.drop=String(drop);
      button.style.top=closed*scale+drop+21+'px';
      last=-1;
      render();
    }
    const resize=new ResizeObserver(measure);
    resize.observe(skills.querySelector('.skill-fan')!);
    resize.observe(pages);
    resize.observe(rail);
    resize.observe(rail.querySelector('.diary-measure')!);
    const active=new Set<Element>();
    const near=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(entry.isIntersecting)active.add(entry.target);
        else active.delete(entry.target);
      }
      if(active.size)window.addEventListener('scroll',update,{passive:true});
      else window.removeEventListener('scroll',update);
      update();
    },{rootMargin:'150px'});
    near.observe(rail);
    for(const item of document.querySelectorAll('main > section:not(#hero):not(#about),main > .story,main > footer'))near.observe(item);
    quiet.addEventListener('change',measure);
    single.addEventListener('change',measure);
    measure();
    return ()=>{
      cancelAnimationFrame(frame);
      near.disconnect();
      guide.destroy();
      fan.reset();
      resize.disconnect();
      window.removeEventListener('scroll',update);
      quiet.removeEventListener('change',measure);
      single.removeEventListener('change',measure);
    };
  },[]);
  function open(){
    const lenis=(window as Window & {portfolioScroll?:Lenis}).portfolioScroll;
    if(lenis)lenis.scrollTo(Math.ceil(end.current),{duration:1.7,easing:ease});
    else window.scrollTo({top:Math.ceil(end.current),behavior:'smooth'});
  }
  return <div className="diary-track" ref={track}>
    <TravellingGuide/>
    <div className="diary-measure" aria-hidden="true"/>
    <div className="diary-stage">
      <button className="diary-open" ref={skip} onClick={open} aria-label="Open diary">Scroll to open <ArrowDown size={15}/></button>
      <div className="diary-book">
        {children}
        <div className="diary-shadow" aria-hidden="true"/>
        <Cover/>
      </div>

    </div>
  </div>
}
