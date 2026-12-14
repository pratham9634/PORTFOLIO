import {useRef} from 'react';
import {createPortal} from 'react-dom';
import {Engineer,type Pose} from './Engineer';
import './guide.css';

const seated:Pose={gesture:'Coffee',seat:1,phase:.16,facing:1,look:0};

export function ReadingNook(){
  const pose=useRef(seated);
  return <div className="reading-nook" aria-hidden="true">
    <svg viewBox="-124 -238 248 252" fill="#fffdf6" stroke="#11151c" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="2" cy="1" rx="116" ry="5" stroke="none" fill="#352613" opacity=".12"/>
      <path d="M-37 -3l20 -38m24 2 20 37m-16 -39 -24 39m-30 -39 14 39" fill="none" strokeWidth="4"/>
      <path d="M-42 -36L-61 -113Q-63 -121 -56 -122L-45 -124Q-38 -125 -36 -115L-20 -45H21Q28 -45 28 -40V-36Z" fill="#344259"/>
      <path d="M-48 -87l11 46h55" stroke="#fffdf6" strokeWidth="1.5" fill="none"/>
      <path d="M-91 -25Q-81 -47 -98 -65M-89 -39l13 -20" fill="none"/>
      <path d="M-92 -45Q-115 -50 -109 -77Q-89 -70 -92 -45ZM-85 -45Q-84 -65 -69 -68Q-66 -48 -85 -45Z"/>
      <path d="M-106 -29h31l-5 28h-20Z" fill="#11151c"/>
      <path d="M-103 -24h24" stroke="#fffdf6" strokeWidth="1.4"/>
      <path d="M62 -1h58v-14H62Zm4 -14h52v-15H66Z" fill="#11151c"/>
      <g fill="#fffdf6" stroke="none" fontFamily="monospace" fontSize="8" textAnchor="middle">
        <text x="91" y="-19">SYSTEMS</text><text x="91" y="-5">AI / ML</text>
      </g>
      <g className="parked-mug">
        <path d="M90 -51q23 -5 7 12" fill="none" strokeWidth="4"/>
        <path d="M66 -57q14 -4 27 0l-2 24q-12 5 -23 0Z"/>
        <text x="79" y="-40" fontSize="10" fontFamily="monospace" textAnchor="middle" stroke="none" fill="#11151c">&lt;/&gt;</text>
      </g>
      <g transform="translate(-112 -195) rotate(-5)">
        <rect width="66" height="46" rx="6" fill="#151b25"/>
        <g fontFamily="monospace" fontSize="7" stroke="none" fill="#fffdf6">
          <text x="8" y="14" fill="#ffd891">while (true)</text>
          <text x="14" y="26">build();</text><text x="14" y="36">learn();</text>
        </g>
      </g>
      <path d="M68 -166l-8 5 8 6m16 -11 8 5 -8 6m-6 -15 -5 18" fill="none"/>
    </svg>
    <Engineer pose={pose}/>
  </div>
}

export function TravellingGuide(){
  const pose=useRef<Pose>({...seated});
  return createPortal(<div className="travelling-guide" aria-hidden="true">
    <svg className="guide-ladder" viewBox="0 0 120 260" strokeWidth="10" strokeLinecap="round" fill="none">
      <path d="M18 255L32 6M105 255L90 6M32 38H90M30 82H94M27 126H96M24 170H98M22 214H102" stroke="#895b37"/>
    </svg>
    <div className="guide-burst">{Array.from({length:14},(_,i)=><i key={i} style={{transform:'rotate('+(i*26)+'deg) translateY('+(80+i%3*23)+'px)'}}/>)}</div>
    <div className="landing-dust"><i/><i/><i/></div>
    <Engineer pose={pose}/>
    <span className="guide-aside">My everyday tools!</span>
  </div>,document.body);
}
