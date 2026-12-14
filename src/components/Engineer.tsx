import { useLayoutEffect, useRef } from 'react';
import { GuideKit } from './GuideKit';
import { rigEngineer } from './engineerMotion';

export type Gesture='Idle'|'Walk'|'Jog'|'Wave'|'Point'|'Coffee';
export type Pose={gesture:Gesture;phase:number;facing:number;look:number;seat?:number;setDown?:number;spring?:number;air?:number;strap?:number;kit?:string;balance?:number;swing?:number;pace?:number};

const ink='#11151c', paper='#fffdf6', gold='#dfaa5d';
function Leg({near=false}){
  return <g data-part={near?'near-leg':'far-leg'}>
    <path data-trouser="" fill={near?paper:'#e0ded7'}/>
    <path data-fold="" strokeWidth="1.5" fill="none"/>
    <g data-shoe="">
      <path d="M-8 -9L8 -9 7 2H-8Z" fill={ink}/>
      <path d="M-10 -12Q0 -10 10 -13L9 -6Q0 -3 -10 -6Z" fill={paper}/>
      <path d="M-6 -10v3m4 -3v3m5 -3v3" strokeWidth="1.2"/>
      <path d="M-9 -3Q-5 1 1 -3L6 -6Q9 -7 14 -3C22 1 27 -2 28 6Q21 12 -10 9Z" fill={ink}/>
      <path d="M-10 6Q18 9 28 3L29 7Q19 13 -10 10Z" fill={paper} strokeWidth="1.6"/>
      <path d="M6 -4l-3 5m8 -4L8 2m7 -3-2 3" stroke={paper} strokeWidth="1.8"/>
      <path d="M-6 2h4" stroke={gold}/>
    </g>
  </g>
}

function Arm({near=false}){
  return <g data-part={near?'near-arm':'far-arm'}>
    <g fill="none">
      <path data-sleeve="" stroke={ink} strokeWidth="27"/>
      <path data-sleeve="" stroke={paper} strokeWidth="23"/>
      <path data-sleeve="" stroke={ink} strokeWidth="20"/>
    </g>
    <g data-hand="">
      <g data-palm="fist">
        <path d="M-7 -3Q-12 9 -6 13Q3 19 8 11Q11 7 6 2L5 -3Z"/>
        <path d="M5 2Q0 2 2 8L6 10M-5 12v-2m4 4v-3" strokeWidth="1.5" fill="none"/>
      </g>
      {!near && <>
        <path data-palm="wave" d="M-7 -2L-13 11Q-14 16 -10 15L-6 9 -8 21Q-8 26 -4 24L-2 13 -2 26Q0 30 3 26L4 13 6 23Q9 27 11 22L10 10 15 15Q20 16 18 11L11 2 7 -2Z"/>
        <path data-palm="point" d="M-7 -2L-9 10Q-8 15 -4 14L-3 29Q0 34 3 29L4 11Q11 11 10 6L7 -2Z"/>
      </>}
      <path d="M-10 -10Q0 -7 10 -10L9 -1Q0 3 -9 -1Z" fill={ink} stroke={paper} strokeWidth="1.6"/>
    </g>
  </g>
}

function Head(){
  return <g data-part="head">
    <path d="M-25 6Q-33 -21 -12 -30Q18 -42 29 -20L34 3Q45 13 34 14Q30 32 12 31Q-17 27 -25 6Z"/>
    <path fill={ink} d="M-24 12C-39 7 -43 -20 -31 -30Q-36 -30 -38 -25Q-37 -35 -19 -38Q-24 -40 -26 -39Q-20 -45 -3 -41Q15 -39 19 -48Q24 -46 22 -42C36 -42 37 -26 27 -22Q22 -17 14 -22Q9 -15 0 -20Q-4 -15 -9 -19Q-8 -7 -20 -3L-18 10Z"/>
    <path d="M-31 -8Q-31 -34 -8 -39M14 -33Q24 -32 26 -39" fill="none" stroke={paper} strokeWidth="2"/>
    <path d="M-24 0Q-28 -34 -5 -39Q-31 -36 -30 1Z" strokeWidth="1.6"/>
    <g data-part="glasses">
      <path d="M-24 -4L-2 -6M16 -4L23 -5" strokeWidth="4"/>
      <path d="M-3 -8Q7 -12 17 -8Q20 5 10 8Q0 10 -3 -3ZM23 -8Q29 -12 35 -10Q40 3 31 6Q24 7 23 -8Z" fill={ink}/>
      <path d="M1 -3l4 -3m22 1 3 -2" stroke={paper} strokeWidth="1.6"/>
    </g>
    <g data-kit="goggles">
      <path d="M-12 -9Q3 -18 37 -13L39 1Q25 17 17 4Q3 16 -10 5Z" fill="#6ac6de" strokeWidth="4"/>
      <path d="M-4 0l7 -7m-1 9 6 -7m18 2 5 -5" stroke="white" fill="none"/>
    </g>
    <path data-part="mouth" d="M12 17Q19 22 26 16" fill="none"/>
    <path d="M-12 9l3 -3m1 5 3 -3" strokeWidth="1.4"/>
    <rect x="-37" y="-8" width="21" height="26" rx="10" fill={ink}/>
    <ellipse cx="-29" cy="5" rx="9" ry="12"/>
    <ellipse cx="-30" cy="5" rx="5" ry="8" fill={gold} strokeWidth="1.5"/>
  </g>
}

export function Engineer({pose}:{pose:{current:Pose}}){
  const svg=useRef<SVGSVGElement>(null);
  useLayoutEffect(()=>{
    const node=svg.current!;
    const draw=rigEngineer(node);
    const paint=()=>draw(pose.current);
    node.addEventListener('pose',paint);
    paint();
    return ()=>node.removeEventListener('pose',paint);
  },[pose]);
  return <svg ref={svg} className="engineer" viewBox="-124 -238 248 252" aria-hidden="true"
    stroke={ink} fill={paper} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
    <ellipse data-part="shadow" cy="1" rx="58" ry="5" fill={ink} opacity=".16" stroke="none"/>
    <g data-part="figure">
      <Leg/><Leg near/>
      <g data-part="torso">
        <g data-part="pack">
          <path d="M-37 -111Q-54 -113 -54 -95L-57 -68Q-56 -55 -33 -58L-21 -64 -19 -107Z" fill="#384050"/>
          <path d="M-48 -103L-52 -73M-55 -87L-40 -85" fill="none" stroke={paper} strokeWidth="1.6"/>
          <rect x="-59" y="-85" width="16" height="21" rx="5" fill={gold}/>
          <path d="M-58 -79h12"/>
        </g>
        <Arm/>
        <path d="M-32 -111Q-49 -115 -37 -130Q-29 -141 -5 -134L17 -123Q32 -116 33 -94L35 -61Q12 -54 -33 -60Q-40 -72 -36 -90Z" fill={ink}/>
        <path d="M-25 -132L-14 -148 12 -143 14 -118 8 -112Z"/>
        <path d="M-38 -117Q-28 -126 8 -110L18 -118M-28 -66Q4 -62 33 -67M4 -81L10 -89 24 -90 30 -82" stroke={paper} strokeWidth="1.6" fill="none"/>
        <path d="M3 -110l2 15m11 -17 3 14" stroke={paper} strokeWidth="1.7"/>
        <path d="M5 -95v3m14 -6 1 3" stroke={gold} strokeWidth="3"/>
        <Head/>
        <g data-part="cup">
          <path d="M-13 -3C3 -9 5 10 -12 9" fill="none" strokeWidth="6"/>
          <path d="M-13 -3C3 -9 5 10 -12 9" fill="none" stroke={paper} strokeWidth="2"/>
          <path d="M-38 -12Q-26 -16 -11 -12L-13 13Q-25 18 -36 13Z"/>
          <path d="M-36 -10Q-24 -7 -13 -10M-35 11Q-21 9 -14 12" strokeWidth="1.3" fill="none"/>
          <text x="-31" y="5" fontSize="10" fontWeight="bold" fill={ink} stroke="none" fontFamily="monospace">&lt;/&gt;</text>
          <g data-part="grip"><path d="M-7 -4Q-12 -5 -9 0Q-11 3 -7 6Q3 11 8 1L6 -5Q3 -9 -7 -4Z"/>
          <path d="M-9 0l6 -1m-5 4 5 -1" strokeWidth="1.3"/></g>
          <path data-steam="" d="M-29 -18q5 -4 0 -9t0 -9m8 18q5 -4 0 -9" fill="none" strokeWidth="1.5" stroke="#a2573e"/>
        </g>

        <Arm near/>
        <GuideKit/>
      </g>
    </g>
  </svg>
}


export function GuideBadge({kit}:{kit:'goggles'|'lens'|'trophy'}){
  const pose=useRef<Pose>({gesture:'Idle',facing:1,phase:0,look:0,kit});
  return <span className="guide-badge" aria-hidden="true"><Engineer pose={pose}/></span>
}

export function CrowdGuide(){
  const pose=useRef<Pose>({gesture:'Wave',phase:0,facing:-1,look:0});
  return <div className="crowd-guide" aria-hidden="true"><Engineer pose={pose}/></div>
}