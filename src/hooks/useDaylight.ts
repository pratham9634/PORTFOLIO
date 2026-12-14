import {useLayoutEffect} from 'react';
import {lightMode} from './useSmoothScroll';

const clamp=(v:number)=>Math.max(0,Math.min(v,1));
const smooth=(v:number)=>{const t=clamp(v);return t*t*(3-2*t)};

export function useDaylight(){
  useLayoutEffect(()=>{
    const quiet=matchMedia('(prefers-reduced-motion: reduce)');
    const contact=document.getElementById('contact')!;
    const forest=document.querySelector<HTMLElement>('.nightscape')!;
    const trees=forest.querySelector<HTMLElement>('.pines')!;
    const stars=forest.querySelector<HTMLElement>('.constellations')!;
    const night=forest.querySelector<HTMLElement>('.midnight')!;
    const wall=document.getElementById('achievements')!;
    // Sections have opaque paper backgrounds. Each window exposes just its slice
    // of the same viewport-space orbit, underneath that section's content.
    const hosts=document.querySelectorAll<HTMLElement>(
      '.studio-stage,#about,#skills,#projects,#timeline,#achievements,.story:not(.story-send),.nightscape'
    );
    const windows=Array.from(hosts,host=>{
      const layer=document.createElement('div');
      layer.className='sky-window';
      layer.setAttribute('aria-hidden','true');
      const sun=document.createElement('div');
      sun.className='daylight';
      layer.append(sun);
      host.append(layer);
      return {host,layer,sun,top:0,left:0,bottom:0,sticky:host===forest||host.classList.contains('studio-stage')};
    });
    // A translucent foreground rim keeps the disc legible on full-width phone cards.
    const rim=document.createElement('div');
    rim.className='sun-rim';
    rim.setAttribute('aria-hidden','true');
    document.body.append(rim);
    let orbit=0,lastFrame=0;
    let heroEnd=0,frame=0, width=0, height=0, start=0, wallTop=0, duration=0;
    function measure(){
      const hero=document.getElementById('hero')!;
      heroEnd=hero.offsetHeight-hero.querySelector<HTMLElement>('.studio-stage')!.offsetHeight;
      width=document.documentElement.clientWidth;
      height=forest.offsetHeight;
      start=scrollY+contact.getBoundingClientRect().top;
      wallTop=scrollY+wall.getBoundingClientRect().top;
      duration=Math.max(1,(contact.offsetHeight-height)*.55);
      orbit=scrollY;
      for(const window of windows){
        const r=window.layer.getBoundingClientRect();
        window.top=r.top+scrollY;
        window.bottom=r.bottom+scrollY;
        window.left=r.left;
      }
      schedule();
    }
    function paint(now:number){
      frame=0;
      const still=quiet.matches||lightMode;
      const y=scrollY;
      const delta=y-orbit;
      const dt=Math.min(50,now-lastFrame||16);
      lastFrame=now;
      // Ease touch impulses in time, keeping the scene boundaries locked to native scroll.
      if(still||Math.abs(delta)>height*.65||Math.abs(delta)<.4)orbit=y;
      else {
        orbit+=delta*(1-Math.exp(-dt/64));
        schedule();
      }
      const evening=clamp((orbit-start)/duration);
      const fall=smooth(evening/.83);
      const dark=still?1:smooth((evening-.12)/.72);
      const entry=smooth((y-start+height)/height);
      // Hold the descending sun at the edge of the board until the horizon arrives.
      const day=clamp(orbit/Math.max(1,wallTop));
      const late=clamp((orbit-wallTop)/Math.max(1,start-wallTop));
      const mobile=width<=844;
      const phase=still?.5:.73*day+.095*late+.175*fall;
      const across=still?.5:(1-Math.cos(Math.PI*(.91*day+.06*late+.03*fall)))/2;
      const margin=mobile?Math.max(30,width*.074):width*.065;
      const x=margin+(width-2*margin)*across;
      const center=height*(.89-.765*Math.sin(Math.PI*phase)+.17*fall);
      const alpha=1-smooth((fall-.5)*2);
      const foreground=mobile&&!still?1-smooth((evening-.24)/.21):0;
      rim.style.opacity=String(foreground);
      if(foreground)rim.style.transform='translate3d('+x+'px,'+Math.max(99,center)+'px,0)';
      windows.forEach(({host,sun,sticky,top,left,bottom})=>{
        if(!sticky&&(bottom<=y||top>=y+height))return;
        if(foreground===1){sun.style.opacity='0';return}
        const offset=!sticky?top-y:host===forest?Math.max(0,start-y):Math.min(0,heroEnd-y);
        if(sticky&&Math.abs(offset)>=height)return;
        sun.style.transform='translate3d('+(x-left)+'px,'+(center-offset)+'px,0)';
        sun.style.opacity=String(still?(host===forest?0:.56):alpha*(1-foreground));
      });
      if(y<start-height && !still)return;
      night.style.opacity=String(dark);
      stars.style.opacity=String(dark);
      trees.style.transform=still?'none':'translate3d(0,'+(12*(1-entry)+4*(1-fall))+'%,0)';
    }
    function schedule(){if(!frame)frame=requestAnimationFrame(paint)}
    const resize=new ResizeObserver(measure);
    for(const el of document.querySelectorAll('main > section,main > .story,.nightscape'))resize.observe(el);
    measure();
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',measure);
    quiet.addEventListener('change',measure);
    return ()=>{
      resize.disconnect();
      window.removeEventListener('scroll',schedule);
      window.removeEventListener('resize',measure);
      quiet.removeEventListener('change',measure);
      cancelAnimationFrame(frame);
      rim.remove();
      windows.forEach(({layer})=>layer.remove());
    };
  },[]);
}
