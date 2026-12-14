import { createRoot } from 'react-dom/client';
import { useEffect, useRef, useState } from 'react';
import { Pause,Play,FlipHorizontal2 } from 'lucide-react';
import { Engineer, type Gesture,type Pose } from './components/Engineer';
import './index.css';
import './engineerPreview.css';

const durations={Idle:3.7,Walk:1.08,Jog:.74,Wave:2.1,Point:2.6,Coffee:3.9};
const gestures=Object.keys(durations) as Gesture[];
const quiet=matchMedia('(prefers-reduced-motion: reduce)');
function Preview(){
  const [gesture,choose]=useState<Gesture>('Wave');
  const [playing,setPlaying]=useState(!quiet.matches);
  const pose=useRef<Pose>({gesture,phase:0,facing:1,look:0});
  const stage=useRef<HTMLDivElement>(null);
  const range=useRef<HTMLInputElement>(null);
  const actor=useRef<HTMLDivElement>(null);
  const distance=useRef(0);
  const redraw=useRef(()=>{});
  useEffect(()=>{
    const node=actor.current!,svg=node.querySelector('svg')!;
    let frame=0,time=0,extent=0,scale=1;
    function paint(){
      svg.dispatchEvent(new Event('pose'));
      node.style.transform='translateX('+distance.current+'px)';
      range.current!.value=String(pose.current.phase*1000);
    }
    redraw.current=paint;
    function tick(now:number){
      const p=pose.current,dt=time?Math.min(50,now-time)/1000:0;
      time=now;
      const step=dt/durations[p.gesture];
      p.phase=(p.phase+step)%1;
      if(p.gesture==='Walk'||p.gesture==='Jog'){
        const travel=p.gesture==='Jog'?60/.37:96;
        distance.current+=p.facing*travel*step*scale;
        if(Math.abs(distance.current)>=extent){
          distance.current=Math.sign(distance.current)*extent;
          p.facing*=-1;
        }
      }
      paint();
      frame=requestAnimationFrame(tick);
    }
    const resize=new ResizeObserver(()=>{
      scale=node.offsetWidth/248;
      extent=Math.max(1,stage.current!.clientWidth/2-86*scale);
      distance.current=Math.max(-extent,Math.min(extent,distance.current));
      paint();
    });
    resize.observe(stage.current!);
    resize.observe(node);
    const board=stage.current!;
    function wheel(e:WheelEvent){
      if(e.ctrlKey||e.metaKey||e.deltaY===0||document.documentElement.scrollHeight>innerHeight)return;
      const p=pose.current;
      const amount=e.deltaY*(e.deltaMode===1?16:1)/780;
      setPlaying(false);
      p.phase=((p.phase+amount)%1+1)%1;
      if(p.gesture==='Walk'||p.gesture==='Jog'){
        distance.current=Math.max(-extent,Math.min(extent,distance.current+p.facing*amount*scale*(p.gesture==='Walk'?96:60/.37)));
      }
      paint();
    }
    board.addEventListener('wheel',wheel,{passive:true});
    const stop=()=>{if(quiet.matches)setPlaying(false)};
    quiet.addEventListener('change',stop);
    if(playing)frame=requestAnimationFrame(tick);
    paint();
    return ()=>{board.removeEventListener('wheel',wheel);cancelAnimationFrame(frame);resize.disconnect();quiet.removeEventListener('change',stop)};
  },[playing]);
  function change(next:Gesture){
    const p=pose.current;
    if(!quiet.matches)setPlaying(true);
    p.gesture=next;p.phase=next==='Coffee'?.4:0;p.look=0;
    distance.current=0;
    choose(next);redraw.current();
  }
  function scrub(value:number){
    setPlaying(false);
    pose.current.phase=Math.min(.999,Math.max(0,value));
    redraw.current();
  }
  return <main className="study">
    <header><img src="/monogram.svg" alt="PP"/>Pratham Petwal <small>CHARACTER STUDY &nbsp; / &nbsp; 01</small></header>
    <h1>The Little <em>Engineer</em></h1>
    <div className="artboard" ref={stage} onPointerMove={e=>{
      if(!playing||e.pointerType!=='mouse')return;
      const r=actor.current!.getBoundingClientRect();
      pose.current.look=pose.current.facing*Math.max(-1,Math.min(1,(e.clientX-r.left-r.width/2)/210));
    }} onPointerLeave={()=>pose.current.look=0}>
      <div className="baseline"/>
      <div className="actor" ref={actor}><Engineer pose={pose}/></div>
      <small>{String(gestures.indexOf(gesture)+1).padStart(2,'0')} / {gesture}</small>
      <button className="flip" onClick={()=>{pose.current.facing*=-1;redraw.current()}}><FlipHorizontal2 size={17}/> Turn</button>
    </div>
    <div className="gestures" role="group" aria-label="Choose a movement">
      {gestures.map(g=><button key={g} aria-pressed={gesture===g} onClick={()=>change(g)}>{g}</button>)}
    </div>
    <div className="playback">
      <button aria-label={playing?'Pause':'Play'} onClick={()=>setPlaying(!playing)}>{playing?<Pause size={18}/>:<Play size={18}/>}</button>
      <input ref={range} type="range" min="0" max="1000" defaultValue="0" aria-label="Movement progress"
        onInput={e=>scrub(e.currentTarget.valueAsNumber/1000)} />
      <small>{durations[gesture].toFixed(2)} s</small>
    </div>
    <p>Drag the timeline to inspect a pose. Press play to resume.</p>
  </main>
}
createRoot(document.getElementById('root')!).render(<Preview/>);
