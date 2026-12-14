import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { SKILL_CATEGORIES } from '../data/skillCards';
import { drawers, relatedProjects } from '../data/toolbox';
import type { ProjectVolume } from '../data/projectsData';
import { MagnifiedSheetModal } from './showcase/MagnifiedSheetModal';
import { DEFAULT_TECH_IMAGES } from './ImageTrail';
import { lightMode } from '../hooks/useSmoothScroll';
import './toolbox.css';

// Match the original card labels to the current project index.
const aliases:Record<string,string>={
  'React.js':'React','Express.js':'Express','JavaScript (ES6+)':'JavaScript',
  'JWT & Session Authentication':'JWT & sessions','CI&CD':'CI/CD'
};
const key=(s:string)=>(aliases[s]??s).toLowerCase().replace(/\s/g,'');
const groups=[2,4,5,0,1,3,6];

export function Skills(){
  const section=useRef<HTMLElement>(null);
  const [active,select]=useState<number|null>(null);
  const [skill,pick]=useState('');
  const [project,read]=useState<ProjectVolume|null>(null);
  const tool=active===null?undefined:drawers[groups[active]].tools.find(([name])=>key(name)===key(skill));
  const matches=tool?relatedProjects(tool):[];
  function toggle(i:number|null){
    select(i===active?null:i);
    pick('');
  }

  useEffect(()=>{
    const root=section.current!;
    if(lightMode)return;
    const fine=matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
    const trail=Array.from(root.querySelectorAll<HTMLImageElement>('.tech-trail img'));
    let lastX=0,lastY=0,cursor=0;
    // Only animate after real pointer travel. No continuous render loop.
    function move(event:PointerEvent){
      if(!fine.matches || event.pointerType!=='mouse' || Math.hypot(event.clientX-lastX,event.clientY-lastY)<95)return;
      lastX=event.clientX;lastY=event.clientY;
      const item=trail[cursor++%trail.length], rect=root.getBoundingClientRect();
      const at='translate3d('+(lastX-rect.left-24)+'px,'+(lastY-rect.top-24)+'px,0)';
      item.getAnimations().forEach(a=>a.cancel());
      item.animate([
        {transform:at+' scale(.45)',opacity:0},
        {transform:at+' scale(1)',opacity:.8,offset:.22},
        {transform:at+' translateY(55px) rotate(16deg)',opacity:0}
      ],{duration:630,easing:'ease-out'});
    }
    root.addEventListener('pointermove',move);
    return ()=>root.removeEventListener('pointermove',move);
  },[]);

  useEffect(()=>{
    if(active===null||project)return;
    const dismiss=(e:PointerEvent)=>{
      if(e.target instanceof Element && !e.target.closest('.skill-leaf'))toggle(null);
    };
    const escape=(e:KeyboardEvent)=>{if(e.key==='Escape')toggle(null)};
    document.addEventListener('pointerdown',dismiss);
    document.addEventListener('keydown',escape);
    return ()=>{
      document.removeEventListener('pointerdown',dismiss);
      document.removeEventListener('keydown',escape);
    };
  },[active,project]);

  return <section id="skills" ref={section} className="skill-stack tactile-menu-bg" aria-labelledby="skill-title">
    <div className="tech-trail" aria-hidden="true">
      {DEFAULT_TECH_IMAGES.map(src=><img key={src} src={src} alt="" loading="lazy"/>)}
    </div>
    <header className="chapter">
      <small>02 / Technical stack</small>
      <h2 id="skill-title">Skills &amp; <em>Expertise</em></h2>
      <p>Open a card, then pick a skill to see where I’ve used it.</p>
    </header>
    <div className={'skill-fan'+(active!==null?' has-open':'')}>
      {SKILL_CATEGORIES.map((card,i)=>{
        const open=active===i, {y,rotate,zIndex}=card.config;
        return <article key={card.id} className={'skill-leaf '+card.cardClass+(open?' is-open':'')}
          style={{'--index':i-3,'--tilt':rotate+'deg','--rise':y+'px','--order':zIndex,'--accent':card.accentColor} as CSSProperties}>
          <button type="button" aria-expanded={open} onClick={()=>toggle(i)}
            className="leaf-toggle" aria-label={card.category}>
            <span className={'leaf-tab bg-gradient-to-br '+card.gradient}>
              <strong>{card.id}</strong><small>{card.skills.length} skills</small>
              <span>{card.subtitle}</span>
            </span>
            <span className="leaf-title">{card.category}</span>
            {open && <X className="leaf-close" size={26}/>}
          </button>
          {open?<div className="leaf-content lenis-prevent" data-lenis-prevent>
            <div className="leaf-badges">
              {card.skills.map(name=><button className={card.badgeClass} key={name}
                aria-pressed={skill===name} onClick={()=>pick(name)}>{name}</button>)}
            </div>
            <div className="leaf-proof" aria-live="polite">
              {tool?<><p>{tool[1]}</p>
                {['FastAPI','Qdrant','React','RAG','Python'].includes(tool[0]) &&
                  <a href="#timeline">ARGenie internship ↗</a>}
                {matches.map(p=><button key={p.id} onClick={()=>read(p)}>{p.title}{p.category==='upcoming'?' (planned)':''}<ArrowUpRight size={16}/></button>)}
                {!matches.length && <a href="#projects">Explore project journals ↗</a>}
              </>:<p>Choose a skill to explore my work.</p>}
            </div>
          </div>:<div className="leaf-summary" aria-hidden="true">
            <div className="leaf-badges">
              {card.skills.slice(0,5).map(name=><span className={card.badgeClass} key={name}>{name}</span>)}
              {card.skills.length>5 && <span>+{card.skills.length-5} more</span>}
            </div>
            <div className="leaf-hint">Open card <ArrowUpRight size={16}/></div>
          </div>}
        </article>
      })}
    </div>
    {project && <MagnifiedSheetModal project={project} onClose={()=>read(null)}/>}
  </section>
}

export default Skills;

