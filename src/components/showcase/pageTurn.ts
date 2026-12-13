// A leaf is a chain of hinged strips. Both printed faces share the same
// spine and the free edge lags behind the binding through the middle of a turn.
export function pageTurn(book: HTMLElement, start: number, end: number) {
  const forward=end>start;
  const spreads=book.querySelectorAll<HTMLElement>('.journal-spread');
  const before=spreads[Math.min(start,end)], after=spreads[Math.max(start,end)];
  const front=before.children[1] as HTMLElement;
  const back=after.children[0] as HTMLElement;
  const width=book.clientWidth/2;
  const count=10;
  const step=width/count;
  const layer=document.createElement('div');
  layer.className='turn-layer';
  layer.inert=true;

  function face(source: HTMLElement, offset: number, reverse: boolean) {
    const viewport=document.createElement('div');
    viewport.className='leaf-face'+(reverse?' reverse':'');
    const print=source.cloneNode(true) as HTMLElement;
    print.style.cssText='width:'+width+'px;left:'+(-offset)+'px;position:absolute;top:0';
    const shadow=document.createElement('div');
    shadow.className='paper-shadow';
    viewport.append(print,shadow);
    return viewport;
  }
  const strips=Array.from({length:count},(_,i)=>{
    const strip=document.createElement('div');
    strip.className='leaf-strip';
    strip.style.width=(step+.65)+'px';
    const a=face(front,i*step,false);
    const b=face(back,width-(i+1)*step,true);
    strip.append(a,b);
    layer.append(strip);
    return {strip,a,b,frontShadow:a.lastElementChild as HTMLElement,backShadow:b.lastElementChild as HTMLElement};
  });
  book.append(layer);
  for(const {a,b} of strips) {
    a.firstElementChild!.scrollTop=front.scrollTop;
    b.firstElementChild!.scrollTop=back.scrollTop;
  }
  before.style.visibility='visible';
  after.style.visibility='visible';
  front.style.visibility='hidden';
  back.style.visibility='hidden';
  const shade=document.createElement('div');
  shade.className='turn-shade';
  book.append(shade);

  function render(progress:number) {
    const t=forward?progress:1-progress;
    const bend=Math.sin(Math.PI*t);
    let x=0,z=0;
    for(let i=0;i<count;i++) {
      const {strip,frontShadow,backShadow}=strips[i];
      const angle=t*Math.PI+bend*(.5-(i+.5)/count)*1.23;
      strip.style.transform='translate3d('+x+'px,0,'+z+'px) rotateY('+(-angle)+'rad)';
      frontShadow.style.opacity=String(bend*(.06+.22*Math.sin(angle+.55)**2));
      backShadow.style.opacity=String(bend*.18*(1-i/count));
      x+=step*Math.cos(angle);
      z+=step*Math.sin(angle);
    }
    shade.style.transform='scaleX('+Math.cos(t*Math.PI)+')';
    shade.style.opacity=String(bend*.36);
  }

  function remove() {
    layer.remove();
    shade.remove();
    for(const el of [before,after,front,back]) el.style.removeProperty('visibility');
  }
  return {render,remove};
}
