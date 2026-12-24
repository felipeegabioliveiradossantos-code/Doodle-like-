import { GameEngine, type Enemy } from './engine';
import { sawStats } from './rules';
const ink='#30302d';
function line(c:CanvasRenderingContext2D,points:number[][],color=ink,width=2){c.strokeStyle=color;c.lineWidth=width;c.beginPath();points.forEach((p,i)=>{if(i===0)c.moveTo(p[0]??0,p[1]??0);else c.lineTo(p[0]??0,p[1]??0);});c.stroke();}
function circle(c:CanvasRenderingContext2D,x:number,y:number,r:number,fill:string,stroke=ink){c.fillStyle=fill;c.strokeStyle=stroke;c.lineWidth=2;c.beginPath();c.ellipse(x,y,r,r*.96,.08,0,Math.PI*2);c.fill();c.stroke();}
function eyes(c:CanvasRenderingContext2D,x:number,y:number,size=1){c.fillStyle=ink;c.beginPath();c.ellipse(x-5*size,y,1.8*size,3*size,0,0,7);c.ellipse(x+5*size,y,1.8*size,3*size,0,0,7);c.fill();}
export function drawStickman(c:CanvasRenderingContext2D,x:number,y:number,t:number,weapon=0,face=0,slash=0,hurt=false,skin='pencil-hero'){
 const palette:Record<string,{body:string;accent:string}>={'pencil-hero':{body:'#faf8eb',accent:'#8b795f'},'blue-ink':{body:'#d9eaf2',accent:'#4c8fb8'},'golden-doodle':{body:'#fff0bf',accent:'#c4912f'},'night-sketch':{body:'#dcd6ed',accent:'#7869a8'}};const colors=palette[skin]??palette['pencil-hero'];
 c.save();c.translate(x,y);c.lineCap='round';c.lineJoin='round';c.globalAlpha=hurt?.55:1;
 const step=Math.sin(t)*6;circle(c,0,-20,10,colors.body);line(c,[[-8,-8],[8,-8]],colors.accent,3);line(c,[[0,-10],[-1,10]],ink,3);line(c,[[-1,9],[-10+step,25]],ink,3);line(c,[[-1,9],[10-step,25]],ink,3);line(c,[[0,-4],[-12,7],[-18,2]],ink,3);line(c,[[0,-5],[12,5],[20,0]],ink,3);
 c.save();c.translate(17,1);c.rotate(face + (slash>0?-.6: -.8));
 if(weapon===0){line(c,[[0,0],[35,0],[30,-5],[5,-5],[0,0]],'#525861',2);line(c,[[4,-10],[4,5]],ink,3);line(c,[[-5,-2],[4,-2]],'#a5794b',4);}
 else if(weapon===1){line(c,[[-5,0],[32,0]],'#9c744b',5);c.fillStyle='#b9bcc1';c.beginPath();c.moveTo(20,-4);c.lineTo(18,-19);c.quadraticCurveTo(42,-20,39,7);c.lineTo(24,4);c.closePath();c.fill();c.stroke();}
 else{c.fillStyle='#dd9f43';c.fillRect(-6,-7,19,14);c.strokeRect(-6,-7,19,14);c.fillStyle='#bdbeb4';c.beginPath();c.roundRect(9,-5,32,10,5);c.fill();c.stroke();for(let i=12;i<39;i+=5){line(c,[[i,-7],[i+2,-4]],ink,1.5);line(c,[[i,7],[i+2,4]],ink,1.5);}}
 c.restore();if(slash>0){c.save();c.rotate(face);c.strokeStyle='#c69d37';c.lineWidth=6;c.beginPath();c.arc(0,0,55,-1.2,1.2);c.stroke();c.strokeStyle='#e6d088';c.lineWidth=2;c.beginPath();c.arc(0,0,64,-1,1);c.stroke();c.restore();}c.restore();
}
export function drawEnemy(c:CanvasRenderingContext2D,e:Enemy,t:number){
 c.save();c.translate(e.x,e.y);c.lineCap='round';c.lineJoin='round';const bounce=Math.sin(t*5+e.id)*2;c.translate(0,bounce);c.globalAlpha=e.hit>0?.58:1;
 if(e.kind==='centipede'){
  for(let i=5;i>=0;i--){const x=i*17,y=Math.sin(t*2+i)*8;line(c,[[x-4,y-8],[x-11,y-21],[x-17,y-17]],'#726047',2);line(c,[[x-4,y+8],[x-10,y+23],[x-17,y+19]],'#726047',2);circle(c,x,y,16,i===0?'#c99763':'#e0bb80','#776344');}eyes(c,0,-3);line(c,[[-8,-13],[-18,-27],[-25,-25]],ink);line(c,[[4,-15],[5,-30],[12,-32]],ink);
 }else if(e.kind==='slime'){
  const r=e.r;c.fillStyle=e.generation===0?'#b9cfa0':e.generation===1?'#cbd9ad':'#deebbb';c.strokeStyle='#607943';c.lineWidth=2.5;c.beginPath();c.moveTo(-r,r*.6);c.bezierCurveTo(-r*1.2,-r,-r*.1,-r*1.3,0,-r*.6);c.bezierCurveTo(r*.9,-r*1.5,r*1.1,0,r,r*.6);c.quadraticCurveTo(0,r*.9,-r,r*.6);c.fill();c.stroke();eyes(c,0,0,r/22);line(c,[[-r*.2,r*.25],[0,r*.3],[r*.2,r*.2]],'#607943');
 }else if(e.kind==='charger'){
  c.fillStyle='#d59a68';c.strokeStyle='#82583e';c.lineWidth=2.5;c.beginPath();c.moveTo(-e.r,-e.r*.4);c.lineTo(-e.r*.65,-e.r);c.lineTo(-e.r*.1,-e.r*.7);c.lineTo(e.r*.55,-e.r*1.1);c.lineTo(e.r,-e.r*.2);c.lineTo(e.r*.75,e.r*.8);c.lineTo(-e.r*.8,e.r*.8);c.closePath();c.fill();c.stroke();circle(c,0,-2,5,'#fff0c4','#82583e');line(c,[[-e.r*.5,e.r*.7],[-e.r*.8,e.r+9]],'#82583e',3);line(c,[[e.r*.5,e.r*.7],[e.r*.8,e.r+9]],'#82583e',3);
 }else if(e.kind==='wisp'){
  c.globalAlpha=.78;c.fillStyle='#8dbbc0';c.strokeStyle='#477e88';c.lineWidth=2.5;c.beginPath();c.moveTo(-e.r,e.r*.7);c.quadraticCurveTo(-e.r*1.5,-e.r*.6,0,-e.r);c.quadraticCurveTo(e.r*1.4,-e.r*.8,e.r,e.r*.7);c.lineTo(e.r*.45,e.r*.3);c.lineTo(0,e.r*.8);c.lineTo(-e.r*.5,e.r*.3);c.closePath();c.fill();c.stroke();eyes(c,0,-2,.8);c.globalAlpha=1;
 }else if(e.kind==='plant'){
  line(c,[[0,17],[0,-5]],'#577044',5);c.fillStyle='#a9bd83';c.strokeStyle='#577044';c.beginPath();c.ellipse(-10,10,12,6,.5,0,7);c.ellipse(10,3,12,6,-.5,0,7);c.fill();c.stroke();circle(c,0,-15,15,'#ddd5ad','#76688e');circle(c,0,-15,6,'#9d81b0','#76688e');for(let i=0;i<5;i++){const a=i*1.25;line(c,[[Math.cos(a)*16,-15+Math.sin(a)*16],[Math.cos(a)*21,-15+Math.sin(a)*21]],'#76688e');}
 }else if(e.kind==='healer'){
  c.strokeStyle='#6da47b';c.lineWidth=3;c.beginPath();c.arc(0,0,e.r+7,0,Math.PI*2);c.stroke();circle(c,0,0,e.r,'#a7c99b','#5c8a62');eyes(c,0,-2,.9);line(c,[[-5,7],[5,7]],'#5c8a62',2);
 }else if(e.kind==='mimic'){
  c.fillStyle='#a77a53';c.strokeStyle='#5d4737';c.lineWidth=2.5;c.beginPath();c.roundRect(-e.r,-e.r*.3,e.r*2,e.r*1.25,5);c.fill();c.stroke();c.fillStyle='#d9b36d';c.fillRect(-e.r+3,-e.r*.3+5,e.r*2-6,4);eyes(c,0,1,.8);line(c,[[-8,9],[-4,14],[0,9],[4,14],[8,9]],'#fff1c9',2);
 }else{
  const fast=e.kind==='fast',r=e.r;c.fillStyle=fast?'#e4b2a0':'#bab2d2';c.strokeStyle=fast?'#9b6057':'#776487';c.lineWidth=2.2;c.beginPath();for(let i=0;i<=16;i++){const a=i/16*Math.PI*2,rr=r*(i%2===0?1.1:.85);if(i===0)c.moveTo(Math.cos(a)*rr,Math.sin(a)*rr);else c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);}c.fill();c.stroke();eyes(c,0,-2,fast?.7:1);line(c,[[-5,6],[0,3],[5,6]],ink,1.5);line(c,[[-7,r-2],[-10+Math.sin(t*8)*3,r+9]],ink);line(c,[[7,r-2],[11-Math.sin(t*8)*3,r+9]],ink);if(fast){line(c,[[-r-10,-1],[-r-3,-1]],'#ad7a67',1.5);line(c,[[-r-13,5],[-r-4,5]],'#ad7a67',1.5);}
 }
 if(e.evolved||(e.special>0&&(e.kind==='centipede'||e.kind==='slime'))){c.strokeStyle=e.evolved?'#d48d58':'#e4b65b';c.lineWidth=2;c.setLineDash([4,4]);c.beginPath();c.arc(0,0,e.r+7,0,Math.PI*2);c.stroke();c.setLineDash([]);}if(e.bleed>0){circle(c,e.r+4,0,3,'#c24c4c','#c24c4c');}c.restore();
 if(e.hp<e.max&&e.kind!=='centipede'&&e.kind!=='slime'){c.fillStyle='#d9d6c8';c.fillRect(e.x-15,e.y-e.r-12,30,3);c.fillStyle='#a46a82';c.fillRect(e.x-15,e.y-e.r-12,30*Math.max(0,e.hp/e.max),3);}
}
export function drawGame(c:CanvasRenderingContext2D,g:GameEngine){
 const w=g.width,h=g.height;c.clearRect(0,0,w,h);const palettes=[['#faf8ed','#bed0df','#dfaaa1'],['#f5f0df','#b9c9b4','#d9a69d'],['#edf3f0','#b7c9d2','#d9a69d'],['#f4eee5','#d1c2ad','#d9a69d']];const palette=palettes[(g.wave-1)%palettes.length]||palettes[0];c.fillStyle=palette[0];c.fillRect(0,0,w,h);
 c.strokeStyle=palette[1];c.lineWidth=.7;for(let y=20;y<h;y+=30){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();}c.strokeStyle=palette[2];c.beginPath();c.moveTo(43,0);c.lineTo(43,h);c.stroke();
 // Subtle fibers and pencil notes are deterministic, never noisy per frame.
 c.fillStyle='#b7aa89';c.globalAlpha=.12;for(let i=0;i<300;i++)c.fillRect((i*173)%w,(i*89)%h,1,1);c.globalAlpha=1;
 c.save();c.font='18px "Patrick Hand", cursive';c.fillStyle='#aaa493';c.translate(w-90,h-60);c.rotate(-.1);c.fillText('não desista!',-40,0);c.restore();
 c.strokeStyle='#d1cbb9';c.lineWidth=1.5;c.beginPath();c.arc(90,h-90,20,.2,5.8);c.stroke();line(c,[[85,h-80],[95,h-80]],'#d1cbb9');
 c.save();c.globalAlpha=.25;c.strokeStyle='#8d8a78';c.lineWidth=2;c.setLineDash([3,5]);const theme=(g.wave-1)%4;if(theme===0){for(let i=0;i<5;i++){const x=95+i*145;c.beginPath();c.arc(x,h-48,13,Math.PI,0);c.stroke();line(c,[[x-13,h-48],[x-13,h-34],[x+13,h-34],[x+13,h-48]],'#8d8a78',1.5);}}else if(theme===1){for(let i=0;i<6;i++){const x=80+i*145;c.beginPath();c.moveTo(x,h-30);c.lineTo(x-14,h-75);c.lineTo(x+13,h-75);c.closePath();c.stroke();}}else if(theme===2){for(let i=0;i<6;i++){const x=70+i*150,y=65+(i%2)*24;c.beginPath();c.arc(x,y,10,0,Math.PI*2);c.stroke();c.beginPath();c.moveTo(x-16,y);c.lineTo(x+16,y);c.moveTo(x,y-16);c.lineTo(x,y+16);c.stroke();}}else{for(let i=0;i<5;i++){const x=95+i*160;c.beginPath();c.moveTo(x,h-30);c.lineTo(x,h-100);c.moveTo(x-12,h-80);c.lineTo(x,h-95);c.lineTo(x+12,h-80);c.stroke();}}c.setLineDash([]);c.restore();
 for(const t of g.traps){c.save();c.translate(t.x,t.y);c.strokeStyle=t.trigger?'#b14d4d':'#8e7d69';c.lineWidth=2;c.beginPath();c.ellipse(0,0,15,9,0,0,7);c.stroke();for(let i=-10;i<=10;i+=5){line(c,[[i,-8],[i+2,-3],[i+4,-8]],'#8e7d69',1.5);line(c,[[i,8],[i+2,3],[i+4,8]],'#8e7d69',1.5);}c.restore();}
 for(const gem of g.gems){c.save();c.translate(gem.x,gem.y+Math.sin(g.time*4)*2);c.shadowColor='#78d3d0';c.shadowBlur=9;c.fillStyle='#82c4c4';c.strokeStyle='#3f8f9c';c.lineWidth=1.5;c.beginPath();c.moveTo(0,-8);c.lineTo(6,0);c.lineTo(0,8);c.lineTo(-6,0);c.closePath();c.fill();c.stroke();c.restore();}
 for(const p of g.projectiles){const color=p.kind==='ink'?'#8a75b6':'#a4be6a',edge=p.kind==='ink'?'#5d4c8b':'#607e35';circle(c,p.x,p.y,p.kind==='ink'?7:6,color,edge);line(c,[[p.x-p.vx*.07,p.y-p.vy*.07],[p.x,p.y]],p.kind==='ink'?'#c3a9e0':'#b5c98b',3);}
 const ordered=[...g.enemies].sort((a,b)=>a.y-b.y);for(const e of ordered)drawEnemy(c,e,g.time);
 const saw=sawStats(g.levels.saws);if(g.levels.saws>0&&(saw.permanent||g.time%3<2)){c.save();c.translate(g.x,g.y);c.strokeStyle='#a2a7ac';c.globalAlpha=.25;c.setLineDash([4,6]);c.beginPath();c.arc(0,0,saw.radius,0,7);c.stroke();c.setLineDash([]);c.globalAlpha=1;for(let i=0;i<3;i++){const a=g.time*3+i*2.094,x=Math.cos(a)*saw.radius,y=Math.sin(a)*saw.radius;c.save();c.translate(x,y);c.rotate(g.time*9);c.fillStyle='#b7bec0';c.strokeStyle='#586669';c.beginPath();for(let n=0;n<24;n++){const angle=n/24*Math.PI*2,r=n%2?9:15;if(n===0)c.moveTo(Math.cos(angle)*r,Math.sin(angle)*r);else c.lineTo(Math.cos(angle)*r,Math.sin(angle)*r);}c.closePath();c.fill();c.stroke();circle(c,0,0,3,'#faf8ed');c.restore();}c.restore();}
 drawStickman(c,g.x,g.y,g.walk,g.levels.weapon,g.facing,g.slash,g.invincible>0&&Math.sin(g.time*30)>0,g.skin);
 for(const p of g.particles){c.globalAlpha=Math.max(0,p.life*2);c.fillStyle=p.color;if(p.text){c.font='bold 17px "Patrick Hand", cursive';c.fillText(p.text,p.x,p.y-20);}else{c.beginPath();c.arc(p.x,p.y,2,0,7);c.fill();}}c.globalAlpha=1;
}