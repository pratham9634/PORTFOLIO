import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Download, Link2, Mail, Printer, X } from 'lucide-react';
import { CATEGORY_PROJECTS, type ProjectVolume } from '../data/projectsData';
import { TIMELINE_DATA } from '../data/timelineData';
import { CODING_PROFILES } from '../data/achievementsData';
import { MagnifiedSheetModal } from './showcase/MagnifiedSheetModal';
import './recruiter.css';

const work=[CATEGORY_PROJECTS.fullstack[0],CATEGORY_PROJECTS.ai[0],CATEGORY_PROJECTS.fullstack[1]];
const projects=Object.values(CATEGORY_PROJECTS).flat();
const descriptions=[
  'Separated API request handling from usage reporting with RabbitMQ and PostgreSQL.',
  'Built a review interface for chatbot answers and citations. The public demo showcases the UI.',
  'Built a student marketplace with live bid updates over WebSockets and sign-in through Clerk.'
];
const internship=TIMELINE_DATA.find(item=>item.category==='internship')!;
const email='prathampetwal100@gmail.com';

function link(id=''){
  const url=new URL(window.location.href);
  url.hash='';
  url.searchParams.set('view','recruiter');
  if(id)url.searchParams.set('project',id);
  else url.searchParams.delete('project');
  return url;
}
function fromURL(){
  const params=new URLSearchParams(location.search);
  return params.get('view')==='recruiter'?params.get('project')||'summary':'';
}

export function Recruiter(){
  const [view,setView]=useState(fromURL);
  const [copied,setCopied]=useState('');
  const dialog=useRef<HTMLDialogElement>(null);
  const project=projects.find(p=>p.id===view);
  const visible=!!view;

  function select(id:string){
    const url=link(id==='summary'?'':id);
    if(!id)url.searchParams.delete('view');
    history.replaceState(history.state,'',url);
    setView(id);
    setCopied('');
  }
  async function share(id=''){
    const url=link(id).href;
    try{await navigator.clipboard.writeText(url);setCopied(id||'summary')}
    catch{window.prompt('Copy this link',url)}
  }
  useEffect(()=>{
    function open(){select('summary')}
    function key(e:KeyboardEvent){
      if(e.key.toLowerCase()!=='r'||e.repeat||e.altKey||e.metaKey||e.ctrlKey||
         document.querySelector('dialog[open]')||(e.target as Element).closest('input,textarea,select,[contenteditable=true]'))return;
      e.preventDefault();
      open();
    }
    window.addEventListener('recruiter',open);
    window.addEventListener('keydown',key);
    return ()=>{window.removeEventListener('recruiter',open);window.removeEventListener('keydown',key)};
  },[]);
  useEffect(()=>{
    if(!visible)return;
    const el=dialog.current!;
    el.showModal();
    el.scrollTop=0;
    return ()=>el.close();
  },[visible]);
  return <>
    <dialog className="dossier" ref={dialog} aria-labelledby="candidate-name" data-lenis-prevent=""
      onCancel={e=>{e.preventDefault();select('')}} onClick={e=>{if(e.target===e.currentTarget)select('')}}>
      <div className="folio">
        <div className="brief-tools">
          <small>Recruiter mode</small>
          <button onClick={()=>share()}>{copied==='summary'?<Check/>:<Link2/>}{copied==='summary'?'Copied':'Share'}</button>
          <button onClick={()=>window.print()}><Printer/>Print</button>
          <button aria-label="Close recruiter mode" onClick={()=>select('')}><X/></button>
        </div>
        <div className="candidate">
          <div><h2 id="candidate-name">Pratham <em>Petwal</em></h2>
            <p>Full-stack engineer · Applied AI</p>
            <span>Dehradun, India · Open to work · Remote / Worldwide</span>
          </div>
          <div className="brief-actions">
            <a href="/PRATHAM_RESUME_J.pdf" download="Pratham-Petwal-Resume.pdf"><Download/>Résumé</a>
            <a href={'mailto:'+email}><Mail/>Email me</a>
          </div>
        </div>
        <div className="brief-stats">
          <div><strong>10,000+</strong>PDF pages processed</div>
          <a href={CODING_PROFILES[0].profileUrl} target="_blank" rel="noreferrer"><strong>Top 10%</strong>LeetCode contests ↗</a>
          <a href={CODING_PROFILES[0].profileUrl} target="_blank" rel="noreferrer"><strong>1,300+</strong>LeetCode problems ↗</a>
        </div>
        <section>
          <h3>Experience</h3>
          <div className="brief-row"><b>{internship.organization} · {internship.role}</b><span>{internship.period}</span></div>
          <p>Built retrieval pipelines for Japanese and English technical documents with FastAPI and Qdrant. Developed a React review tool to evaluate chatbot answers against source material.</p>
        </section>
        <section>
          <h3>Selected engineering work</h3>
          {work.map((p,i)=><div key={p.id} className="brief-project">
            <div><button onClick={()=>select(p.id)}>{p.title} <ArrowUpRight/></button><p>{descriptions[i]}</p></div>
            <div>
              {p.liveUrl&&<a href={p.liveUrl} target="_blank" rel="noreferrer">{i===1?'UI demo':'Demo'} ↗</a>}
              <a href={p.githubUrl} target="_blank" rel="noreferrer">Code ↗</a>
              <button aria-label={'Copy '+p.title+' link'} onClick={()=>share(p.id)}>{copied===p.id?<Check/>:<Link2/>}</button>
            </div>
          </div>)}
        </section>
        <section>
          <h3>Education</h3>
          <div className="brief-row"><b>B.Tech · Computer Science &amp; Engineering (AI &amp; ML)</b><span>Expected July 2027</span></div>
          <p>Shivalik College of Engineering, Dehradun</p>
        </section>
        <div className="brief-links">
          <a href={'mailto:'+email}>{email}</a>
          <a href="https://www.linkedin.com/in/prathampetwal" target="_blank" rel="noreferrer">LinkedIn ↗</a>
          <a href="https://github.com/pratham9634" target="_blank" rel="noreferrer">GitHub ↗</a>
        </div>
      </div>
    </dialog>
    {project && visible && <RecruiterProject key={project.id} project={project} back={()=>select('summary')}/>}
  </>
}

// Mount after the dossier has entered the top layer, including on a shared URL.
function RecruiterProject({project,back}:{project:ProjectVolume;back:()=>void}){
  const [ready,setReady]=useState(false);
  useEffect(()=>setReady(true),[]);
  return ready?<MagnifiedSheetModal project={project} onClose={back}/>:null;
}
