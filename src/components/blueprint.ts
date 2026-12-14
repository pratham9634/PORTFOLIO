import { lightMode } from '../hooks/useSmoothScroll';

// Keep the circular window moving over a stationary photo. The two transforms
// cancel in rig coordinates, even while the laptop camera is moving.
export function inspectDrawing(scene:HTMLElement){
  const find=<T extends Element=HTMLElement>(name:string)=>scene.querySelector<T>(name)!;
  const rig=find('.camera-rig'),lens=find('.inspection'),source=find('.lens-source');
  const zone=find<HTMLButtonElement>('.inspect-zone');
  const axes=find<SVGElement>('.pencil-axes'),arm=find<SVGElement>('.compass-arm');
  const sheet=find<SVGElement>('.drawing-sheet > g:first-child');
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  const events=new AbortController();
  const options={signal:events.signal,passive:true};
  let frame=0,last=0,timer=0,visible=false;
  let width=0,height=0,left=0,top=0,size=0,pivotX=0,pivotY=0;
  let x=0,y=0,tx=0,ty=0,angle=0,goal=0;
  function measure(){
    width=scene.clientWidth;
    height=scene.clientHeight;
    const portrait=height>=width;
    const drawingWidth=portrait?width*1.46:Math.max(width,height*1366/820);
    pivotX=width/2+drawingWidth*19/1366;
    pivotY=height*(portrait?.46:.5)+drawingWidth*98/1366;
    size=rig.offsetWidth;
    left=rig.offsetLeft-size*.503;
    top=rig.offsetTop-size*1.5*.5742;
  }
  function render(now:number){
    frame=0;
    const still=quiet.matches||lightMode;
    const amount=still?1:1-Math.exp(-Math.min(50,now-last)/54);
    last=now;
    x+=(tx-x)*amount;
    y+=(ty-y)*amount;
    angle+=(goal-angle)*amount;
    if(!still){
      const u=x/width-.5,v=y/height-.5;
      axes.style.transform='translate('+u*46+'px,'+v*32+'px) rotate('+u*6+'deg)';
      arm.style.transform='rotate('+angle+'deg)';
      sheet.style.translate=u*14+'px '+v*11+'px';
    }
    if(visible){
      const dx=x-left-size*.25,dy=y-top-size*.25;
      lens.style.transform='translate3d('+dx+'px,'+dy+'px,0)';
      source.style.transform='translate3d('+(-dx)+'px,'+(-dy)+'px,0)';
    }
    if(Math.abs(tx-x)+Math.abs(ty-y)+Math.abs(goal-angle)>.15)schedule();
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(render)}
  function point(px:number,py:number,inspect:boolean){
    if(scene.dataset.work==='true')return;
    tx=px;ty=py;
    const direction=Math.atan2(py-pivotY,px-pivotX)*180/Math.PI;
    goal=angle+((direction-angle)%360+540)%360-180;
    if(inspect&&!visible){x=px;y=py}
    visible=inspect;
    rig.classList.toggle('inspecting',visible);
    schedule();
  }
  function leave(){
    clearTimeout(timer);
    visible=false;
    rig.classList.remove('inspecting');
    tx=width*.5;ty=height*.5;
    goal=Math.round(angle/360)*360-18;
    schedule();
  }
  function move(e:PointerEvent){
    if(e.pointerType==='touch')return;
    clearTimeout(timer);
    const target=e.target as Element;
    point(e.clientX,e.clientY,!!target.closest('.inspect-zone,.studio-screen'));
  }
  function inspect(e:MouseEvent){
    clearTimeout(timer);
    const keyboard=e.detail===0 || !e.clientX && !e.clientY;
    point(keyboard?left+size*.5:e.clientX,keyboard?top+size*.245:e.clientY,true);
    timer=window.setTimeout(leave,2400);
  }
  function reset(){
    measure();
    x=tx=width*.5;y=ty=height*.5;angle=goal=-18;
    axes.style.transform=arm.style.transform=sheet.style.translate='';
    leave();
  }
  const resize=new ResizeObserver(reset);
  resize.observe(scene);
  resize.observe(rig);
  scene.addEventListener('pointermove',move,options);
  scene.addEventListener('pointerleave',leave,options);
  scene.addEventListener('pointercancel',leave,options);
  zone.addEventListener('click',inspect,options);
  zone.addEventListener('blur',leave,options);
  window.addEventListener('blur',leave,options);
  quiet.addEventListener('change',reset,options);
  reset();
  return ()=>{
    events.abort();
    resize.disconnect();
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    rig.classList.remove('inspecting');
    axes.style.transform=arm.style.transform=sheet.style.translate='';
  };
}
