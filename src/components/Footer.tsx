"use client";
import {CrowdGuide} from './Engineer';

import { gsap } from "gsap";
import { lightMode } from '../hooks/useSmoothScroll';

import React, { useEffect, useRef } from "react";



interface CrowdCanvasProps {
  src?: string;
  rows?: number;
  cols?: number;
  zoom?: number;
}

const CrowdCanvas: React.FC<CrowdCanvasProps> = ({
  src = "/images/peeps/all-peeps.png",
  rows = 15,
  cols = 7,
  zoom = 0.35,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const config = {
      src,
      rows,
      cols,
      zoom,
    };

    // UTILS
    const randomRange = (min: number, max: number) =>
      min + Math.random() * (max - min);
    const randomIndex = (array: any[]) => randomRange(0, array.length) | 0;
    const removeFromArray = (array: any[], i: number) => array.splice(i, 1)[0];
    const removeRandomFromArray = (array: any[]) =>
      removeFromArray(array, randomIndex(array));
    const getRandomFromArray = (array: any[]) => array[randomIndex(array) | 0];

    // TWEEN FACTORIES
    const resetPeep = ({ stage, peep }: { stage: any; peep: any }) => {
      const direction = Math.random() > 0.5 ? 1 : -1;
      const depth = gsap.parseEase("power2.in")(Math.random());

      const baseZoom = config.zoom;
      const peepScale = baseZoom * (0.85 + (1 - depth) * 0.35);

      peep.scaleX = direction * peepScale;
      peep.scaleY = peepScale;
      peep.depth = depth;

      const currentWidth = peep.width * peepScale;
      const currentHeight = peep.height * peepScale;

      const offsetY = 28 - 27 * depth;
      const startY = stage.height - currentHeight + offsetY;

      let startX: number;
      let endX: number;

      if (direction === 1) {
        startX = -currentWidth;
        endX = stage.width;
      } else {
        startX = stage.width + currentWidth;
        endX = 0;
      }

      peep.x = startX;
      peep.y = startY;
      peep.anchorY = startY;

      return {
        startY,
        endX,
        depth,
      };
    };

    const normalWalk = ({ peep, props }: { peep: any; props: any }) => {
      const { startY, endX, depth } = props;
      const xDuration = (9 + (depth || 0) * 4) * randomRange(0.85, 1.25);
      const yDuration = 0.22;
      const stepBounce = 5 * (peep.scaleY / 0.35);

      const tl = gsap.timeline();
      tl.to(
        peep,
        {
          duration: xDuration,
          x: endX,
          ease: "none",
        },
        0
      );
      tl.to(
        peep,
        {
          duration: yDuration,
          repeat: xDuration / yDuration,
          yoyo: true,
          y: startY - stepBounce,
          ease: "power1.inOut",
        },
        0
      );

      return tl;
    };

    const walks = [normalWalk];

    // CLASSES
    class Peep {
      image: HTMLImageElement;
      x = 0;
      y = 0;
      anchorY = 0;
      scaleX = 1;
      scaleY = 1;
      height = 0;
      width = 0;
      depth = 0;
      walk: any = null;
      rect: number[] = [];

      constructor({
        image,
        rect,
      }: {
        image: HTMLImageElement;
        rect: number[];
      }) {
        this.image = image;
        this.setRect(rect);
      }

      setRect(rect: number[]) {
        this.rect = rect;
        this.width = rect[2];
        this.height = rect[3];
      }

      render(ctx: CanvasRenderingContext2D) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.scale(this.scaleX, this.scaleY);
        ctx.drawImage(
          this.image,
          this.rect[0],
          this.rect[1],
          this.rect[2],
          this.rect[3],
          0,
          0,
          this.width,
          this.height
        );
        ctx.restore();
      }
    }

    // MAIN
    const img = document.createElement("img");
    img.crossOrigin = "anonymous";
    img.onload = init;
    img.decoding='async';
    const preload=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return;
      preload.disconnect();
      img.src=config.src;
      img.decode().catch(()=>{});
    },{rootMargin:'900px 0px'});
    preload.observe(canvas);
    const dpr=Math.min(window.devicePixelRatio||1,lightMode?1:1.5);

    const stage = {
      width: 0,
      height: 0,
    };

    const allPeeps: Peep[] = [];
    const availablePeeps: Peep[] = [];
    const crowd: Peep[] = [];

    function createPeeps() {
      allPeeps.length = 0;
      const { rows, cols } = config;
      const { naturalWidth: width, naturalHeight: height } = img;
      const total = rows * cols;
      const rectWidth = width / rows;
      const rectHeight = height / cols;

      for (let i = 0; i < total; i++) {
        allPeeps.push(
          new Peep({
            image: img,
            rect: [
              (i % rows) * rectWidth,
              ((i / rows) | 0) * rectHeight,
              rectWidth,
              rectHeight,
            ],
          })
        );
      }
    }

    function resize() {
      if (!canvas || !allPeeps.length) return;
      if(stage.width===canvas.clientWidth && stage.height===canvas.clientHeight)return;
      stage.width = canvas.clientWidth;
      stage.height = canvas.clientHeight;
      canvas.width = stage.width * dpr;
      canvas.height = stage.height * dpr;

      crowd.forEach((peep) => {
        if (peep.walk) peep.walk.kill();
      });

      crowd.length = 0;
      availablePeeps.length = 0;
      availablePeeps.push(...allPeeps);

      initCrowd();
      syncCrowd();
    }

    function initCrowd() {
      const count=Math.min(allPeeps.length,Math.ceil(stage.width/(lightMode?34:23)));
      while (crowd.length<count) {
        addPeepToCrowd().walk.progress(Math.random());
      }
    }

    function addPeepToCrowd() {
      const peep = removeRandomFromArray(availablePeeps);
      const walk = getRandomFromArray(walks)({
        peep,
        props: resetPeep({
          peep,
          stage,
        }),
      }).eventCallback("onComplete", () => {
        removeFromArray(crowd, crowd.indexOf(peep));
        availablePeeps.push(peep);
        addPeepToCrowd();
      });

      peep.walk = walk;
      crowd.push(peep);
      crowd.sort((a, b) => a.anchorY - b.anchorY);

      return peep;
    }

    function render() {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.scale(dpr,dpr);

      crowd.forEach((peep) => {
        peep.render(ctx);
      });

      ctx.restore();
    }

    const quiet = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    function syncCrowd(){
      const play = visible && !quiet.matches && !lightMode && !document.hidden;
      gsap.ticker.remove(render);
      crowd.forEach(peep=>peep.walk?.paused(!play));
      if(play) gsap.ticker.add(render);
      else if(visible || allPeeps.length) render();
    }
    const observer = new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      syncCrowd();
    });
    observer.observe(canvas);
    quiet.addEventListener('change',syncCrowd);
    function init() {
      createPeeps();
      resize();
    }

    const sizeObserver=new ResizeObserver(resize);
    sizeObserver.observe(canvas);
    document.addEventListener('visibilitychange',syncCrowd);

    return () => {
      observer.disconnect();
      img.onload=null;
      quiet.removeEventListener('change',syncCrowd);
      sizeObserver.disconnect();
      preload.disconnect();
      document.removeEventListener('visibilitychange',syncCrowd);
      gsap.ticker.remove(render);
      crowd.forEach((peep) => {
        if (peep.walk) peep.walk.kill();
      });
    };
  }, [src, rows, cols, zoom]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute bottom-0 left-0 w-full h-[40vh] sm:h-[50vh] md:h-[55vh] pointer-events-none z-20"
    />
  );
};

export const Footer: React.FC = () => {
  const section=useRef<HTMLElement>(null);
  useEffect(()=>{
    const footer=section.current!;
    const observer=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return;
      observer.disconnect();
      footer.classList.add('signed');
    },{threshold:.12});
    observer.observe(footer);
    return ()=>observer.disconnect();
  },[]);

  function flyHome(event:React.MouseEvent<HTMLAnchorElement>){
    if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||lightMode||
      matchMedia('(prefers-reduced-motion:reduce)').matches)return;
    const plane=document.querySelector<SVGSVGElement>('.return-template')!.cloneNode(true) as SVGSVGElement;
    plane.setAttribute('class','return-flight');
    plane.style.display='block';
    document.body.append(plane);
    const flight=plane.animate([
      {transform:'translate(-50%,0) rotate(-8deg)',opacity:0},
      {transform:'translate(13vw,-15vh) rotate(-35deg)',opacity:1,offset:.2},
      {transform:'translate(-16vw,-52vh) rotate(-78deg)',opacity:1,offset:.65},
      {transform:'translate(12vw,-98vh) rotate(-12deg) scale(.55)',opacity:0}
    ],{duration:1280,easing:'ease-in-out'});
    flight.oncancel=flight.onfinish=()=>plane.remove();
  }
  return <footer id="footer" ref={section}>
    <div className="sign-off">
      <h2 aria-label="Thanks for visiting.">
        <span className="final-type" aria-hidden="true">
          {Array.from('Thanks').map((letter,i)=>
            <span key={i} style={{animationDelay:i*65+'ms'}}>{letter}</span>)}
        </span>
        <span className="final-script" aria-hidden="true">for visiting.
          <svg viewBox="0 0 400 42" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round">
            <path pathLength="1" d="M8 27 Q130 0 380 11 Q397 12 377 14 Q211 17 112 34"/>
          </svg>
        </span>
      </h2>
      <div className="credits">Crafted by Pratham Petwal · 2026</div>
      <svg className="return-template" style={{display:'none'}} viewBox="0 0 72 60" aria-hidden="true" stroke="#192333" strokeWidth="2" strokeLinejoin="round">
        <path fill="#fffbef" d="M3 25L69 3 48 55 30 37 20 51 17 32Z"/>
        <path fill="#e8bd6d" d="M17 32L69 3 30 37 20 51Z"/>
      </svg>
      <a href="#hero" onClick={flyHome}>Back to top <span aria-hidden="true">↑</span></a>
    </div>
    <CrowdGuide/>
    <CrowdCanvas src="/images/peeps/crowd.webp" rows={15} cols={7} zoom={0.68}/>
  </footer>;
};

export { CrowdCanvas, Footer as Skiper39 };
export default Footer;
