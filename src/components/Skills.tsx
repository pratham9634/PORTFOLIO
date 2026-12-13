import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Binary, Boxes, BrainCircuit, Braces, ChevronRight, Database, Layers, Server, Wrench } from 'lucide-react';
import { drawers, icons, relatedProjects } from '../data/toolbox';
import type { ProjectVolume } from '../data/projectsData';
import { MagnifiedSheetModal } from './showcase/MagnifiedSheetModal';
import './toolbox.css';

const symbols=[Layers,Server,Braces,Database,BrainCircuit,Binary,Wrench];

export function Skills() {
  const section=useRef<HTMLElement>(null);
  useEffect(()=>{
    // Watch only the narrow strip behind the fixed signature.
    let observer:IntersectionObserver;
    function observeHeader(){
      observer?.disconnect();
      observer=new IntersectionObserver(([entry])=>{
        document.documentElement.classList.toggle('in-toolbox',entry.isIntersecting);
      },{rootMargin:'-48px 0px -'+Math.max(0,window.innerHeight-52)+'px 0px'});
      if(section.current) observer.observe(section.current);
    }
    observeHeader();
    window.addEventListener('resize',observeHeader);
    return ()=>{
      observer.disconnect();
      window.removeEventListener('resize',observeHeader);
      document.documentElement.classList.remove('in-toolbox');
    };
  },[]);
  const [drawer,chooseDrawer]=useState(0);
  const [slot,chooseSlot]=useState(0);
  const [project,read]=useState<ProjectVolume|null>(null);
  const [expanded,setExpanded]=useState(false);
  const tray=drawers[drawer];
  const tool=tray.tools[slot];
  const matches=relatedProjects(tool);
  const Glyph=symbols[drawer] ?? Boxes;

  return <section ref={section} id="skills" className="toolbox" aria-labelledby="toolbox-title">
    <div className="toolbox-title">
      <div><p>02 / Skills &amp; practice</p><h2 id="toolbox-title">My <em>toolbox</em></h2></div>
      <p>Open a drawer, then pick a tool<br/> to see where I use it.</p>
    </div>
    <div className="tool-case">
      <div className="tool-handle" aria-hidden="true"/>
      <div className="tool-drawers" role="group" aria-label="Skill categories">
        {drawers.map(({label},i)=>{
          const Symbol=symbols[i];
          return <button key={label} aria-pressed={drawer===i} aria-controls="tool-tray"
            onClick={()=>{chooseDrawer(i);chooseSlot(0);setExpanded(false)}}>
            <Symbol size={18}/><span>{label}</span><i aria-hidden="true"/>
          </button>;
        })}
      </div>
      <div id="tool-tray" className="tool-tray">
        <div className="tray-label"><span>Drawer 0{drawer+1}</span><strong>{tray.label}</strong><span>{tray.tools.length} tools</span></div>
        <div className="tool-stickers" key={tray.label} role="group" aria-label={tray.label+' tools'}>
          {tray.tools.map(([name],i)=>
            <button key={name} aria-pressed={slot===i} aria-controls="tool-detail" onClick={()=>{chooseSlot(i);setExpanded(false)}}>
              {icons[name]?<img loading="lazy" src={'/icons/'+icons[name]+'.svg'} alt=""/>:<Glyph size={22}/>}
              {name}
            </button>)}
        </div>
        <div className="tool-detail" id="tool-detail" aria-live="polite">
          <div key={tool[0]}>
            <h3>{tool[0]}</h3>
            <p>{tool[1]}</p>
          </div>
          <div className="tool-projects">
            {matches.length>0?<><h4>Project journals <span>{matches.length}</span></h4>
              {matches.slice(0,expanded?matches.length:3).map(p=><button key={p.id} onClick={()=>read(p)}>
                <span>{p.title}{p.category==='upcoming' && <small>Planned</small>}</span><ArrowUpRight size={16}/>
              </button>)}
              {matches.length>3 && <button className="more-matches" aria-expanded={expanded} onClick={()=>setExpanded(!expanded)}>
                {expanded?'Show fewer':'Show '+(matches.length-3)+' more'}
              </button>}</>:
              <><h4>Practice notes</h4><p>No linked case study yet.</p>
                <a href="#projects">Browse all projects <ChevronRight size={15}/></a></>}
          </div>
        </div>
      </div>
    </div>
    {project && <MagnifiedSheetModal project={project} onClose={()=>read(null)}/>}
  </section>;
}

export default Skills;
