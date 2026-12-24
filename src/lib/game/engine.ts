import { canSpawnBoss, damageValue, freshLevels, healValue, offerCards, sawStats, shieldValue, slimeChildren, trapStats, type CardId, type Levels } from './rules';
export type Mode = 'playing'|'cards'|'warning'|'stage'|'dead'|'paused';
export type Kind = 'common'|'fast'|'plant'|'charger'|'wisp'|'centipede'|'slime';
export interface Enemy { id:number;x:number;y:number;hp:number;max:number;r:number;kind:Kind;generation:number;hit:number;stun:number;bleed:number;shoot:number;special:number; }
export interface Dot {x:number;y:number;value:number;}
export interface Particle {x:number;y:number;vx:number;vy:number;life:number;color:string;text:string;}
export interface Projectile {x:number;y:number;vx:number;vy:number;life:number;kind?:'seed'|'ink';}
export interface Trap {x:number;y:number;life:number;trigger:number;}
export interface Snapshot {mode:Mode;hp:number;maxHp:number;xp:number;need:number;level:number;wave:number;kills:number;remaining:number;total:number;time:number;levels:Levels;offers:CardId[];bossHp:number;bossMax:number;bossName:string;objectiveType:'collect'|'defeat'|'survive';objectiveTitle:string;objectiveProgress:number;objectiveTarget:number;objectiveDone:boolean;}
export class GameEngine {
 width=900; height=660; x=450; y=330; hp=100; maxHp=100; xp=0; need=12; level=1; wave=1; kills=0; time=0; mode:Mode='playing';
 levels=freshLevels(); offers:CardId[]=[]; enemies:Enemy[]=[]; gems:Dot[]=[]; particles:Particle[]=[]; projectiles:Projectile[]=[]; traps:Trap[]=[];
 pending=0; total=0; spawnedBoss=false; timer=0; spawnTimer=0; attackTimer=0; slash=0; facing=0; invincible=0; trapTimer=2; walk=0; nextId=1;
 moveSpeed=160;gemMagnetRange=90;gemMagnetSpeed=220;input={x:0,y:0}; objectiveType:'collect'|'defeat'|'survive'='collect';objectiveProgress=0;objectiveTarget=3;objectiveDone=false;onSound:(name:string)=>void=()=>{};
 constructor(purchases:string[]=[]){if(purchases.includes('reinforced-paper')){this.maxHp+=15;this.hp=this.maxHp;}if(purchases.includes('ink-magnet'))this.gemMagnetRange=125;if(purchases.includes('quick-sketch'))this.moveSpeed=178;this.beginWave();}
 beginWave(){this.pending=10+(this.wave-1)*5;this.total=this.pending;this.spawnTimer=.3;this.spawnedBoss=false;this.mode='playing';this.projectiles=[];this.timer=0;this.objectiveType=(['collect','defeat','survive'][(this.wave-1)%3]??'collect') as 'collect'|'defeat'|'survive';this.objectiveProgress=0;this.objectiveTarget=this.objectiveType==='collect'?3:this.objectiveType==='defeat'?8:35;this.objectiveDone=false;}
 spawn(kind:Kind,x?:number,y?:number,generation=0){
  const angle=Math.random()*Math.PI*2;
  const radius=Math.min(this.width,this.height)*.46;
  const px=x ?? Math.max(30,Math.min(this.width-30,this.x+Math.cos(angle)*radius));
  const py=y ?? Math.max(30,Math.min(this.height-30,this.y+Math.sin(angle)*radius));
  const scale=1+(this.wave-1)*.15;
  const max=(kind==='centipede'?340:kind==='slime'?[380,90,30][generation]??30:kind==='plant'?35:kind==='charger'?42:kind==='wisp'?24:kind==='fast'?15:25)*scale;
  const r=kind==='centipede'?40:kind==='slime'?[52,28,15][generation]??15:kind==='fast'?11:kind==='plant'?20:kind==='charger'?19:kind==='wisp'?14:17;
  this.enemies.push({id:this.nextId++,x:px,y:py,hp:max,max,r,kind,generation,hit:0,stun:0,bleed:0,shoot:kind==='wisp'?1.8:kind==='charger'?1.2:1.6,special:0});
 }
 snapshot():Snapshot {const bosses=this.enemies.filter(e=>e.kind==='centipede'||e.kind==='slime');return {mode:this.mode,hp:Math.ceil(this.hp),maxHp:this.maxHp,xp:this.xp,need:this.need,level:this.level,wave:this.wave,kills:this.kills,remaining:this.enemies.length+this.pending,total:this.total,time:this.time,levels:{...this.levels},offers:[...this.offers],bossHp:Math.ceil(bosses.reduce((s,e)=>s+e.hp,0)),bossMax:bosses.reduce((s,e)=>s+e.max,0),bossName:this.wave%2===1?'CENTOPEIA GIGANTE':'SLIME GIGANTESCA',objectiveType:this.objectiveType,objectiveTitle:this.objectiveType==='collect'?'Colete 3 cristais':this.objectiveType==='defeat'?'Apague 8 inimigos':'Sobreviva por 35 segundos',objectiveProgress:this.objectiveProgress,objectiveTarget:this.objectiveTarget,objectiveDone:this.objectiveDone};}
 choose(id:CardId){if(this.mode!=='cards'||!this.offers.includes(id))return;if(id==='heal')this.hp=healValue(this.hp,this.maxHp);else this.levels[id]++;this.offers=[];this.mode='playing';this.onSound('card');this.checkLevel();}
 checkLevel(){if(this.mode!=='playing'||this.xp<this.need)return;this.xp-=this.need;this.level++;this.need=12+this.level*5;this.offers=offerCards(this.levels,this.hp,this.maxHp);if(this.offers.length)this.mode='cards';else this.hp=healValue(this.hp,this.maxHp);}
 burst(x:number,y:number,color:string,text=''){for(let i=0;i<7;i++)this.particles.push({x,y,vx:(Math.random()-.5)*110,vy:(Math.random()-.5)*110,life:.5,color,text:i===0?text:''});}
 hitEnemy(e:Enemy,amount:number){e.hp-=amount;e.hit=.16;}
 hurt(amount:number){if(this.invincible>0||this.mode!=='playing')return;this.hp=Math.max(0,this.hp-amount*(1-shieldValue(this.levels)));this.invincible=1;this.burst(this.x,this.y,'#c24c4c',`-${Math.round(amount*(1-shieldValue(this.levels)))}`);this.onSound('hurt');if(this.hp<=0)this.mode='dead';}
 kill(e:Enemy){this.kills++;if(this.objectiveType==='defeat'&&!this.objectiveDone)this.objectiveProgress=Math.min(this.objectiveTarget,this.objectiveProgress+1);this.burst(e.x,e.y,e.kind==='slime'?'#839b59':'#636077');this.gems.push({x:e.x,y:e.y,value:e.kind==='centipede'?18:e.kind==='slime'?8:4});if(e.kind==='slime'){for(let i=0;i<slimeChildren(e.generation);i++){const a=i*Math.PI*2/3;this.spawn('slime',e.x+Math.cos(a)*28,e.y+Math.sin(a)*28,e.generation+1);}}}
 update(dt:number){
  if(this.mode==='warning'){this.timer+=dt;if(this.timer>=2.4){this.spawn(this.wave%2===1?'centipede':'slime');this.spawnedBoss=true;this.mode='playing';}return;}
  if(this.mode!=='playing')return;
  this.time+=dt;if(this.objectiveType==='survive'&&!this.objectiveDone)this.objectiveProgress=Math.min(this.objectiveTarget,this.objectiveProgress+dt);this.invincible=Math.max(0,this.invincible-dt);this.attackTimer-=dt;this.slash=Math.max(0,this.slash-dt);this.walk+=dt*(Math.hypot(this.input.x,this.input.y)>.1?13:2);
  const len=Math.hypot(this.input.x,this.input.y);if(len>.08){this.x=Math.max(24,Math.min(this.width-24,this.x+this.input.x/Math.max(1,len)*this.moveSpeed*dt));this.y=Math.max(35,Math.min(this.height-25,this.y+this.input.y/Math.max(1,len)*this.moveSpeed*dt));this.facing=Math.atan2(this.input.y,this.input.x);}
  this.spawnTimer-=dt;if(this.pending>0 && this.spawnTimer<=0){const index=this.total-this.pending;this.spawn(this.wave>=3&&index%6===0?'wisp':this.wave>=3&&index%6===3?'charger':this.wave>=2&&index%4===0?'plant':index%4===2?'fast':'common');this.pending--;this.spawnTimer=this.wave===1?1: .7;}
  const nearest=this.enemies.reduce<Enemy|undefined>((best,e)=>Math.hypot(e.x-this.x,e.y-this.y)<Math.hypot((best?.x??Infinity)-this.x,(best?.y??Infinity)-this.y)?e:best,undefined);
  if(nearest && Math.hypot(nearest.x-this.x,nearest.y-this.y)<nearest.r+66 && this.attackTimer<=0){this.facing=Math.atan2(nearest.y-this.y,nearest.x-this.x);this.slash=.23;this.attackTimer=this.levels.weapon===2?.24:.44;this.onSound('sword');for(const e of this.enemies){const a=Math.atan2(e.y-this.y,e.x-this.x);const diff=Math.atan2(Math.sin(a-this.facing),Math.cos(a-this.facing));if(Math.abs(diff)<1.3&&Math.hypot(e.x-this.x,e.y-this.y)<e.r+70){this.hitEnemy(e,damageValue(this.levels));const d=Math.hypot(e.x-this.x,e.y-this.y)||1;e.x+=(e.x-this.x)/d*9;e.y+=(e.y-this.y)/d*9;}}}
  const saw=sawStats(this.levels.saws);const sawActive=this.levels.saws>0&&(saw.permanent||this.time%3<2);
  this.trapTimer-=dt;if(this.levels.traps>0&&this.trapTimer<=0){const a=Math.random()*Math.PI*2;this.traps.push({x:Math.max(24,Math.min(this.width-24,this.x+Math.cos(a)*52)),y:Math.max(24,Math.min(this.height-24,this.y+Math.sin(a)*52)),life:18,trigger:0});this.trapTimer=3.5;}
  for(const e of this.enemies){
   e.hit=Math.max(0,e.hit-dt);e.stun=Math.max(0,e.stun-dt);if(e.bleed>0){e.bleed-=dt;this.hitEnemy(e,5*dt);}
   const dx=this.x-e.x,dy=this.y-e.y,d=Math.hypot(dx,dy)||1;
   let speed=e.kind==='centipede'?25:e.kind==='slime'?34:e.kind==='fast'?94:e.kind==='plant'?24:e.kind==='charger'?28:e.kind==='wisp'?42:49;
   if(e.kind==='charger'){e.shoot-=dt;if(e.shoot<=0){e.special=.48;e.shoot=2.7;}e.special=Math.max(0,e.special-dt);if(e.special>0)speed=220;}
   if(e.kind==='wisp'){if(d<190){speed=-58;}else if(d>270){speed=54;}e.shoot-=dt;if(e.shoot<=0){this.projectiles.push({x:e.x,y:e.y,vx:dx/d*108,vy:dy/d*108,life:6,kind:'ink'});e.shoot=2.1;}}
   if(e.stun<=0&&(e.kind!=='plant'||d>240)){e.x+=dx/d*speed*dt;e.y+=dy/d*speed*dt;}
   if(e.kind==='plant'){e.shoot-=dt;if(e.shoot<=0){this.projectiles.push({x:e.x,y:e.y,vx:dx/d*120,vy:dy/d*120,life:5,kind:'seed'});e.shoot=2.5;}}
   if(sawActive&&d<e.r+saw.radius)this.hitEnemy(e,saw.dps*dt);
   for(const t of this.traps){if(t.trigger===0&&Math.hypot(e.x-t.x,e.y-t.y)<e.r+13){const stats=trapStats(this.levels.traps);this.hitEnemy(e,stats.damage);e.stun=stats.stun;e.bleed=stats.bleed;t.trigger=.45;t.life=.45;this.burst(t.x,t.y,'#af6d4b','CLAC!');}}
   if(e.hp>0&&d<e.r+13)this.hurt(e.kind==='centipede'||e.kind==='slime'?20:10);
  }
  const defeated=this.enemies.filter(e=>e.hp<=0);this.enemies=this.enemies.filter(e=>e.hp>0);for(const e of defeated)this.kill(e);
  for(const p of this.projectiles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;if(Math.hypot(p.x-this.x,p.y-this.y)<18){this.hurt(12);p.life=0;}}this.projectiles=this.projectiles.filter(p=>p.life>0);
  for(const g of this.gems){const d=Math.hypot(g.x-this.x,g.y-this.y);if(d<this.gemMagnetRange&&d>15){g.x+=(this.x-g.x)/d*this.gemMagnetSpeed*dt;g.y+=(this.y-g.y)/d*this.gemMagnetSpeed*dt;}if(d<19){this.xp+=g.value;if(this.objectiveType==='collect'&&!this.objectiveDone)this.objectiveProgress=Math.min(this.objectiveTarget,this.objectiveProgress+1);g.value=0;this.burst(this.x,this.y,'#39899a','+XP');this.onSound('gem');}}this.gems=this.gems.filter(g=>g.value>0);
  for(const p of this.particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;}this.particles=this.particles.filter(p=>p.life>0);for(const t of this.traps)t.life-=dt;this.traps=this.traps.filter(t=>t.life>0);
  if(!this.objectiveDone&&this.objectiveProgress>=this.objectiveTarget){this.objectiveDone=true;this.hp=Math.min(this.maxHp,this.hp+12);this.xp+=8;this.burst(this.x,this.y,'#b28b3d','OBJETIVO!');this.onSound('card');}
  this.checkLevel();
  if(this.mode==='playing'&&canSpawnBoss(this.enemies.length,this.pending)){if(!this.spawnedBoss){this.mode='warning';this.timer=0;this.onSound('boss');}else{this.mode='stage';this.projectiles=[];this.hp=Math.min(this.maxHp,this.hp+20);this.onSound('card');}}
 }
 nextWave(){if(this.mode!=='stage')return;this.wave++;this.beginWave();this.checkLevel();}
}