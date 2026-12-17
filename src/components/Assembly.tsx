import {CodeXml} from 'lucide-react';

function Machine(){
  return <div className="build-machine">
    <div className="build-lid"><div><span>hello, <em>world!</em></span></div></div>
    <div className="build-deck"><i/><b/></div>
    <div className="build-keys">
      {['esc 1 2 3 4 5 6 7 8 9 0 − + ←','⇥ Q W E R T Y U I O P [ ] |','⇪ A S D F G H J K L ; ’ ↵ ↵','⇧ Z X C V B N M , . / ⇧ ↑ ⌫','fn ⌃ ⌥ ⌘ _ ⌘ ⌥ ← ↓ → ↵']
        .join(' ').split(' ').map((key,i)=><i key={i}>{key==='_'?'':key}</i>)}
    </div>
  </div>
}

const parts=[
  {name:'audio',x:21,y:16,art:<img width="480" height="480" src="/images/assembly-headset.webp" alt=""/>},
  {name:'pencil',x:76,y:16,art:<div className="build-pencil"><i/></div>},
  {name:'diary',x:12,y:52,art:<div className="build-book"/>},
  {name:'coffee',x:87,y:50,art:<img width="480" height="480" src="/images/assembly-mug.webp" alt=""/>},
  {name:'badge',x:24,y:82,art:<div className="pass-print">
    <div className="pass-top"><CodeXml/> ENGINEER<br/>ACCESS <small>2026</small></div>
    <div className="pass-photo"><img src="/images/pratham-engineer.webp" alt=""/></div>
    <b>Pratham Petwal</b><span>Full-stack &amp; AI</span><div className="pass-code"/>
  </div>},
  {name:'plane',x:76,y:81,art:<svg viewBox="0 0 180 110">
    <defs>
      <linearGradient id="wing" x2="1" y2=".3"><stop stopColor="#ff8b39"/><stop offset=".23" stopColor="#f1430c"/><stop offset="1" stopColor="#a32c09"/></linearGradient>
      <linearGradient id="fold" x2=".3" y2="1"><stop stopColor="#ffbe77"/><stop offset=".4" stopColor="#ff632b"/><stop offset="1" stopColor="#e7390c"/></linearGradient>
    </defs>
    <path d="M3 9L176 0L39 64Z" fill="url(#wing)"/>
    <path d="M39 64L176 0L57 75L43 104Z" fill="#952511"/>
    <path d="M43 104L75 82L57 75Z" fill="#c83516"/>
    <path d="M54 69L176 0L119 105Z" fill="url(#fold)"/>
    <path d="M55 69L176 0L65 74Z" fill="#ffb05e"/>
  </svg>},
];

export function Assembly(){
  return <div className="assembly-stage" aria-hidden="true">
    <svg className="build-guides" viewBox="0 0 1000 1000" preserveAspectRatio="none" fill="none" stroke="currentColor">
      <path d="M0 500H1000M500 0V1000" strokeDasharray="20 6 3 6"/>
      <path d="M304 291H696M304 268V319M696 268V319M311 281L297 301M703 281L689 301"/>
      {parts.map(({name,x,y})=><g key={name}>
        <path d={`M${x*10} ${y*10} L${x<50?385:615} ${y<30?400:y>65?650:530}`} strokeDasharray="5 5"/>
        <path d={`M${x*10-95} ${y*10}h190m-95 -130v260`} opacity=".55"/>
      </g>)}
    </svg>
    <div className="build-dial"/>
    <div className="build-shadow"/>
    {parts.map(({name,x,y,art})=><div className={'build-piece part-'+name} key={name}
      style={{left:x+'%',top:y+'%'}}><div className="build-object">{art}</div></div>)}
    <div className="build-piece part-machine"><div className="build-sweep"><Machine/></div></div>
  </div>
}
