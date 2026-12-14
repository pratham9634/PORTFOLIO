import type {Pose} from './Engineer';
const tau=2*Math.PI;
const {cos,sin,hypot,atan2}=Math;
const rotate=(degrees:number)=>' rotate('+degrees+')';
const translate=(x:number,y:number)=>'translate('+x+' '+y+')';
const smooth=(x:number)=>x*x*(3-2*x);
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
const degrees=180/Math.PI;
type Point=[number,number];

// Equal-length bones meet on the perpendicular bisector of the two anchors.
function joint([x,y]:Point,[u,v]:Point,length:number,side:number):Point{
  const d=hypot(u-x,v-y)||1;
  const r=side*Math.sqrt(Math.max(0,length*length-d*d/4))/d;
  return [(x+u)/2+(v-y)*r,(y+v)/2-(u-x)*r];
}

export function rigEngineer(svg:SVGSVGElement){
  const part=(name:string)=>svg.querySelector<SVGElement>('[data-part="'+name+'"]')!;
  const transform=(el:SVGElement,value:string)=>el.setAttribute('transform',value);
  const cup=part('cup'),pack=part('pack'),head=part('head'),torso=part('torso'),shadow=part('shadow'),figure=part('figure');
  const grip=part('grip'),mouth=part('mouth'),glasses=part('glasses'),steam=svg.querySelector('[data-steam]')!;
  const limbs=['far','near'].map(name=>{
    const leg=part(name+'-leg'),arm=part(name+'-arm');
    return {
      pants:leg.querySelector('path')!,fold:leg.querySelector('[data-fold]')!,
      shoe:leg.querySelector<SVGElement>('[data-shoe]')!,
      sleeve:arm.querySelectorAll('[data-sleeve]'),hand:arm.querySelector<SVGElement>('[data-hand]')!,
      palms:Array.from(arm.querySelectorAll<SVGElement>('[data-palm]'))
    };
  });

  const props=Array.from(svg.querySelectorAll<SVGElement>('[data-kit]'));
  let lastKit:string|undefined;
  let previousLegs='';
  return ({gesture,phase,facing,look,seat=0,setDown=0,spring=0,air=0,strap=0,kit='',balance=0,swing:kick=0,pace=1}:Pose)=>{
    if(lastKit!==kit){
      props.forEach(el=>el.style.display=el.dataset.kit===kit?'inline':'none');
      lastKit=kit;
    }
    const run=gesture==='Jog', stride=run||gesture==='Walk';
    const wave=gesture==='Wave', point=gesture==='Point', coffee=gesture==='Coffee';
    const a=tau*phase, breath=sin(a), sip=coffee?smooth((1-cos(a))/2):0;
    const bob=(stride?pace*(run?6:3)*cos(a*2):1.45*breath)+seat*23+spring*19;
    const lean=balance+(run?12*pace:stride?4*pace:point?5:0)+spring*14+air*6+9*sin(seat*Math.PI);
    const hip=-71+bob;
    transform(figure,'scale('+facing+' 1)');
    shadow.setAttribute('rx',String(52+bob));
    shadow.style.opacity=String(.16*(1-air));
    pack.style.opacity=String(1-seat);
    pack.style.translate=seat?(-seat*8)+'px '+seat*28+'px':'';
    grip.style.opacity=String(1-setDown);
    transform(torso,translate(0,bob)+ ' rotate('+lean+' 0 -69)');
    transform(pack,translate(0,stride?3*pace*sin(a*2-.5):breath*.5));
    transform(head,translate(3,-153)+rotate((wave?-8:point?-4:0)+2*sin(a+.5)+look*5+5*sip-lean*.6));
    transform(glasses,translate(look*1.4,point?-2:wave?-1:0));
    mouth.setAttribute('d',sip>.77?'M17 17q3 -2 5 0':wave?'M8 15Q19 29 27 14Q18 21 8 15':point?'M12 17Q19 21 26 15':'M12 17Q19 22 26 16');

    cup.style.display=coffee?'':'none';
    const legs=[hip,seat,air,kick,pace,stride?phase:0,run].join('/');
    for(let i=0;i<2;i++){
      const l=limbs[i],near=i===1,sign=near?-1:1;
      const u=(phase+.5*i)%1, cycle=tau*u;
      if(legs!==previousLegs){
        const stance=run?.37:.5;
        const swing=Math.max(0,(u-stance)/(1-stance));
        const reach=run?30:24;
        const ankleX=kick*sign*14*sin(a)+seat*27+air*sign*13+(stride?mix(sign*17,sign*4+reach*(u<stance?1-2*u/stance:2*smooth(swing)-1),pace):sign*17);
        const lift=(stride?pace*(run?33:15)*sin(Math.PI*swing):0)+air*(near?23:8);
        const ankleY=-11-lift;
        const pelvis:Point=[sign*11,hip];
        const [kx,ky]=joint(pelvis,[ankleX,ankleY],32,1);
        const [hx,hy]=pelvis;
        const [x,y]=[ankleX,ankleY-7];
        l.pants.setAttribute('d',`M${hx-15} ${hy-3} Q${kx-15} ${ky-2} ${x-10} ${y} Q${x} ${y+4} ${x+10} ${y} L${kx+12} ${ky+5} Q${kx+16} ${ky} ${hx+15} ${hy-5}Z`);
        l.fold.setAttribute('d',`M${kx-10} ${ky}l6 4m-5 0 4 3`);
        transform(l.shoe,translate(ankleX,ankleY)+rotate(lift*(run?1.35:1.65)));
      }
      const shoulder:Point=[near?-20:20,-106];
      let wx=stride?mix(sign*33,sign*16+(run?-44:-34)*cos(cycle),pace):sign*33+2*breath;
      let wy=-60-(stride?mix(6,(run?18:8)*(1+cos(cycle)**2),pace):6);
      wx+=air*sign*34+seat*26+(near?strap*28:0);
      wy-=air*60+(near?strap*42:0);
      let palm='fist';
      let twist:number|undefined;
      if(!near){
        if(wave){wx=69+7*sin(2*a);wy=-144+3*breath;twist=185+23*sin(2*a);palm='wave'}
        if(point){wx=78;wy=-119+2*breath;twist=-106+2*breath;palm='point'}
        if(kit && kit!=='cap' && kit!=='goggles'){
          wx=kit==='trophy'?64:55;
          wy=kit==='trophy'?-119:kit==='pin'?-121:kit==='pencil'?-99+6*breath:-91;
          twist=-100;
        }
        if(coffee){
          const gripX=mix(74,59,sip)+setDown*30, gripY=mix(-91,-132,sip)+setDown*22;
          wx=gripX;wy=gripY+8;twist=182-12*sip;palm='coffee';
          transform(cup,translate(gripX,gripY)+rotate(-12*sip));
        }
      }
      const [ex,ey]=joint(shoulder,[wx,wy],32,-1);
      const sleeve=`M${shoulder} L${ex} ${ey} L${wx} ${wy}`;
      l.sleeve.forEach(path=>path.setAttribute('d',sleeve));
      transform(l.hand,translate(wx,wy)+rotate(twist??(atan2(wy-ey,wx-ex)*degrees-90)));
      for(const hand of l.palms)hand.style.display=hand.dataset.palm===palm?'':'none';
    }
    previousLegs=legs;
    if(!coffee)return;
    steam.setAttribute('opacity',String(1-sip));
    steam.setAttribute('transform',translate(0,-3*breath));
  }

}
