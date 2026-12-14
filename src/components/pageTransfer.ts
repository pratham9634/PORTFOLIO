const smooth=(n:number)=>{
  const t=Math.max(0,Math.min(n,1));
  return t*t*(3-2*t);
};

// Use layout coordinates so reversing mid-flight never samples a transformed card.
export function fanFromDiary(skills:HTMLElement){
  const fan=skills.querySelector<HTMLElement>('.skill-fan')!;
  const heading=skills.querySelector<HTMLElement>('.chapter')!;
  const leaves=Array.from(fan.querySelectorAll<HTMLElement>('.skill-leaf'));
  let h=1,w=1,active=false;
  let cards:{el:HTMLElement,x:number,y:number}[]=[];
  function reset(){
    if(!active)return;
    active=false;
    for(const {el} of cards){
      for(const name of ['translate','scale','rotate','opacity','z-index'])el.style.removeProperty(name);
    }
    heading.style.opacity='';
    skills.classList.remove('assembling');
  }
  function measure(height:number){
    reset();
    h=height; w=document.documentElement.clientWidth;
    const box=fan.getBoundingClientRect(),y=box.top-skills.getBoundingClientRect().top;
    cards=leaves.slice(0,w<1024?3:leaves.length).map(el=>({
      el,x:box.left+el.offsetLeft+el.offsetWidth/2,y:y+el.offsetTop+el.offsetHeight/2
    }));
  }
  function paint(exit:number,top:number){
    if(exit<.28||top<=64||fan.classList.contains('has-open')||skills.matches(':focus-visible, :has(:focus-visible)'))return reset();
    if(!active){active=true;skills.classList.add('assembling')}
    const small=w<1024,land=smooth(1-(top-64)/(h-64));
    heading.style.opacity=String(smooth((land-.71)/.25));
    cards.forEach(({el,x,y},i)=>{
      const side=i-(cards.length-1)/2;
      const fly=smooth((exit-.28-.048*Math.abs(side))/.56);
      const lift=h*(.46+.1*fly-.21*Math.sin(Math.PI*fly));
      const dx=(w/2-x+side*(small?w*.18:18)*fly)*(1-land);
      const dy=(lift-y)*(1-land)-top+64*land;
      const s=.11+fly*(small?.26:Math.min(.48,h/1600));
      el.style.translate=dx+'px '+dy+'px';
      el.style.scale=String(s+(1-s)*land);
      el.style.rotate=side*(small?13:3)*fly*(1-land)+'deg';
      el.style.opacity=String(smooth(fly*4));
      if(small)el.style.zIndex=String(4-i);
    });
  }
  return {paint,measure,reset};
}

export function bindJournals(root:HTMLElement){
  const archive=document.getElementById('projects')!;
  const labels=archive.querySelectorAll<HTMLElement>('.archive-head,.archive-tabs');
  const tiles=root.querySelectorAll<HTMLElement>('.relay img');
  let active=false;
  return (t:number)=>{
    const wire=archive.querySelector<HTMLElement>('.work-wire')!;
    if(t<=0||t>=.94||archive.matches(':focus-visible, :has(:focus-visible)')){
      if(active){
        active=false;
        archive.classList.remove('binding');
        wire.style.transform=wire.style.opacity='';
        labels.forEach(el=>el.style.opacity='');
        tiles.forEach(el=>el.style.opacity='0');
      }
      return;
    }
    const box=root.getBoundingClientRect();
    const middle=wire.offsetTop+wire.offsetHeight/2;
    const arrive=smooth((t-.41)/.53);
    const anchor=box.top+box.height/2;
    const center=anchor+(innerHeight*.54-anchor)*smooth((t-.36)/.24);
    const dy=(center-middle)*(1-arrive)-box.bottom*(1-smooth((t-.77)/.17));
    if(!active){archive.classList.add('binding');active=true}
    const fold=smooth((t-.31)/.18);
    tiles.forEach((el,i)=>{
      const p=smooth((t-.045*Math.abs(i-1))/.34);
      el.style.opacity=String(smooth(p*4)*(1-fold));
      el.style.transform='translate('+(i-1)*(1-p-fold)*innerWidth*.18+'px,'+((p-1)*box.height*.83)+'px) rotate('+((i-1)*(23-15*p)+fold*60)+'deg) scale('+(1-fold*.7)+')';
    });
    wire.style.transform='translate3d(0,'+dy+'px,0) scale('+(.1+.3*fold+.6*arrive)+')';
    wire.style.opacity=String(fold);
    labels.forEach(el=>el.style.opacity=String(smooth((arrive-.79)/.19)));
  };
}
