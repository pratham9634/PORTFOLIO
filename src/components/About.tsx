import { useRef, useState, type PointerEvent, type KeyboardEvent } from 'react';
import { ArrowUpRight, Check, CornerDownLeft, Pause, Play, RotateCcw, Sparkles, X } from 'lucide-react';
import { DEFAULT_ABOUT_DATA as data } from '../data/aboutData';
import './scrapbook.css';

const prints = [
  ['After hours', 'I’m a night owl. Late evenings are my favorite time to code.'],
  ['One more move', 'Away from the keyboard, I like to play chess.'],
  ['Coffee break', 'Coffee is a regular part of my coding routine.'],
  ['Movie night', 'I unwind with a film or a new series.'],
  ['Keep exploring', 'My next stop is AI engineering, from language models to retrieval systems.'],
  ['At my desk', 'I like clean interfaces and solving problems with code.'],
];

function Print({index}:{index:number}) {
  if(index>=4) return <img draggable={false} alt="" src={index===4?data.polaroid.image:data.character.image} loading="lazy"/>;
  return <span className="instant-image" style={{backgroundPosition:(index%2?'100%':'0%')+' '+(index>1?'100%':'0%')}}/>;
}

function PhotoDesk() {
  const surface=useRef<HTMLDivElement>(null);
  const trail=useRef<HTMLDivElement>(null);
  const last=useRef({x:0,y:0,time:0,index:0});
  const drag=useRef<{id:number;x:number;y:number;card:HTMLButtonElement;offsetX:number;offsetY:number}|null>(null);
  const moved=useRef(false);
  const layer=useRef(5);
  const [reversed,setReversed]=useState<number | null>(null);
  const [firstPrint,setFirstPrint]=useState(0);

  // Reuse six prints. Pointer motion never changes React state.
  function scatter(e:PointerEvent<HTMLDivElement>) {
    if(document.documentElement.classList.contains("light-motion") || drag.current || e.buttons || e.pointerType!=='mouse' || !trail.current ||
      !matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)').matches) return;
    const point=last.current;
    if(e.timeStamp-point.time<90 || Math.hypot(e.clientX-point.x,e.clientY-point.y)<83) return;
    const rect=e.currentTarget.getBoundingClientRect();
    const card=trail.current.children[point.index%prints.length] as HTMLElement;
    card.getAnimations().forEach(a=>a.cancel());
    card.style.left=(e.clientX-rect.left)+'px';
    card.style.top=(e.clientY-rect.top)+'px';
    const tilt=point.index%2?13:-11;
    card.animate([
      {transform:'translate(-50%,-40%) scale(.5)',opacity:0},
      {transform:'translate(-50%,-63%) rotate('+tilt+'deg) scale(1)',opacity:1,offset:.18},
      {transform:'translate(-50%,-42%) rotate('+tilt+'deg)',opacity:.93,offset:.54},
      {transform:'translate(-50%,28%) rotate('+tilt*1.8+'deg) scale(.85)',opacity:0},
    ],{duration:880,easing:'ease-out'});
    last.current={x:e.clientX,y:e.clientY,time:e.timeStamp,index:point.index+1};
  }

  function place(card:HTMLButtonElement,x:number,y:number) {
    const board=surface.current!;
    const clamp=(v:number,max:number)=>Math.max(0,Math.min(max,v));
    card.style.left=100*clamp(x,board.clientWidth-card.offsetWidth)/board.clientWidth+'%';
    card.style.top=100*clamp(y,board.clientHeight-card.offsetHeight)/board.clientHeight+'%';
  }
  function grab(e:PointerEvent<HTMLButtonElement>) {
    if(e.button!==0 || !e.isPrimary) return;
    const card=e.currentTarget;
    moved.current=false;
    card.style.zIndex=String(++layer.current);
    drag.current={id:e.pointerId,card,x:e.clientX,y:e.clientY,offsetX:card.offsetLeft,offsetY:card.offsetTop};
    card.setPointerCapture(e.pointerId);
  }
  function move(e:PointerEvent<HTMLButtonElement>) {
    const d=drag.current;
    if(!d || d.id!==e.pointerId) return;
    const dx=e.clientX-d.x,dy=e.clientY-d.y;
    if(Math.hypot(dx,dy)>5) moved.current=true;
    if(moved.current) place(d.card,d.offsetX+dx,d.offsetY+dy);
  }
  function release(e:PointerEvent<HTMLButtonElement>) {
    if(drag.current?.id===e.pointerId) drag.current=null;
  }
  function nudge(e:KeyboardEvent<HTMLButtonElement>) {
    const card=e.currentTarget;
    if(!e.key.startsWith('Arrow')) return;
    e.preventDefault();
    card.style.zIndex=String(++layer.current);
    place(card,card.offsetLeft+(e.key==='ArrowRight'?16:e.key==='ArrowLeft'?-16:0),
      card.offsetTop+(e.key==='ArrowDown'?16:e.key==='ArrowUp'?-16:0));
  }
  function arrange(next:number) {
    drag.current=null;
    layer.current=5;
    setReversed(null);
    setFirstPrint(next);
    surface.current?.querySelectorAll('button').forEach(card=>card.removeAttribute('style'));
  }
  return <div className="photo-page">
    <div className="photo-heading">
      <h3>Off the clock <Sparkles size={21}/></h3>
      <button onClick={()=>arrange(0)} aria-label="Reset photo positions" title="Reset photos"><RotateCcw size={17}/></button>
    </div>
    <div className="photo-space" ref={surface} onPointerMove={scatter}>
      {[0,1,2,3].map(slot=>{
        const i=(slot+firstPrint)%prints.length;
        return <button className="instant" key={slot} aria-label={reversed===i?prints[i][1]+' Flip back':prints[i][0]+' — flip photo'}
          aria-pressed={reversed===i} aria-describedby="print-help"
          onPointerDown={grab} onPointerMove={move} onPointerUp={release} onPointerCancel={release}
          onLostPointerCapture={release} onKeyDown={nudge}
          onClick={e=>{
            if(moved.current && e.detail>0) return;
            e.currentTarget.style.zIndex=String(++layer.current);
            setReversed(reversed===i?null:i);
          }}>
          <span className="instant-card">
            <span className="instant-face"><Print index={i}/><b>{prints[i][0]}</b></span>
            <span className="instant-back" aria-hidden={reversed!==i}>{prints[i][1]}</span>
          </span>
        </button>;
      })}
      <div className="trail-layer" aria-hidden="true" ref={trail}>
        {prints.map(([title],i)=><div className="trail-print" key={title}><Print index={i}/></div>)}
      </div>
    </div>
    <div className="photo-help"><span id="print-help">Drag to arrange · Tap to flip<span className="sr-only">. Arrow keys move the focused photo.</span></span>
      <button onClick={()=>arrange((firstPrint+2)%prints.length)}>More photos ↗</button>
    </div>
  </div>;
}

function Cassette() {
  const audio=useRef<HTMLAudioElement>(null);
  const [playing,setPlaying]=useState(false);
  const [failed,setFailed]=useState(false);
  async function toggle() {
    if(!audio.current) return;
    if(!audio.current.paused) {audio.current.pause();return}
    setFailed(false);
    try {await audio.current.play()} catch {setFailed(true)}
  }
  return <>
    <audio ref={audio} src="/Song.mp3" preload="none" onPlay={()=>setPlaying(true)}
      onPause={()=>setPlaying(false)} onEnded={()=>setPlaying(false)}/>
    <button className="tape-deck" aria-label={playing?'Pause favorite track':'Play favorite track'}
      aria-pressed={playing} onClick={toggle}>
      <span className="mix-label">Late night mix <small>A</small></span>
      <span className="tape-window"><i/>{playing?<Pause size={16}/>:<Play size={16}/>}<i/></span>
      <small>{failed?'Retry':playing?'Pause':'Play'} · 01</small>
    </button>
  </>;
}

export function About() {
  const [story,setStory]=useState(false);
  const [year,setYear]=useState(0);
  const rightPage=useRef<HTMLDivElement>(null);
  function turnPage(next:boolean) {
    setStory(next);
    if(matchMedia('(max-width:980px)').matches) {
      requestAnimationFrame(()=>rightPage.current?.scrollIntoView({
        behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth',block:'start'
      }));
    }
  }
  const milestone=data.journey.milestones[year];
  return <section id="about" className="scrapbook" aria-labelledby="about-title">
    <div className="scrap-spread">
      <div className="scrap-bio">
        <div className="scrap-byline">01 / About me</div>
        <h2 id="about-title">Hey, I’m <em>Pratham.</em></h2>
        <div className="bio-intro">
          <span className="portrait-print"><img draggable="false" src="/images/pratham-engineer.webp" alt="Pratham Petwal"/></span>
          <p>I’m a full-stack developer exploring AI. I like building both sides of a product, from the interface you see to the APIs behind it.</p>
        </div>
        <div className="scrap-extras">
          <div className="belief-note"><h3>My ground rules</h3>
            {data.beliefs.items.map(item=><span key={item.id}><Check size={16}/>{item.label}</span>)}
          </div>
          <Cassette/>
        </div>
        <div className="scrap-links">
          <a href={data.resume.fileUrl} target="_blank" rel="noreferrer">View résumé <ArrowUpRight size={16}/></a>
          <button aria-expanded={story} onClick={()=>turnPage(!story)} aria-controls="paper-story">
            {story?'Back to photos':'Read my story'} <CornerDownLeft size={17}/>
          </button>
        </div>
      </div>
      <div className="scrap-rings" aria-hidden="true">{Array.from({length:11},(_,i)=><i key={i}/>)}</div>
      <div className="scrap-right" ref={rightPage}>
        <div hidden={story}><PhotoDesk/></div>
        {story && <div id="paper-story" className="paper-story">
          <button className="close-story" onClick={()=>turnPage(false)} aria-label="Close story"><X size={22}/></button>
          <h3>How I got here</h3>
          <p>{data.journey.story}</p>
          <div className="story-years">{data.journey.milestones.map((m,i)=>
            <button key={m.year} aria-pressed={i===year} onClick={()=>setYear(i)}>{m.year}</button>)}</div>
          <div aria-live="polite"><strong>{milestone.title}</strong><p>{milestone.description}</p></div>
          <a href="#timeline">Full timeline <ArrowUpRight size={15}/></a>
        </div>}
        <button className="fold-corner" aria-label={story?'Return to photos':'Turn corner to read my story'} onClick={()=>turnPage(!story)}/>
      </div>
    </div>
  </section>;
}

export default About;
