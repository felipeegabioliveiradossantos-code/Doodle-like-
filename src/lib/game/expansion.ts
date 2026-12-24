import type { GameEngine } from './engine';

export type AbilityId = 'chain' | 'fireball' | 'boomerang' | 'magnet' | 'summon';
export type Rarity = 'Comum' | 'Incomum' | 'Raro' | 'Épico' | 'Lendário';
export type BiomeId = 'paper-forest' | 'ink-caves' | 'crayon-desert' | 'star-library';
export type PanelId = 'abilities' | 'cards' | 'events' | 'maps' | 'bestiary' | 'achievements' | 'daily' | 'equipment' | 'skins' | 'training' | 'gallery';

export interface ExpansionSave {
  version: 1; coins: number; abilityLevels: Record<AbilityId, number>;
  foundMonsters: string[]; defeatedMonsters: string[]; achievements: string[];
  dailyKey: string; dailyTaskId: string; dailyProgress: number; dailyClaimed: boolean;
  streak: number; lastVisit: string; streakRewardKey: string; chestsOpened: number;
  legendaryWeapons: string[]; equipment: Record<string, string>; skins: string[];
  equippedSkin: string; unlockedBiomes: BiomeId[]; selectedBiome: BiomeId;
  cursedCards: string[]; totalRuns: number; totalKills: number; bestWave: number;
}
export const DEFAULT_EXPANSION: ExpansionSave = {
  version:1, coins:0, abilityLevels:{chain:0,fireball:0,boomerang:0,magnet:0,summon:0},
  foundMonsters:[], defeatedMonsters:[], achievements:[], dailyKey:'', dailyProgress:0,
  dailyTaskId:'daily-kills',dailyClaimed:false, streak:0, lastVisit:'', streakRewardKey:'', chestsOpened:0, legendaryWeapons:[],
  equipment:{}, skins:['pencil-hero'], equippedSkin:'pencil-hero',
  unlockedBiomes:['paper-forest'], selectedBiome:'paper-forest', cursedCards:[],
  totalRuns:0,totalKills:0,bestWave:0
};
export const ABILITIES: Record<AbilityId,{name:string;icon:string;description:string;max:number;baseCost:number}> = {
 chain:{name:'Raio em cadeia',icon:'ϟ',description:'Salta entre inimigos próximos e causa dano elétrico.',max:5,baseCost:35},
 fireball:{name:'Bola de fogo',icon:'✹',description:'Lança uma bola flamejante que explode e queima.',max:5,baseCost:35},
 boomerang:{name:'Bumerangue mágico',icon:'↶',description:'Vai e volta, atingindo inimigos nos dois trajetos.',max:5,baseCost:35},
 magnet:{name:'Campo magnético',icon:'⌁',description:'Atrai cristais e moedas de mais longe.',max:5,baseCost:30},
 summon:{name:'Invocação',icon:'✧',description:'Pequenos guardiões atacam por você.',max:5,baseCost:45}
};
export const RARITIES = [
 {name:'Comum' as Rarity,color:'#9b9b91',weight:52,multiplier:1},
 {name:'Incomum' as Rarity,color:'#55a879',weight:27,multiplier:1.12},
 {name:'Raro' as Rarity,color:'#4c91d4',weight:14,multiplier:1.28},
 {name:'Épico' as Rarity,color:'#a16bd1',weight:6,multiplier:1.5},
 {name:'Lendário' as Rarity,color:'#e2a43c',weight:1,multiplier:1.9}
];
export const CURSED_CARDS = [
 {id:'glass-cannon',name:'Canhão de vidro',good:'+35% de dano',bad:'Você recebe 20% mais dano.'},
 {id:'greedy-ink',name:'Tinta gananciosa',good:'+40% de moedas',bad:'Inimigos ficam 12% mais rápidos.'},
 {id:'heavy-pages',name:'Páginas pesadas',good:'+25 de vida máxima',bad:'Movimento 10% mais lento.'}
];
export const BIOMES: Record<BiomeId,{name:string;description:string;color:string;unlockWave:number}> = {
 'paper-forest':{name:'Floresta de Papel',description:'Bosque rabiscado, raízes e folhas de caderno.',color:'#9cbf8c',unlockWave:1},
 'ink-caves':{name:'Cavernas de Tinta',description:'Poças escuras, cristais e caminhos estreitos.',color:'#657b9c',unlockWave:5},
 'crayon-desert':{name:'Deserto de Giz',description:'Dunas coloridas, pedras e redemoinhos.',color:'#d9a66e',unlockWave:10},
 'star-library':{name:'Biblioteca Estelar',description:'Estantes antigas e constelações desenhadas.',color:'#a48acb',unlockWave:15}
};
export const MONSTERS = [
 {id:'common',name:'Rabisco comum',type:'Básico',note:'Persegue o jogador em linha reta.'},
 {id:'fast',name:'Rabisco veloz',type:'Rápido',note:'Pequeno e muito ágil.'},
 {id:'plant',name:'Planta rabiscada',type:'Atirador',note:'Ataca à distância.'},
 {id:'charger',name:'Carregador',type:'Investida',note:'Prepara e avança rapidamente.'},
 {id:'wisp',name:'Fagulha',type:'Suporte',note:'Flutua e dispara projéteis.'},
 {id:'healer',name:'Curandeiro de tinta',type:'Suporte',note:'Fica afastado e recupera a vida dos aliados próximos.'},
 {id:'mimic',name:'Mímico rabiscado',type:'Investida',note:'Finge ser inofensivo e avança em arrancadas.'},
 {id:'centipede',name:'Centopeia gigante',type:'Chefe',note:'Chefe de várias etapas.'},
 {id:'slime',name:'Slime gigante',type:'Chefe',note:'Divide-se em criaturas menores.'},
 {id:'mini-ink',name:'Guardião de tinta',type:'Mini chefe',note:'Uma versão reforçada do carregador.'}
];
export const ACHIEVEMENTS = [
 {id:'first-run',name:'Primeiro rabisco',description:'Termine sua primeira partida.',reward:25},
 {id:'slayer-50',name:'Apagador veloz',description:'Derrote 50 monstros no total.',reward:40},
 {id:'wave-5',name:'Página cinco',description:'Alcance a onda 5.',reward:50},
 {id:'wave-10',name:'Livro aberto',description:'Alcance a onda 10.',reward:90},
 {id:'chest-5',name:'Caçador de baús',description:'Abra 5 baús.',reward:45}
];
export const DAILY_TASKS = [
 {id:'daily-kills',name:'Apague 15 inimigos',target:15,reward:35},
 {id:'daily-survive',name:'Sobreviva por 45 segundos',target:45,reward:40},
 {id:'daily-wave',name:'Alcance a onda 3',target:3,reward:40}
];
export function rollRarity(random=Math.random): Rarity {
 let roll=random()*100;
 for(const item of RARITIES){roll-=item.weight;if(roll<0)return item.name;}
 return 'Comum';
}
export function parseExpansion(value: unknown): ExpansionSave {
 const save={...DEFAULT_EXPANSION,abilityLevels:{...DEFAULT_EXPANSION.abilityLevels},equipment:{},foundMonsters:[],defeatedMonsters:[],achievements:[],skins:['pencil-hero'],unlockedBiomes:['paper-forest'],legendaryWeapons:[],cursedCards:[]} as ExpansionSave;
 if(!value||typeof value!=='object')return save;
 const raw=value as Partial<ExpansionSave>;
 if(Number.isFinite(raw.coins))save.coins=Math.max(0,Math.floor(raw.coins!));
 if(raw.abilityLevels)for(const id of Object.keys(save.abilityLevels) as AbilityId[]){const n=raw.abilityLevels[id];if(Number.isFinite(n))save.abilityLevels[id]=Math.max(0,Math.min(ABILITIES[id].max,Math.floor(n)));}
 const unique=(v:unknown,allowed:string[])=>Array.isArray(v)?Array.from(new Set(v.filter((x):x is string=>typeof x==='string'&&allowed.includes(x)))):[];
 save.foundMonsters=unique(raw.foundMonsters,MONSTERS.map(x=>x.id));
 save.defeatedMonsters=unique(raw.defeatedMonsters,MONSTERS.map(x=>x.id));
 save.achievements=unique(raw.achievements,ACHIEVEMENTS.map(x=>x.id));
 save.skins=unique(raw.skins,['pencil-hero','blue-ink','golden-doodle','night-sketch']);
 if(!save.skins.includes('pencil-hero'))save.skins.unshift('pencil-hero');
 save.equippedSkin=save.skins.includes(raw.equippedSkin??'')?raw.equippedSkin!:'pencil-hero';
 save.unlockedBiomes=unique(raw.unlockedBiomes,Object.keys(BIOMES)) as BiomeId[];
 if(!save.unlockedBiomes.includes('paper-forest'))save.unlockedBiomes.unshift('paper-forest');
 save.selectedBiome=save.unlockedBiomes.includes(raw.selectedBiome as BiomeId)?raw.selectedBiome as BiomeId:'paper-forest';
 save.legendaryWeapons=unique(raw.legendaryWeapons,['thunder-pencil','ember-quill','orbit-eraser']);
 save.cursedCards=unique(raw.cursedCards,CURSED_CARDS.map(x=>x.id));
 if(raw.equipment&&typeof raw.equipment==='object')save.equipment=Object.fromEntries(Object.entries(raw.equipment).filter(([k,v])=>typeof k==='string'&&typeof v==='string'));
 for(const key of ['dailyProgress','streak','chestsOpened','totalRuns','totalKills','bestWave'] as const){const n=raw[key];if(typeof n==='number'&&Number.isFinite(n))(save as unknown as Record<string,number>)[key]=Math.max(0,Math.floor(n));}
 save.dailyKey=typeof raw.dailyKey==='string'?raw.dailyKey:'';
 save.dailyTaskId=DAILY_TASKS.some(t=>t.id===raw.dailyTaskId)?raw.dailyTaskId!:'daily-kills';
 save.lastVisit=typeof raw.lastVisit==='string'?raw.lastVisit:'';
 save.streakRewardKey=typeof raw.streakRewardKey==='string'?raw.streakRewardKey:'';
 save.dailyClaimed=raw.dailyClaimed===true;
 return save;
}
export function dayKey(date=new Date()):string{return date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0');}
export function registerVisit(save:ExpansionSave,date=new Date()):ExpansionSave {
 const next=parseExpansion(save),today=dayKey(date);
 if(next.lastVisit!==today){const yesterday=dayKey(new Date(date.getFullYear(),date.getMonth(),date.getDate()-1));next.streak=next.lastVisit===yesterday?next.streak+1:1;next.lastVisit=today;}
 if(next.dailyKey!==today){next.dailyKey=today;next.dailyProgress=0;next.dailyClaimed=false;next.dailyTaskId=DAILY_TASKS[date.getDate()%DAILY_TASKS.length]!.id;}
 if(next.streak>=3&&next.streakRewardKey!==today){next.coins+=10;next.streakRewardKey=today;}
 return next;
}
export function buyAbility(save:ExpansionSave,id:AbilityId):ExpansionSave {
 const next=parseExpansion(save),level=next.abilityLevels[id],cost=ABILITIES[id].baseCost*(level+1);
 if(level>=ABILITIES[id].max||next.coins<cost)return next;
 next.coins-=cost;next.abilityLevels[id]=level+1;return next;
}
export function awardRun(save:ExpansionSave,result:{kills:number;wave:number;xp?:number;time?:number}):ExpansionSave {
 const next=parseExpansion(save);next.totalRuns++;next.totalKills+=Math.max(0,Math.floor(result.kills));next.bestWave=Math.max(next.bestWave,result.wave);
 next.coins+=Math.max(8,Math.floor(result.kills*.45+result.wave*4));
 if(result.wave>=5&&!next.unlockedBiomes.includes('ink-caves'))next.unlockedBiomes.push('ink-caves');
 if(result.wave>=10&&!next.unlockedBiomes.includes('crayon-desert'))next.unlockedBiomes.push('crayon-desert');
 if(result.wave>=15&&!next.unlockedBiomes.includes('star-library'))next.unlockedBiomes.push('star-library');
 for(const [id,threshold,reward] of [['first-run',1,25],['slayer-50',50,40],['wave-5',5,50],['wave-10',10,90]] as [string,number,number][]){
  const done=id==='first-run'?next.totalRuns>=threshold:id==='slayer-50'?next.totalKills>=threshold:result.wave>=threshold;
  if(done&&!next.achievements.includes(id)){next.achievements.push(id);next.coins+=reward;}
 }
 if(next.dailyKey===dayKey()&&!next.dailyClaimed){
  const task=DAILY_TASKS.find(t=>t.id===next.dailyTaskId)??DAILY_TASKS[0]!;
  const amount=task.id==='daily-kills'?result.kills:task.id==='daily-wave'?result.wave:result.time??0;
  next.dailyProgress=Math.min(task.target,next.dailyProgress+Math.max(0,Math.floor(amount)));
  if(next.dailyProgress>=task.target){next.dailyClaimed=true;next.coins+=task.reward;}
 }
 return next;
}
interface Orb{x:number;y:number;vx:number;vy:number;life:number;kind:'fire'|'boomerang';hit:number[];}
interface Chest{x:number;y:number;kind:'wood'|'rare'|'secret';pulse:number;}
interface Hazard{x:number;y:number;life:number;warning:number;damageTimer:number;radius:number;}
export class ExpansionRuntime {
 orbs:Orb[]=[];chests:Chest[]=[];hazards:Hazard[]=[];guardians:{angle:number;life:number;cooldown:number;hue:number}[]=[];
 effects:{x:number;y:number;life:number;color:string;label:string}[]=[];elapsed=0;chainTimer=2.2;fireTimer=3.4;boomerangTimer=5.5;summonTimer=0;eventTimer=24;miniBossTimer=48;chestTimer=32;seen=new Set<string>();bossPhases=new Map<number,number>();evolutionTiers=new Map<number,number>();miniBossId:number|null=null;
 onChest?:(coins:number,rarity?:Rarity)=>void;onDiscover?:(kind:string)=>void;
 constructor(public levels:Record<AbilityId,number>=DEFAULT_EXPANSION.abilityLevels,public biome:BiomeId='paper-forest',public legendaryWeapons:string[]=[]){if(legendaryWeapons.includes('thunder-pencil'))this.levels.chain=Math.max(1,this.levels.chain);if(legendaryWeapons.includes('ember-quill'))this.levels.fireball=Math.max(1,this.levels.fireball);if(legendaryWeapons.includes('orbit-eraser'))this.levels.boomerang=Math.max(1,this.levels.boomerang);}
 update(dt:number,game:GameEngine){
  if(game.mode!=='playing')return;this.elapsed+=dt;
  const nearest=()=>[...game.enemies].sort((a,b)=>Math.hypot(a.x-game.x,a.y-game.y)-Math.hypot(b.x-game.x,b.y-game.y))[0];
  const chain=this.levels.chain;this.chainTimer-=dt;
  if(chain>0&&this.chainTimer<=0&&game.enemies.length){this.chainTimer=Math.max(1.7,4.8-chain*.48);let target=nearest();const struck=new Set<number>();
   for(let i=0;target&&i<2+chain*2;i++){struck.add(target.id);game.hitEnemy(target,7+chain*4);this.effects.push({x:target.x,y:target.y,life:.35,color:'#6bdcf5',label:'ϟ'});const prev=target;target=game.enemies.filter(e=>!struck.has(e.id)).sort((a,b)=>Math.hypot(a.x-prev.x,a.y-prev.y)-Math.hypot(b.x-prev.x,b.y-prev.y))[0];if(target&&Math.hypot(target.x-prev.x,target.y-prev.y)>185)break;}
   game.onSound('spark');
  }
  const fire=this.levels.fireball;this.fireTimer-=dt;
  if(fire>0&&this.fireTimer<=0&&game.enemies.length){this.fireTimer=Math.max(2,5.4-fire*.55);const t=nearest()!,dx=t.x-game.x,dy=t.y-game.y,d=Math.hypot(dx,dy)||1;this.orbs.push({x:game.x,y:game.y,vx:dx/d*(250+fire*18),vy:dy/d*(250+fire*18),life:2.4,kind:'fire',hit:[]});game.onSound('fire');}
  const boom=this.levels.boomerang;this.boomerangTimer-=dt;
  if(boom>0&&this.boomerangTimer<=0&&game.enemies.length){this.boomerangTimer=Math.max(3,7-boom*.65);const t=nearest()!,dx=t.x-game.x,dy=t.y-game.y,d=Math.hypot(dx,dy)||1;this.orbs.push({x:game.x,y:game.y,vx:dx/d*290,vy:dy/d*290,life:2.2,kind:'boomerang',hit:[]});}
  if(this.levels.magnet>0)game.gemMagnetRange=Math.max(game.gemMagnetRange,90+this.levels.magnet*42);
  const summon=this.levels.summon;this.summonTimer-=dt;
  if(summon>0&&this.summonTimer<=0){this.summonTimer=Math.max(7,18-summon*1.8);this.guardians=Array.from({length:Math.min(4,summon)},(_,i)=>({angle:i*Math.PI*2/Math.min(4,summon),life:9+summon*2,cooldown:0,hue:i%2}));}
  for(const g of this.guardians){g.life-=dt;g.angle+=dt*1.4;g.cooldown-=dt;if(g.cooldown<=0&&game.enemies.length){const t=nearest()!;game.hitEnemy(t,5+summon*3);g.cooldown=.72;this.effects.push({x:t.x,y:t.y,life:.25,color:g.hue?'#9b7be0':'#73c6a0',label:'✦'});}}
  this.guardians=this.guardians.filter(g=>g.life>0);
  for(const o of this.orbs){o.life-=dt;if(o.kind==='boomerang'&&o.life<1.1){const dx=game.x-o.x,dy=game.y-o.y,d=Math.hypot(dx,dy)||1;o.vx=dx/d*330;o.vy=dy/d*330;}o.x+=o.vx*dt;o.y+=o.vy*dt;
   for(const enemy of game.enemies)if(!o.hit.includes(enemy.id)&&Math.hypot(enemy.x-o.x,enemy.y-o.y)<enemy.r+13){o.hit.push(enemy.id);game.hitEnemy(enemy,o.kind==='fire'?12+fire*5:10+boom*4);this.effects.push({x:enemy.x,y:enemy.y,life:.42,color:o.kind==='fire'?'#ff9b46':'#b78be8',label:o.kind==='fire'?'✹':'↶'});if(o.kind==='fire')for(const other of game.enemies)if(other.id!==enemy.id&&Math.hypot(other.x-enemy.x,other.y-enemy.y)<68)game.hitEnemy(other,5+fire*2);}
  }
  this.orbs=this.orbs.filter(o=>o.life>0);
  this.chestTimer-=dt;this.eventTimer-=dt;this.miniBossTimer-=dt;
  if(this.chestTimer<=0){const fortune=game.levels.fortune;this.chestTimer=Math.max(22,36-fortune*3);this.chests.push({x:80+Math.random()*(game.width-160),y:80+Math.random()*(game.height-160),kind:Math.random()<.12+fortune*.025?'secret':Math.random()<.28+fortune*.03?'rare':'wood',pulse:0});}
  if(this.eventTimer<=0){this.eventTimer=54;const hx=Math.max(70,Math.min(game.width-70,game.x+120)),hy=Math.max(70,Math.min(game.height-70,game.y-100));this.hazards.push({x:hx,y:hy,life:5,warning:1.4,damageTimer:0,radius:46});this.effects.push({x:hx,y:hy,life:2.4,color:'#e8b84e',label:'EVENTO!'});game.gems.push({x:game.x+100,y:game.y-80,value:8});}
  if(this.miniBossTimer<=0){this.miniBossTimer=68;const miniKind=this.biome==='ink-caves'?'healer':this.biome==='crayon-desert'?'mimic':this.biome==='star-library'?'wisp':'charger';game.spawn(miniKind);const mini=game.enemies[game.enemies.length-1];if(mini){mini.hp*=5;mini.max*=5;mini.r*=1.55;mini.special=1;this.miniBossId=mini.id;}this.effects.push({x:mini?.x??game.x,y:mini?.y??game.y,life:1.8,color:'#e39a54',label:'MINI CHEFE'});}
  for(const c of [...this.chests]){c.pulse+=dt;if(Math.hypot(c.x-game.x,c.y-game.y)<32){const value=(c.kind==='secret'?75:c.kind==='rare'?35:16)+Math.floor(Math.random()*10)+game.levels.fortune*5;this.effects.push({x:c.x,y:c.y,life:.8,color:'#e7b94e',label:'+'+value+' moedas'});this.chests=this.chests.filter(ch=>ch!==c);this.onChest?.(value,rollRarity());}}
  if(this.miniBossId!==null&&!game.enemies.some(e=>e.id===this.miniBossId)){this.onChest?.(55,'Épico');this.effects.push({x:game.x,y:game.y,life:1.2,color:'#dca75a',label:'GUARDIÃO DERROTADO!'});this.miniBossId=null;}
  for(const enemy of game.enemies){if(!this.seen.has(enemy.kind)){this.seen.add(enemy.kind);this.onDiscover?.(enemy.kind);}if(enemy.kind==='centipede'||enemy.kind==='slime'){const ratio=enemy.hp/Math.max(1,enemy.max),phase=ratio<=.32?2:ratio<=.66?1:0,previous=this.bossPhases.get(enemy.id)??0;if(phase>previous){this.bossPhases.set(enemy.id,phase);enemy.special=phase;enemy.shoot=.6;this.effects.push({x:enemy.x,y:enemy.y,life:1.4,color:'#e7a45b',label:'FASE '+(phase+1)+'!'});game.onSound('boss');}}else{const tier=Math.floor(Math.max(0,game.wave-1)/3),previous=this.evolutionTiers.get(enemy.id)??0;if(tier>previous){const gain=Math.min(.12,(tier-previous)*.035);enemy.max*=1+gain;enemy.hp=Math.min(enemy.max,enemy.hp*(1+gain));enemy.evolved=true;this.evolutionTiers.set(enemy.id,tier);this.effects.push({x:enemy.x,y:enemy.y,life:.7,color:'#d38b64',label:'EVOLUÍDO'});}}}
 }
 drawBackground(ctx:CanvasRenderingContext2D,game:GameEngine){const color=BIOMES[this.biome].color;ctx.save();ctx.globalAlpha=.12;ctx.strokeStyle=color;ctx.lineWidth=2;for(let i=0;i<12;i++){const x=(i*83+37)%game.width,y=(i*137+59)%game.height;ctx.beginPath();if(this.biome==='ink-caves'){ctx.moveTo(x,y+13);ctx.lineTo(x+8,y-12);ctx.lineTo(x+16,y+13);ctx.closePath();ctx.stroke();}else if(this.biome==='crayon-desert'){ctx.ellipse(x,y,22,6,0,0,Math.PI*2);ctx.stroke();}else if(this.biome==='star-library'){ctx.moveTo(x-7,y);ctx.lineTo(x+7,y);ctx.moveTo(x,y-7);ctx.lineTo(x,y+7);ctx.stroke();}else{ctx.arc(x,y,9,0,Math.PI*2);ctx.stroke();ctx.moveTo(x,y+9);ctx.lineTo(x,y+24);ctx.stroke();}}ctx.restore();}
 draw(ctx:CanvasRenderingContext2D,game:GameEngine){
  for(const h of this.hazards){ctx.save();ctx.globalAlpha=h.warning>0?.35:.18;ctx.fillStyle='#dc765a';ctx.strokeStyle='#b45c48';ctx.lineWidth=2;ctx.beginPath();ctx.arc(h.x,h.y,h.radius,0,Math.PI*2);ctx.fill();ctx.globalAlpha=.8;ctx.setLineDash([5,5]);ctx.stroke();ctx.setLineDash([]);ctx.restore();}
  for(const c of this.chests){ctx.save();ctx.translate(c.x,c.y);ctx.rotate(Math.sin(c.pulse*2)*.06);ctx.fillStyle=c.kind==='secret'?'#9b73d4':c.kind==='rare'?'#e6c05e':'#b98b58';ctx.strokeStyle='#574333';ctx.lineWidth=3;ctx.fillRect(-12,-10,24,20);ctx.strokeRect(-12,-10,24,20);ctx.fillStyle='#fff0b2';ctx.fillRect(-3,-10,6,20);ctx.restore();}
  for(const g of this.guardians){const x=game.x+Math.cos(g.angle)*44,y=game.y+Math.sin(g.angle)*44;ctx.save();ctx.fillStyle=g.hue?'#9b7be0':'#73c6a0';ctx.strokeStyle='#39343c';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,8,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#fff';ctx.fillRect(x-3,y-2,2,2);ctx.fillRect(x+2,y-2,2,2);ctx.restore();}
  for(const o of this.orbs){ctx.save();ctx.fillStyle=o.kind==='fire'?'#ff9b46':'#b78be8';ctx.strokeStyle='#39343c';ctx.lineWidth=2;ctx.beginPath();ctx.arc(o.x,o.y,10,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.restore();}
  for(const e of this.effects){ctx.save();ctx.globalAlpha=Math.min(1,e.life*2);ctx.fillStyle=e.color;ctx.font='bold 18px sans-serif';ctx.textAlign='center';ctx.fillText(e.label,e.x,e.y-18);ctx.restore();}
 }
}
