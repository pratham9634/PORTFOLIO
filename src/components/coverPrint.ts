// The static poster doubles as the texture for the moving fabric.
export function paintPrint(canvas: HTMLCanvasElement, walker: HTMLImageElement) {
  const c = canvas.getContext('2d');
  if (!c) return;
  let seed = 27;
  const random = () => ((seed = seed * 16807 % 2147483647) / 2147483647);
  const paper = '#fff5d9';
  const ink = '#163c33';
  c.fillStyle = paper;
  c.fillRect(0, 0, 960, 960);
  c.strokeStyle = ink;
  c.lineWidth = 2;
  c.strokeRect(32,32,896,896);
  c.save();
  c.beginPath();
  c.rect(46,46,868,786);
  c.clip();
  const sky = c.createLinearGradient(0,46,0,780);
  sky.addColorStop(0,'#f5e8c6');
  sky.addColorStop(1,'#fff7dc');
  c.fillStyle = sky;
  c.fillRect(46,46,868,786);
  c.fillStyle = '#eda238';
  c.beginPath();
  c.arc(500,380,262,0,Math.PI*2);
  c.fill();
  c.strokeStyle = '#b96422';
  c.lineWidth = 1.5;
  c.beginPath();
  c.arc(500,380,277,0,Math.PI*2);
  c.stroke();

  // Broken ridgelines and pine silhouettes in layers of green ink.
  const ridge = (heights: number[], color: string, trees: number) => {
    c.fillStyle = color;
    const points: number[] = [];
    c.beginPath();
    c.moveTo(0,850);
    for (let x=0;x<960;x+=3) {
      const phase = x/960*(heights.length-1);
      const i = Math.floor(phase);
      const y = heights[i]+(heights[i+1]-heights[i])*(phase-i)
        + Math.sin(x*.056)*6 + Math.sin(x*.17)*3 + random()*6;
      points.push(y);
      c.lineTo(x,y);
    }
    c.lineTo(960,850);
    c.fill();
    if (!trees) return;
    for (let x=0;x<960;x+=3+random()*10) {
      const y = points[Math.floor(x/3)]+12;
      const h = (0.2+random())*trees*(.18+Math.abs(x-480)/440);
      c.beginPath();
      c.moveTo(x,y-h);
      for(let j=1;j<9;j++) {
        const w = j*h*.023;
        c.lineTo(x+w,y-h+j*h/8);
        c.lineTo(x+w*.32,y-h+j*h/8-3);
      }
      c.lineTo(x-h*.18,y);
      for(let j=7;j>0;j--) {
        c.lineTo(x-j*h*.009,y-h+j*h/8);
        c.lineTo(x-j*h*.022,y-h+j*h/8);
      }
      c.fill();
    }
  }
  ridge([364,292,408,365,480,542,450,320,380,250,342], '#c1c6a0',0);
  ridge([431,385,478,556,524,580,491,406,456,360], '#85a88b',34);
  ridge([435,535,592,644,690,576,554,478], '#497969',78);
  ridge([575,648,710,768,744,668,570], ink,145);
  c.fillStyle = paper;
  c.beginPath();
  c.ellipse(460,815,420,109,-.045,0,Math.PI*2);
  c.fill();
  // Preserve the white highlights of the original ink drawing against the mountains.
  c.globalCompositeOperation = 'multiply';
  c.drawImage(walker, 5, 125, 900, 704);
  c.globalCompositeOperation = 'source-over';
  c.fillStyle = ink;
  for(const [x,y,r] of [[144,196,19],[189,148,9],[800,234,15],[851,173,8],[264,286,9]]) {
    c.beginPath();
    c.moveTo(x,y-r*1.5);
    c.quadraticCurveTo(x,y,x+r,y);
    c.quadraticCurveTo(x,y,x,y+r*1.5);
    c.quadraticCurveTo(x,y,x-r,y);
    c.quadraticCurveTo(x,y,x,y-r*1.5);
    c.fill();
  }
  c.restore();
  c.fillStyle = ink;
  c.font = 'bold 24px monospace';
  c.fillText('FIG. 01',62,887);
  c.textAlign = 'right';
  c.fillText('PP / 26',898,887);
  c.textAlign = 'center';
  c.font = '700 48px "Caveat Variable", cursive';
  c.fillText('Always building.',480,894);
  const pixels = c.getImageData(0,0,960,960);
  for(let i=0;i<pixels.data.length;i+=4) {
    const grain = (random()-.5)*26 + (i%8 ? 2 : -2);
    for(let j=0;j<3;j++) pixels.data[i+j]+=grain;
  }
  c.putImageData(pixels,0,0);
}

