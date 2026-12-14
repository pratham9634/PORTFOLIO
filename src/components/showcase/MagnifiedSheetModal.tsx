import {GuideBadge} from '../Engineer';
import { ProjectLab, hasLab } from './ProjectLab';
import { lightMode } from '../../hooks/useSmoothScroll';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Link2, Check, BookOpen, ScanLine, X, Play, Pause } from 'lucide-react';
import type { ProjectVolume } from '../../data/projectsData';
import { flows } from '../../data/projectFlows';
import { ProjectArt } from './ProjectArt';
import { pageTurn } from './pageTurn';

const chapters=['Overview','Architecture','Decisions','Toolkit'];
const number=(i:number)=>String(i+1).padStart(2,'0');
const still='(max-width: 780px), (prefers-reduced-motion: reduce), (pointer: coarse)';
type Props={project:ProjectVolume;onClose:()=>void};

function Links({project:p}:{project:ProjectVolume}) {
  return <div className="journal-links">
    {p.liveUrl && <a href={p.liveUrl} target="_blank" rel="noreferrer">Live demo <ArrowUpRight size={16}/></a>}
    {p.githubUrl && <a href={p.githubUrl} target="_blank" rel="noreferrer">Source code <ArrowUpRight size={16}/></a>}
    {p.category==='upcoming' && <span>In development</span>}
  </div>;
}

function Spread({project:p,index,active,inspect}:{project:ProjectVolume;index:number;active:boolean;inspect:(at:number)=>void}) {
  const flow=flows[p.id];
  const pending=p.category==='upcoming';
  return <div className="journal-spread" data-active={active} aria-hidden={!active}>
    <div className="journal-page verso">
      <div className="journal-label">{pending?'In development':p.categoryLabel} <span>№ {p.roman}</span></div>
      {index===0 && <><ProjectArt project={p} preview/><em>{p.note}</em></>}
      {index===1 && <><em>{flow.action}</em><div className="flow-list">
        {flow.stages.map(([title],i)=><button key={title} onClick={()=>inspect(i)}><small>{number(i)}</small> {title}</button>)}
      </div></>}
      {index===2 && <><em>{pending?'Planned features':'What it does'}</em>
        <ul>{p.features.map(f=><li key={f}>{f}</li>)}</ul></>}
      {index===3 && <><em>Inside the build</em>
        <dl>{p.stats.map(s=><div key={s.label}><dt>{s.label}</dt><dd>{s.value}</dd></div>)}</dl>
      </>}
    </div>
    <div className="journal-page recto">
      <div className="journal-label">Chapter {number(index)} <span>{chapters[index]}</span></div>
      {index===0 && <><h3>{p.title}</h3><p>{p.deck}</p><Links project={p}/></>}
      {index===1 && <><h3>{pending?'System plan':'How it works'}</h3><p>{p.architecture}</p>
        <button className="inspect-flow" onClick={()=>inspect(0)}><ScanLine size={18}/> Explore in X-ray</button></>}
      {index===2 && <><h3>Design trade-off</h3><p>{flow.tradeoff}</p>
        <div className="journal-note"><em>Worth checking</em>{flow.check}</div></>}
      {index===3 && <><h3>{pending?'Proposed stack':'Tools & stack'}</h3>
        <div className="journal-tools">{p.techStack.map(t=><span key={t}>{t}</span>)}</div>
        <Links project={p}/></>}
    </div>
  </div>;
}

function Blueprint({project,step,select,playing,toggle}:{
  project:ProjectVolume;step:number;select:(n:number)=>void;playing:boolean;toggle:()=>void;
}) {
  const flow=flows[project.id];
  return <div className="journal-spread blueprint-spread" data-active="true">
    <div className="journal-page verso">
      <div className="journal-label">{project.category==='upcoming'?'Proposed flow':'Engineering X-ray'} <span>Fig. 01</span></div>
      <em>{flow.action}</em>
      <div className="flow-list" data-playing={playing}>{flow.stages.map(([name],i)=>
        <button key={name} aria-pressed={i===step} onClick={()=>select(i)} data-passed={i<step}>
          <small>{number(i)}</small>{name}
        </button>)}</div>
    </div>
    <div className="journal-page recto" aria-live="polite">
      <div className="journal-label">Step {number(step)} / 04 <span>{project.category==='upcoming'?'Planned':'System flow'}</span></div>
      <h3>{flow.stages[step][0]}</h3><p>{flow.stages[step][1]}</p>
      <div className="journal-note"><em>{step===3?'Trade-off':'Next step'}</em>
        {step===3?flow.tradeoff:flow.stages[step+1][0]}</div>
      <button className="play-flow" onClick={toggle}>
        {playing?<Pause size={16}/>:<Play size={16}/>}
        {playing?'Pause trace':step===3?'Replay trace':step===0?'Play trace':'Continue trace'}
      </button>
    </div>
  </div>;
}

export function MagnifiedSheetModal({project,onClose}:Props) {
  const dialog=useRef<HTMLDialogElement>(null);
  const book=useRef<HTMLDivElement>(null);
  const [copied,setCopied]=useState(false);
  async function copyProject(){
    const url=new URL(location.href);
    url.searchParams.set('view','recruiter');
    url.searchParams.set('project',project.id);
    url.hash='';
    try{await navigator.clipboard.writeText(url.href);setCopied(true)}
    catch{window.prompt('Copy project link',url.href)}
  }
  const [chapter,setChapter]=useState(0);
  const [step,setStep]=useState(0);
  const [xray,setXray]=useState(false);
  const [lab,setLab]=useState(false);
  const [playing,setPlaying]=useState(false);
  useEffect(()=>{
    if(!playing) return;
    if(step===3) {setPlaying(false);return}
    const timer=window.setTimeout(()=>setStep(step+1),4200);
    return ()=>clearTimeout(timer);
  },[playing,step]);
  function selectStep(at:number) {
    setPlaying(false);
    setStep(at);
  }
  const current=xray?step:chapter;
  const leaf=useRef<ReturnType<typeof pageTurn>|null>(null);
  const frame=useRef(0);
  const drag=useRef<{x:number;y:number;id:number;progress:number;direction:number}|null>(null);
  const wheel=useRef({time:0,delta:0,locked:false});

  function cancelTurn() {
    cancelAnimationFrame(frame.current);
    frame.current=0;
    leaf.current?.remove();
    leaf.current=null;
    drag.current=null;
  }
  useLayoutEffect(()=>{
    const el=dialog.current!;
    const lenis=(window as unknown as {portfolioScroll?:{stop():void;start():void}}).portfolioScroll;
    const previous=document.body.style.overflow;
    el.showModal();
    lenis?.stop();
    document.body.style.overflow='hidden';
    window.addEventListener('resize',cancelTurn);
    return ()=>{
      window.removeEventListener('resize',cancelTurn);
      cancelTurn();
      el.close();
      document.body.style.overflow=previous;
      lenis?.start();
    };
  },[]);
  useEffect(()=>{
    const spread=book.current?.querySelector<HTMLElement>('[data-active=true]');
    if(!spread) return;
    spread.scrollTop=0;
    spread.querySelectorAll('.journal-page').forEach(page=>page.scrollTop=0);
  },[chapter,xray]);

  function inspect(at:number) {
    cancelTurn();
    setStep(at);
    setXray(true);
  }
  function turn(target:number,progress=0,undo=false) {
    if(frame.current || target<0 || target>3 || current===target) return;
    if(lightMode || xray || matchMedia(still).matches) {
      cancelTurn();
      if(!undo) (xray?selectStep:setChapter)(target);
      return;
    }
    const sheet=leaf.current ??=pageTurn(book.current!,current,target);
    const start=performance.now();
    const finish=undo?0:1;
    const duration=240+440*Math.abs(finish-progress);
    const animate=(time:number)=>{
      const fraction=Math.max(0,Math.min(1,(time-start)/duration));
      const eased=progress===0? .5-.5*Math.cos(Math.PI*fraction):1-(1-fraction)**3;
      sheet.render(progress+(finish-progress)*eased);
      if(fraction<1) frame.current=requestAnimationFrame(animate);
      else {
        cancelTurn();
        if(!undo) setChapter(target);
      }
    };
    frame.current=requestAnimationFrame(animate);
  }
  function scroll(event:React.WheelEvent) {
    if(event.ctrlKey || Math.abs(event.deltaY)<Math.abs(event.deltaX)) return;
    const now=performance.now();
    const state=wheel.current;
    if(now-state.time>210) {state.delta=0;state.locked=false}
    state.time=now;
    if(state.locked || frame.current || drag.current) return;
    const direction=Math.sign(event.deltaY);
    let el=event.target as HTMLElement|null;
    while(el && el!==book.current) {
      if(el.scrollHeight>el.clientHeight+2 &&
        (direction>0?el.scrollTop+el.clientHeight<el.scrollHeight-2:el.scrollTop>2)) {
        state.locked=true;
        return;
      }
      el=el.parentElement;
    }
    state.delta+=event.deltaY*(event.deltaMode===1?16:1);
    if(Math.abs(state.delta)>=55) {
      state.locked=true;
      turn(current+direction);
    }
  }
  function start(event:React.PointerEvent<HTMLDivElement>) {
    if(frame.current || event.button!==0 || !event.isPrimary || (event.target as Element).closest('a,button')) return;
    drag.current={id:event.pointerId,x:event.clientX,y:event.clientY,progress:0,direction:0};
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function move(event:React.PointerEvent<HTMLDivElement>) {
    const state=drag.current;
    if(!state || event.pointerId!==state.id) return;
    const dx=state.x-event.clientX;
    if(!state.direction) {
      if(Math.abs(dx)<10 || Math.abs(dx)<Math.abs(state.y-event.clientY)) return;
      if(current+Math.sign(dx)<0 || current+Math.sign(dx)>3) return;
      state.direction=Math.sign(dx);
      if(!lightMode && !xray && !matchMedia(still).matches)
        leaf.current=pageTurn(book.current!,current,current+state.direction);
    }
    state.progress=Math.max(0,Math.min(.99,dx*state.direction/(book.current!.clientWidth*.72)));
    leaf.current?.render(state.progress);
  }
  function end(event:React.PointerEvent<HTMLDivElement>) {
    const state=drag.current;
    if(!state || event.pointerId!==state.id) return;
    drag.current=null;
    if(state.direction) turn(current+state.direction,state.progress,event.type!=='pointerup' || state.progress<.18);
  }

  return <dialog className="journal-dialog" ref={dialog} role="dialog" aria-label={project.title+' project journal'}
    onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===e.currentTarget) onClose()}}
    onKeyDown={e=>{
      if(lab || e.altKey || e.metaKey || e.ctrlKey || drag.current) return;
      if(e.key==='ArrowLeft' || e.key==='ArrowRight') {
        e.preventDefault();
        turn(current+(e.key==='ArrowRight'?1:-1));
      }
    }}>
    <div className="reader" data-xray={xray} data-lenis-prevent="">
      <div className="reader-bar">
        <strong>{xray&&!lab&&<GuideBadge kit="goggles"/>}{project.title}</strong>
        <button className="copy-journal" aria-label={copied?'Link copied':'Copy project link'} onClick={copyProject}>{copied?<Check size={17}/>:<Link2 size={17}/>}</button>
        <div className="reader-mode">
          <button aria-pressed={!lab&&!xray} onClick={()=>{setLab(false);setPlaying(false);setXray(false)}}><BookOpen size={16}/> Product</button>
          <button aria-pressed={!lab&&xray} onClick={()=>{setLab(false);if(!xray) inspect(0)}}><ScanLine size={17}/> Engineering X-ray</button>
          {hasLab(project.id)&&<button aria-pressed={lab} onClick={()=>{cancelTurn();setPlaying(false);setLab(true)}}>Try it</button>}
        </div>
        <button aria-label="Close journal" onClick={onClose}><X size={22}/></button>
      </div>
      {lab?<ProjectLab id={project.id}/>:<>
      <div className="journal-book" ref={book} onWheel={scroll} onPointerDown={start}
        onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}>
        {xray?<Blueprint project={project} step={step} select={selectStep} playing={playing}
          toggle={()=>{if(step===3) setStep(0);setPlaying(!playing)}}/>:
          chapters.map((label,i)=><Spread key={label} project={project} index={i} active={chapter===i} inspect={inspect}/>)}
      </div>
      <div className="reader-footer">
        <button aria-label="Previous page" disabled={!current} onClick={()=>turn(current-1)}><ArrowLeft size={19}/></button>
        <div className="page-index">{chapters.map((label,i)=>
          <button key={label} aria-current={i===current?'page':undefined} onClick={()=>turn(i)}
            aria-label={xray?flows[project.id].stages[i][0]:label}>
            {number(i)}{!xray && <span>{label}</span>}
          </button>)}</div>
        <button aria-label="Next page" disabled={current===3} onClick={()=>turn(current+1)}><ArrowRight size={19}/></button>
      </div>
      <p className="reader-hint" aria-live="polite">{xray?'Select a step to trace the flow':'Drag to turn · Scroll or use ← →'} &nbsp; / &nbsp; {number(current)} of 04</p>
      </>}
    </div>
  </dialog>;
}

