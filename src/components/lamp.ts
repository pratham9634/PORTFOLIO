// Aim in sky-local pixels. Only sample layout on resize or when the scene scrolls.
export function focusLamp(sky:HTMLElement,quiet:MediaQueryList,light:boolean){
  const lamp=sky.querySelector<SVGSVGElement>('.desk-light')!;
  const shade=lamp.querySelector<SVGGElement>('.lamp-shade')!;
  const cone=sky.querySelector<HTMLElement>('.lamp-cone')!;
  const glow=sky.querySelector<HTMLElement>('.lamp-focus')!;
  let x=0,y=0,ox=0,oy=0,tx=0,ty=0,frame=0,last=0;
  let pointer:{x:number,y:number}|null=null;
  function paint(now:number){
    frame=0;
    const a=last?1-Math.exp(-Math.min(48,now-last)/78):1;
    last=now;
    x+=(tx-x)*a;
    y+=(ty-y)*a;
    const dx=x-ox,dy=y-oy;
    const angle=Math.atan2(dy,dx);
    const length=Math.hypot(dx,dy);
    if(length>4)shade.setAttribute('transform','rotate('+(angle*180/Math.PI-116.4)+' 122 116)');
    cone.style.transform='translate3d('+ox+'px,'+oy+'px,0) rotate('+angle+'rad) scaleX('+length/100+')';
    glow.style.transform='translate3d('+x+'px,'+y+'px,0)';
    if(Math.hypot(tx-x,ty-y)>.15)frame=requestAnimationFrame(paint);
  }
  function target(){
    const box=sky.getBoundingClientRect();
    tx=pointer?pointer.x-box.left:ox-box.width*.15;
    ty=pointer?pointer.y-box.top:box.height*.89;
    if(!frame)frame=requestAnimationFrame(paint);
  }
  function measure(){
    const box=sky.getBoundingClientRect(),r=lamp.getBoundingClientRect();
    ox=r.left-box.left+r.width*122/380;
    oy=r.top-box.top+r.height*116/370;
    last=0;
    pointer=null;
    target();
  }
  function move(e:PointerEvent){
    if(quiet.matches||light)return;
    pointer={x:e.clientX,y:e.clientY};
    target();
  }
  function leave(){pointer=null;target()}
  function scroll(){if(pointer)target()}
  const resize=new ResizeObserver(measure);
  resize.observe(lamp);
  resize.observe(sky);
  quiet.addEventListener('change',measure);
  sky.addEventListener('pointermove',move,{passive:true});
  sky.addEventListener('pointerdown',move,{passive:true});
  sky.addEventListener('pointerleave',leave);
  window.addEventListener('scroll',scroll,{passive:true});
  return ()=>{
    resize.disconnect();
    quiet.removeEventListener('change',measure);
    sky.removeEventListener('pointermove',move);
    sky.removeEventListener('pointerdown',move);
    sky.removeEventListener('pointerleave',leave);
    window.removeEventListener('scroll',scroll);
    cancelAnimationFrame(frame);
  };
}
