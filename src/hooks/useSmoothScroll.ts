import { useEffect } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap } from 'gsap';

const device=navigator as Navigator & {deviceMemory?:number;connection?:{saveData?:boolean}};
export const lightMode=!!device.connection?.saveData || (device.deviceMemory??8)<=2 ||
  (device.hardwareConcurrency||8)<=2 || matchMedia('(update:slow)').matches;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');

export function useSmoothScroll(){
  useEffect(()=>{
    const host=window as Window & {portfolioScroll?:Lenis};
    const desktop=matchMedia('(hover:hover) and (pointer:fine)');
    const root=document.documentElement;
    root.classList.toggle('light-motion',lightMode);
    // Use the existing ticker. Isolated stalls and idle tabs should not downgrade the lens.
    let previous=0, samples=0, late=0, simple=false, lastY=window.scrollY;
    const tick=(seconds:number)=>{
      const controller=host.portfolioScroll;
      controller?.raf(seconds*1000);
      const y=window.scrollY;
      const moved=y!==lastY;
      lastY=y;
      if(simple || !moved || document.hidden){
        previous=0;
        return;
      }
      const now=performance.now();
      if(previous && now-previous<120){
        if(now-previous>21)late++;
        if(++samples===24){
          if(late>=6){
            simple=true;
            root.classList.add('simple-lens');
          }
          samples=late=0;
        }
      }
      previous=now;
    };
    function reset(){
      gsap.ticker.remove(tick);
      host.portfolioScroll?.destroy();
      delete host.portfolioScroll;
    }
    function configure(){
      reset();
      if(lightMode || reduced.matches || !desktop.matches)return;
      host.portfolioScroll=new Lenis({
        lerp:.077, wheelMultiplier:.54, syncTouch:false,
        prevent:node=>node.matches('.lenis-prevent, #journal-index, dialog')
      });
      gsap.ticker.add(tick);
    }
    configure();
    desktop.addEventListener('change',configure);
    reduced.addEventListener('change',configure);

    function navigate(event:MouseEvent){
      if(event.defaultPrevented || event.button!==0 || event.metaKey || event.ctrlKey ||
        event.altKey || event.shiftKey || !(event.target instanceof Element))return;
      const link=event.target.closest<HTMLAnchorElement>('a[href^="#"]');
      if(!link || link.target || link.hasAttribute('download'))return;
      const target=document.getElementById(link.hash.slice(1));
      if(!target)return;
      event.preventDefault();
      const distance=Math.abs(target.getBoundingClientRect().top);
      if(host.portfolioScroll){
        host.portfolioScroll.scrollTo(target,{
          duration:Math.min(1.76,.72+distance/4300),
          easing:t=>t*t*(3-2*t)
        });
      }else target.scrollIntoView({behavior:reduced.matches||lightMode?'instant':'smooth'});
    }
    document.addEventListener('click',navigate);

    // Observe individual pieces so a long mobile section never becomes one huge layer.
    const reveal=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(!entry.isIntersecting)continue;
        reveal.unobserve(entry.target);
        if(lightMode||reduced.matches||entry.boundingClientRect.top<0)continue;
        const second=entry.target.matches('.work-wire,.route-art');
        entry.target.animate([
          {opacity:.45,translate:'0 '+(second?28:18)+'px'},
          {opacity:1,translate:'0 0'}
        ],{duration:second?640:510,delay:second?60:0,fill:'backwards',easing:'cubic-bezier(.19,.85,.25,1)'});
      }
    },{rootMargin:'0px 0px -4% 0px'});
    document.querySelectorAll('.chapter:not(.skill-stack .chapter),.travel-slip,.route-art').forEach(el=>reveal.observe(el));
    // Warm only the next row on touch screens, including after a filter change.
    const nearby=new IntersectionObserver(entries=>{
      for(const entry of entries)entry.target.classList.toggle('nearby',entry.isIntersecting);
    },{rootMargin:'360px 0px'});
    const wall=document.querySelector('#achievements .wall-note')?.parentElement;
    function trackNotes(){
      nearby.disconnect();
      wall?.querySelectorAll('.wall-note').forEach(el=>nearby.observe(el));
    }
    const notes=new MutationObserver(trackNotes);
    if(wall && !lightMode && !desktop.matches){
      trackNotes();
      notes.observe(wall,{childList:true});
    }
    const visibility=new IntersectionObserver(entries=>{
      for(const entry of entries)entry.target.classList.toggle('resting',!entry.isIntersecting);
    },{rootMargin:'100px 0px'});
    document.querySelectorAll('main > section').forEach(el=>visibility.observe(el));

    return ()=>{
      reset();
      root.classList.remove('light-motion','simple-lens');
      reveal.disconnect();
      visibility.disconnect();
      notes.disconnect();
      nearby.disconnect();
      document.removeEventListener('click',navigate);
      desktop.removeEventListener('change',configure);
      reduced.removeEventListener('change',configure);
    };
  },[]);
}
export default useSmoothScroll;
