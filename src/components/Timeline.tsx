import { useRef, useState, useLayoutEffect } from 'react';
import { School, GraduationCap, Laptop, Plus, Minus } from 'lucide-react';
import { TIMELINE_DATA, type TimelineCategory } from '../data/timelineData';
import './journey.css';
import { lightMode } from '../hooks/useSmoothScroll';

const stops=TIMELINE_DATA;
const drawings=[Laptop,GraduationCap,School];
const routes=['all','education','internship'] as const;

export function Timeline(){
  const [category,filter]=useState<TimelineCategory>('all');
  const [open,toggle]=useState<string[]>([stops[0].id]);
  const route=useRef<HTMLDivElement>(null);
  const line=useRef<SVGPathElement>(null);
  const plane=useRef<SVGGElement>(null);

  useLayoutEffect(()=>{
    const map=route.current!, path=line.current!, craft=plane.current!;
    const quiet=matchMedia('(prefers-reduced-motion: reduce)');
    let length=0, frame=0;
    function draw(){
      frame=0;
      const {top,height}=map.getBoundingClientRect();
      if(top>innerHeight || top+height<0) return;
      const progress=lightMode || quiet.matches?0:Math.max(0,Math.min(1,(innerHeight*.52-top)/height));
      craft.style.opacity=lightMode || quiet.matches?'1':String(Math.min(1,(1-progress)*height/35));
      const distance=progress*length;
      const here=path.getPointAtLength(distance);
      const a=path.getPointAtLength(Math.max(0,distance-3));
      const b=path.getPointAtLength(Math.min(length,distance+3));
      const angle=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;
      craft.setAttribute('transform','translate('+here.x+' '+here.y+') rotate('+angle+') scale('+(map.clientWidth<760?1:1.36)+')');
    }
    function layout(){
      const compact=map.clientWidth<760;
      const x=compact?24:map.clientWidth/2;
      let d='M '+x+' 0', y=0, side=1;
      for(const stop of map.querySelectorAll<HTMLElement>('article')){
        const next=stop.offsetTop+86;
        const bend=side*(compact?23:93);
        d+=' C '+[x+bend,y+30,x+bend,next-36,x,next].join(' ');
        y=next;
        side*=-1;
      }
      d+=' Q '+[x+side*(compact?24:105),y+80,x,map.offsetHeight].join(' ');
      path.setAttribute('d',d);
      length=path.getTotalLength();
      path.dataset.length=String(length);
      schedule();
    }
    function schedule(){if(!frame)frame=requestAnimationFrame(draw)}
    const resize=new ResizeObserver(layout);
    resize.observe(map);
    map.querySelectorAll('article').forEach(el=>resize.observe(el));
    layout();
    const near=new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting){
        schedule();
        window.addEventListener('scroll',schedule,{passive:true});
      }else window.removeEventListener('scroll',schedule);
    },{rootMargin:'150px'});
    near.observe(map);
    quiet.addEventListener('change',schedule);
    return ()=>{
      near.disconnect();
      resize.disconnect();
      window.removeEventListener('scroll',schedule);
      quiet.removeEventListener('change',schedule);
      cancelAnimationFrame(frame);
    };
  },[category]);

  return <section id="timeline" className="flight">
    <header className="chapter">
      <small>04 / Experience &amp; education</small>
      <h2>My <em>journey</em></h2>
      <p>Open a stamp to read my notes.</p>
      <div>{routes.map(key=><button key={key} aria-pressed={key===category} onClick={()=>filter(key)}>{key==='all'?'Full route':key}</button>)}</div>
    </header>
    <div className="flight-map" ref={route}>
      <svg aria-hidden="true" className="flight-line">
        <path ref={line} fill="none" stroke="#926844" strokeWidth="3" strokeLinecap="round" strokeDasharray="1 10"/>
        <g className="aircraft" ref={plane} stroke="#29394c" strokeWidth="1.7" strokeLinejoin="round">
          <path fill="#fffdf4" d="M29 0 -21 -19 -10 0 -21 19Z"/>
          <path fill="#ead6af" d="M29 0 -10 0 -17 11 -6 7Z"/>
          <path fill="#c0cde0" d="M-10 0 -17 11 -4 4 29 0Z"/>
        </g>
      </svg>
      {stops.map((item,i)=>{
        if(category!=='all' && category!==item.category)return null;
        const expanded=open.includes(item.id);
        const Icon=drawings[i];
        return <article key={item.id} id={item.id}>
          <div className="travel-slip">
            <button aria-expanded={expanded} aria-controls={item.id+'-notes'} onClick={()=>toggle(expanded?open.filter(id=>id!==item.id):[...open,item.id])}>
              <span className="visa"><Icon size={30}/>{item.year}<small>{item.stamp}</small></span>
              <span><small>{item.period==='Completed'?item.location:item.period}</small><strong>{item.organization}</strong>{item.role}</span>
              {expanded?<Minus/>:<Plus/>}
            </button>
            <div hidden={!expanded} id={item.id+'-notes'} className="field-notes">
              <p>{item.description}</p>
              <ul>{item.highlights.map(h=><li key={h}>{h}</li>)}</ul>
              <b>{item.skills.join(' · ')}</b>
            </div>
          </div>
          <div className="route-art" aria-hidden="true">
            <svg viewBox="0 0 210 96" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
              <circle cx="145" cy="36" r="24" fill="#edb652" stroke="none"/>
              <path d="M10 78Q93 72 199 78M31 83l67 -1m48 1h27M18 73l16 -30 12 24 -7 -2 6 9M175 75l9 -24 13 24M14 27q6 -5 12 1 4 -7 13 -5"/>
              <path d={['M57 75V43l41 -25 42 25v32M50 43l48 -32 49 32M98 12V3l20 3 -20 4M89 75V55h17v20M66 51h10v11H66zM118 51h10v11h-10zM95 36h7v7h-7z','M42 36l62 -24 66 22 -63 24zM66 46v18q43 22 78 -2V45M164 37v24l-4 9h9l-5 -9M104 33l60 4','M61 66l-2 -48 82 -2 4 50M52 67h101l-9 8H60zM90 34l-12 8 12 8m22 -16 13 8 -13 8M106 28l-10 28M151 49h20l-2 20h-16zM172 53q16 2 -2 11'][2-i]}/>
            </svg>
            {['ARGenie · 10,000+ pages','Dehradun · AI & ML','Uttarakhand'][i]}
          </div>
        </article>
      })}
    </div>
  </section>;
}
export default Timeline;
