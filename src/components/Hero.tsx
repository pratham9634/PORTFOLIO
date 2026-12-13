import { useCallback, useEffect, useRef, useState } from 'react';
import type Lenis from 'lenis';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpLeft, ArrowUpRight, BookOpen, Check, CodeXml, Fingerprint, ShieldCheck } from 'lucide-react';
import { CATEGORY_PROJECTS } from '../data/projectsData';
import { MagnifiedSheetModal } from './showcase/MagnifiedSheetModal';
import './studio.css';

import { lightMode } from '../hooks/useSmoothScroll';

const portrait='/images/pratham-engineer.webp';
const cases=[
  {project:CATEGORY_PROJECTS.fullstack[0],title:'API Guard',tag:'API infrastructure',
    description:'One gateway for tenant access, API keys and usage analytics.'},
  {project:CATEGORY_PROJECTS.ai[0],title:'EVAL',tag:'AI evaluation',
    description:'A workspace for checking chatbot answers against citations and evaluation criteria.'},
  {project:CATEGORY_PROJECTS.fullstack[1],title:'Campus Cart',tag:'Marketplace',
    description:'A campus marketplace where students list secondhand items and bid in real time.'},
];

function Pass() {
  return <div className="pass-drop">
    <div className="pass-cord">
      <div className="pass-strap"/><div className="pass-clip"/>
      <a className="pass-sleeve" href="/PRATHAM_RESUME_J.pdf" target="_blank" rel="noreferrer" aria-label="View Pratham Petwal’s résumé">
        <div className="pass-print">
          <div className="pass-top"><CodeXml size={21}/> <span>ENGINEER<br/>ACCESS</span><small>2026</small></div>
          <div className="pass-photo"><img src={portrait} alt=""/></div>
          <b>Pratham Petwal</b><span>Full-stack & AI</span>
          <div className="pass-code"/>
          <div className="pass-bottom">View résumé <ArrowUpRight size={14}/></div>
        </div>
      </a>
    </div>
  </div>;
}

// Local, animated illustrations of each product. Only the selected one mounts.
function Screen({index}:{index:number}) {
  if(index===2) return <img className="campus-preview" src={cases[2].project.image} alt="Campus Cart marketplace"/>;
  return index===0 ? <div className="api-preview">
    <div className="demo-bar"><ShieldCheck/> API Guard <span>Request trace</span></div>
    <div className="request-line"><strong>GET</strong> /api/v1/resources <span>200 OK</span></div>
    <div className="demo-flow">{['Client','Gateway','RabbitMQ','Analytics'].map((label,i)=>
      <span key={label}><b>0{i+1}</b>{label}</span>)}</div>
    <div className="demo-chart">{Array.from({length:43},(_,i)=>
      <i key={i} style={{height:(20+Math.abs(Math.cos(i*.23)*46+Math.sin(i*2)*27))+'%',animationDelay:i*-.1+'s'}}/>)}</div>
  </div>:<div className="eval-preview">
    <div className="demo-bar"><Fingerprint/> EVAL <span>Response review</span></div>
    <div className="eval-body">
      <div><small>01 / Benchmark</small><strong>Is this answer supported?</strong>
        <div className="eval-source">Response <i/><i/><i/></div>
      </div>
      <div><small>02 / Checks</small>{['Relevance','Citation match','Completeness'].map((item,i)=>
        <span key={item} style={{animationDelay:i*.45+'s'}}><Check/>{item}</span>)}</div>
    </div>
  </div>;
}

export function Hero() {
  const root=useRef<HTMLElement>(null);
  const stage=useRef<HTMLDivElement>(null);
  const [position,setPosition]=useState(0);
  const [journal,setJournal]=useState(false);
  const touch=useRef<[number,number]>();
  const work=position>0;
  const index=Math.max(position-1,0);
  const item=cases[index];

  const go=useCallback((to:number)=>{
    if(!root.current || !stage.current) return;
    const range=root.current.offsetHeight-stage.current.offsetHeight;
    const target=to===0?0:range*(to-.5)/cases.length;
    const lenis=(window as unknown as {portfolioScroll?:Lenis}).portfolioScroll;
    const reduce=lightMode || matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Jump straight to the requested scroll stop on wrap so the middle case never flashes.
    if(lenis) lenis.scrollTo(target,{immediate:reduce || Math.abs(window.scrollY-target)>range/2,duration:.55,easing:t=>1-(1-t)**3});
    else window.scrollTo({top:target,behavior:reduce || Math.abs(window.scrollY-target)>range/2?'instant':'smooth'});
  },[]);

  useEffect(()=>{
    const section=root.current!;
    const scene=stage.current!;
    scene.classList.toggle('studio-static',lightMode);
    let range=1, bottom=0, current=-1;
    const sync=()=>{
      const y=Math.max(0,window.scrollY);
      const next=y<Math.min(50,range*.09)?0:Math.min(3,1+Math.floor(y*3/range));
      if(next!==current){current=next;setPosition(next)}
      document.documentElement.classList.toggle('in-studio',y<bottom);
    };
    const resize=()=>{
      bottom=section.offsetHeight-75;
      range=Math.max(1,section.offsetHeight-scene.offsetHeight);
      const width=scene.clientWidth,height=scene.clientHeight;
      const mobile=width<=1100 && width<=height;
      const figure=mobile?Math.min(width*1.05,(height*.88-width*.30-83)/1.33):Math.min(width*.49,height*.70);
      const screen=mobile?Math.min(width*.78,height*.515):Math.min(width*.51,height*.89);
      scene.style.setProperty('--figure',figure+'px');
      scene.style.setProperty('--zoom',String(screen/(figure*.4961)));
      sync();
    };
    const observer=new ResizeObserver(resize);
    observer.observe(scene);
    observer.observe(section);
    window.addEventListener('scroll',sync,{passive:true});
    resize();
    return ()=>{
      document.documentElement.classList.remove('in-studio');
      observer.disconnect();
      window.removeEventListener('scroll',sync);
    };
  },[]);

  useEffect(()=>{
    const key=(e:KeyboardEvent)=>{
      const target=e.target as Element;
      if(journal || e.metaKey || e.altKey || e.ctrlKey || e.repeat ||
        target.closest('input,textarea,select,[contenteditable=true],dialog,header') ||
        (e.key===' ' && target.closest('a,button')) ||
        document.querySelector('dialog[open], .glass-bar [aria-expanded=true]') ||
        stage.current!.getBoundingClientRect().top< -1) return;
      if(e.key==='Escape' && work) go(0);
      else if(e.key==='ArrowRight') go(position===3?1:position+1);
      else if(['ArrowDown','PageDown',' '].includes(e.key) && position<3) go(position+1);
      else if(['ArrowUp','PageUp','ArrowLeft'].includes(e.key) && work) go(position-1);
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown',key);
    return ()=>window.removeEventListener('keydown',key);
  },[position,work,journal,go]);

  function next() {go(position===3?1:position+1)}
  return <section className="studio" id="hero" ref={root} aria-label="Pratham Petwal portfolio">
    <div ref={stage} className="studio-stage" data-work={work}
      onTouchStart={e=>{touch.current=[e.touches[0].clientX,e.touches[0].clientY]}}
      onTouchEnd={e=>{
        if(!touch.current || journal) return;
        const finger=e.changedTouches[0];
        const dx=finger.clientX-touch.current[0],dy=finger.clientY-touch.current[1];
        if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)*1.4) {
          if(dx<0) next(); else go(Math.max(0,position-1));
        }
        touch.current=undefined;
      }}>
      <div className="studio-intro" aria-hidden={work}>
        <h1 aria-label="Pratham Petwal">
          <svg viewBox="0 0 1440 260" preserveAspectRatio="none" aria-hidden="true">
            <defs><linearGradient id="studio-type" x2="0" y2="1">
              <stop stopColor="#fffdf4"/><stop offset="1" stopColor="#e7e1cd" stopOpacity=".48"/>
            </linearGradient></defs>
            <text x="4" y="224" textLength="1432" lengthAdjust="spacingAndGlyphs" fill="url(#studio-type)">PRATHAM</text>
          </svg>
          <em>Petwal</em>
        </h1>
        <Pass/>
        <div className="studio-profile">
          <div className="studio-status"><i/> Open to work</div>
          <h2>Full-stack developer<br/>&amp; AI engineer.</h2>
          <button onClick={()=>go(1)}>Explore work <ArrowUpRight size={19}/></button>
        </div>
        <div className="studio-social">
          <a href="https://www.linkedin.com/in/prathampetwal" target="_blank" rel="noreferrer">LinkedIn ↗</a>
          <a href="mailto:prathampetwal100@gmail.com">Email ↗</a>
        </div>
        <button className="dive-hint" onClick={()=>go(1)}>Scroll into the work <ArrowDown size={16}/></button>
      </div>
      <div className="camera-rig">
        <img className="engineer" src={portrait} fetchPriority="high" alt="Pratham holding an open laptop"/>
        <img className="hardware" src={portrait} alt=""/>
        <button className="studio-screen" onClick={next} aria-label={work?'Show next project':'Enter laptop showcase'}>
          <div className="screen-home"><CodeXml/> <span>pratham<span>.dev</span><i/></span></div>
          {work && <div className="screen-content" key={index}><Screen index={index}/></div>}
        </button>
      </div>
      <div className="case-controls" aria-hidden={!work}>
        <button className="back-studio" onClick={()=>go(0)}><ArrowUpLeft size={17}/> My studio</button>
        <div className="case-info" key={index} aria-live="polite">
          <div className="case-ticket">
            <div>PROJECT <span>0{index+1} / 03</span></div>
            <h2>{item.title}</h2>
            <div>{item.tag}</div>
            <div>{item.project.techStack.slice(0,2).join(' + ')}</div>
          </div>
          <div className="case-copy">
            <small>// {item.title.toLowerCase()}</small>
            <p>{item.description}</p>
            <button onClick={()=>setJournal(true)}><BookOpen size={16}/> Open journal</button>
          </div>
        </div>
        <button className="case-step prev" onClick={()=>go(position-1)}><ArrowLeft/> {position===1?'Studio':'Previous'}</button>
        <button className="case-step next" onClick={next}>Next case <ArrowRight/></button>
        <a className="leave-studio" href="#about">Continue to about <ArrowDown size={15}/></a>
      </div>
    </div>
    {journal && <MagnifiedSheetModal project={item.project} onClose={()=>setJournal(false)}/>}
  </section>;
}
