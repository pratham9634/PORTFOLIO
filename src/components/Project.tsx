import { useState } from 'react';
import { CATEGORY_PROJECTS, ProjectCategory, ProjectVolume } from '../data/projectsData';
import { HangingWireTrack } from './showcase/HangingWireTrack';
import { MagnifiedSheetModal } from './showcase/MagnifiedSheetModal';
import './showcase/journal.css';

const shelves = {
  featured: [CATEGORY_PROJECTS.fullstack[0], CATEGORY_PROJECTS.ai[0], CATEGORY_PROJECTS.fullstack[1]],
  ...CATEGORY_PROJECTS,
};
const labels: Record<ProjectCategory|'featured',string> = {
  featured:'Selected', frontend:'Frontend', fullstack:'Full stack', ai:'AI & ML', upcoming:'In progress',
};

export default function Project() {
  const [category,setCategory]=useState<keyof typeof shelves>('featured');
  const [project,setProject]=useState<ProjectVolume|null>(null);
  return <section id="projects" className="work-archive" aria-labelledby="archive-title">
    <div className="archive-head">
      <div>
        <p className="journal-label">03 / Project archive</p>
        <h2 id="archive-title">Project <em>journals</em></h2>
      </div>
      <p>Open a journal to explore the product.<br/>Switch to X-ray to see how it works.</p>
    </div>
    <div className="archive-tabs" role="group" aria-label="Project categories">
      {(Object.keys(labels) as (keyof typeof labels)[]).map(id=>
        <button key={id} aria-pressed={id===category} onClick={()=>setCategory(id)}>
          {labels[id]} <small>{shelves[id].length}</small>
        </button>)}
    </div>
    <HangingWireTrack key={category} projects={shelves[category]} onSelectProject={setProject}/>
    {project && <MagnifiedSheetModal project={project} onClose={()=>setProject(null)}/>}
  </section>;
}
