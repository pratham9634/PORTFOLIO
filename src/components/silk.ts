import { Mesh, Plane, Program, Renderer, Texture } from 'ogl';

const vertex = `
attribute vec3 position;
attribute vec2 uv;
attribute float ripple;
uniform float lift;
uniform vec2 pull;
uniform vec2 grip;
varying vec2 vUv;
varying float light;
void main() {
  vec2 p = vec2(uv.x, 1. - uv.y);
  float x = p.x, y = p.y;
  // As the fabric gathers, the hem wraps over the inked face of the print.
  float gathered = smoothstep(.62, .98, lift);
  vUv = vec2(uv.x, 1. - y * mix(1., .105, gathered));
  float freeEdge = smoothstep(0., .92, y);
  float slack = sin((x-.14)*4.36);
  float distanceToGrip = distance(p,grip);
  float tug = exp(-4.0*distanceToGrip*distanceToGrip)*smoothstep(0.,.22,y);
  float fold = x*26. + sin(x*12.+y*3.) + y*2. + ripple*4.;
  float strength = .024 + .10*abs(slack) + .38*length(pull) + .12*lift;
  float pleat = y*25.133 + sin(3.14159*y)*(slack*1.4 + ripple*3.);
  float z = strength*.12*sin(fold)+ripple*.12 + lift*.046*sin(pleat);
  p.x += pull.x*(.46*freeEdge+.54*tug) + freeEdge*(z*.36 + .006*sin(y*6.))*(1.-gathered);
  p.y += pull.y*(.36*freeEdge+.64*tug) + .027*slack*slack + ripple*.065;
  float tuck = lift * (1.-gathered);
  p.y = p.y*(1.-.912*lift) + (.004*lift+.042*tuck)*sin(pleat)*freeEdge;
  p.y += .023*gathered*slack*slack;
  light = 1. + strength*(.52*cos(fold) - .23*sin(2.*fold)) +
          .19*lift*cos(pleat) + ripple*.18;
  gl_Position = vec4((p.x-.5)/.76,(.5-p.y)/.76,-z,1.);
}`;
const fragment = `
precision mediump float;
uniform sampler2D art;
varying vec2 vUv;
varying float light;
void main() {
  vec3 color = texture2D(art,vUv).rgb;
  gl_FragColor = vec4(color*light + max(light-1.,0.)*.15,1.);
}`;

export function mountSilk(canvas: HTMLCanvasElement, poster: HTMLCanvasElement) {
  const size = Math.min(1120, Math.round(poster.clientWidth * 1.52 * Math.min(devicePixelRatio, 1.65)));
  const renderer = new Renderer({canvas, width:size, height:size, alpha:true, antialias:true});
  const { gl } = renderer;
  const texture = new Texture(gl, {image:poster, generateMipmaps:false, minFilter:gl.LINEAR});
  const n = 48, stride = n+1;
  const wave = new Float32Array(stride*stride);
  const speed = new Float32Array(wave.length);
  const geometry = new Plane(gl, {widthSegments:n, heightSegments:n,
    attributes:{ripple:{size:1,data:wave,usage:gl.DYNAMIC_DRAW}}});
  const grip = [.5,.75], pull = [0,0];
  const uniforms = {art:{value:texture},lift:{value:0},grip:{value:grip},pull:{value:pull}};
  const program = new Program(gl,{vertex,fragment,uniforms,cullFace:null});
  const mesh = new Mesh(gl,{geometry,program});
  let targetX=0, targetY=0, targetLift=0;
  let vx=0, vy=0, vl=0, frame=0, last=0, remaining=0;

  // Fixed time steps keep fabric tension independent of the monitor refresh rate.
  function step() {
    vx = .81*vx + .057*(targetX-pull[0]);
    vy = .81*vy + .057*(targetY-pull[1]);
    vl = .83*vl + .019*(targetLift-uniforms.lift.value);
    pull[0]+=vx;
    pull[1]+=vy;
    uniforms.lift.value+=vl;
    // Neighbor springs transmit the grab impulse. The upper seam stays pinned.
    for(let row=1;row<=n;row++) {
      for(let col=0;col<=n;col++) {
        const i=row*stride+col;
        const neighbors=wave[i-stride]+wave[row===n?i:i+stride]
          +wave[col===0?i:i-1]+wave[col===n?i:i+1];
        const dx=col/n-grip[0], dy=row/n-grip[1];
        const force=Math.max(0,1-14*(dx*dx+dy*dy))*(vy+vx+vl)*.5;
        speed[i]=.943*speed[i]+.16*(neighbors-4*wave[i])-.022*wave[i]+force;
      }
    }
    for(let i=stride;i<wave.length;i++) wave[i]+=speed[i];
  }

  function draw() {
    geometry.attributes.ripple.needsUpdate=true;
    renderer.render({scene:mesh});
  }
  function tick(time:number) {
    remaining+=Math.min(48,time-last);
    last=time;
    while(remaining>=1000/120) {
      step();
      remaining-=1000/120;
    }
    const energy=Math.abs(targetX-pull[0])+Math.abs(targetY-pull[1])+
      Math.abs(targetLift-uniforms.lift.value)+Math.abs(vx)+Math.abs(vy)+Math.abs(vl);
    if(energy<.0004 && !wave.some(v=>Math.abs(v)>.002)) {
      frame=0;
      wave.fill(0);
      speed.fill(0);
      vx=vy=vl=0;
      pull[0]=targetX;
      pull[1]=targetY;
      uniforms.lift.value=targetLift;
    } else frame=requestAnimationFrame(tick);
    draw();
  }
  draw();
  return {
    move(x:number,y:number,lift:number,u?:number,v?:number) {
      targetX=x;
      targetY=y;
      targetLift=lift;
      if(u!==undefined && v!==undefined) {grip[0]=u;grip[1]=v}
      if(!frame) {
        last=performance.now();
        frame=requestAnimationFrame(tick);
      }
    },
    destroy() {
      cancelAnimationFrame(frame);
      geometry.remove();
      program.remove();
      gl.deleteTexture(texture.texture);
    }
  };
}

