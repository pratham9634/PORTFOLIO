import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen } from 'lucide-react';
import { ProjectVolume } from '../../data/projectsData';
import { BinderClip } from '../sketchbook/SketchDoodles';
import { ProjectArt } from './ProjectArt';

interface Props {
  projects: ProjectVolume[];
  onSelectProject: (project:ProjectVolume)=>void;
}

export function HangingWireTrack({projects,onSelectProject}:Props) {
  const track=useRef<HTMLDivElement>(null);
  const [edges,setEdges]=useState([true,true]);
  useEffect(()=>{
    const el=track.current!;
    const update=()=>{
      const start=el.scrollLeft<2,end=el.scrollLeft+el.clientWidth>=el.scrollWidth-2;
      setEdges(old=>old[0]===start && old[1]===end?old:[start,end]);
    };
    const observer=new ResizeObserver(update);
    observer.observe(el);
    el.addEventListener('scroll',update);
    return ()=>{observer.disconnect();el.removeEventListener('scroll',update)};
  },[]);
  function travel(direction:number) {
    const el=track.current!;
    const gap=parseFloat(getComputedStyle(el).columnGap);
    el.scrollBy({left:direction*(el.children[0].clientWidth+gap),
      behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
  return <div className="work-wire">
    <div className="work-track" ref={track}>
      {projects.map((project,i)=><button key={project.id} className="work-sheet" data-project={project.id}
        aria-label={'Open '+project.title+' journal'} onClick={()=>onSelectProject(project)}>
        <BinderClip className="wire-clip"/>
        <span className="journal-label">Vol. 0{i+1} <span>{project.category==='upcoming'?'In progress':project.categoryLabel}</span></span>
        <ProjectArt project={project}/>
        <strong>{project.title}</strong>
        <span className="work-note">{project.note}</span>
        <span className="work-link"><BookOpen size={16}/> Open journal <ArrowRight size={17}/></span>
      </button>)}
    </div>
    {!(edges[0]&&edges[1]) && <div className="wire-nav">
      <button disabled={edges[0]} aria-label="Previous projects" onClick={()=>travel(-1)}><ArrowLeft/></button>
      <button disabled={edges[1]} aria-label="Next projects" onClick={()=>travel(1)}><ArrowRight/></button>
    </div>}
  </div>;
}
