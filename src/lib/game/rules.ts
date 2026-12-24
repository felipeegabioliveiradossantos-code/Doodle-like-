export type CardId = 'heal' | 'damage' | 'shield' | 'weapon' | 'saws' | 'traps' | 'heart' | 'fortune';
export type Levels = Record<CardId, number>;
export const freshLevels = (): Levels => ({heal:0, damage:0, shield:0, weapon:0, saws:0, traps:0, heart:0, fortune:0});
export const cumulative = (level:number) => [0,5,15,30][Math.min(3,level)] ?? 0;
export const weaponName = (level:number) => ['Espada','Machado','Serra elétrica'][Math.min(2,level)] ?? 'Espada';
export const damageValue = (levels:Levels) => 10 + levels.weapon * 20 + cumulative(levels.damage);
export const shieldValue = (levels:Levels) => cumulative(levels.shield) / 100;
export const sawStats = (level:number) => ({ dps:level * 5, radius:72 * (level===3 ? 1.25 : level===2 ? 1.05 : 1), permanent:level===3 });
export const trapStats = (level:number) => ({ damage:[0,10,20,35][level] ?? 0, stun:level>=2 ? .5 : 0, bleed:level===3 ? 3 : 0 });
export const healValue = (hp:number,max:number) => Math.min(max,hp+50);
export const slimeChildren = (generation:number) => generation < 2 ? 3 : 0;
export const canSpawnBoss = (remaining:number, pending:number) => remaining===0 && pending===0;
export const cards:Record<CardId,{name:string;icon:string;rarity:string;max:number;description:(next:number)=>string}> = {
 heal:{name:'Uma nova chance',icon:'♡',rarity:'Comum',max:Infinity,description:()=> 'Recupera 50 de vida. Um respiro para continuar rabiscando.'},
 damage:{name:'Traço pesado',icon:'✹',rarity:'Comum',max:3,description:(n)=>`+${[0,5,10,15][n] ?? 0} de dano. Bônus acumulado: +${cumulative(n)}.`},
 shield:{name:'Papel blindado',icon:'♢',rarity:'Comum',max:3,description:(n)=>`+${[0,5,10,15][n] ?? 0}% de proteção. Redução total: ${cumulative(n)}%.`},
 weapon:{name:'Nova ferramenta',icon:'⚔',rarity:'Rara',max:2,description:(n)=>`${weaponName(n)}: +20 de dano base. Uma nova maneira de deixar sua marca.`},
 saws:{name:'Serras giratórias',icon:'⚙',rarity:'Épica',max:3,description:(n)=>`${n*5} de dano por segundo. ${n===3?'Permanentes! Área total +25%.':`Duram 2s, a cada 3s.${n===2?' Área +5%.':''}`}`},
 traps:{name:'Armadilha de urso',icon:'⌁',rarity:'Rara',max:3,description:(n)=>`${trapStats(n).damage} de dano. ${n>=2?'Atordoa por 0,5s. ':''}${n===3?'Sangra: 5/s por 3s.':'Colocada automaticamente perto de você.'}`},
 heart:{name:'Coração extra',icon:'♥',rarity:'Rara',max:3,description:(n)=>`+${n*15} de vida máxima. Mais espaço para continuar a aventura.`},
 fortune:{name:'Fortuna',icon:'✦',rarity:'Épica',max:3,description:(n)=>`+${n*15}% de cristais e chance melhor de encontrar baús.`},
};
export function offerCards(levels:Levels,hp:number,max:number,rng= Math.random):CardId[] {
 const pool = (Object.keys(cards) as CardId[]).filter(id=>levels[id]<cards[id].max && (id!=='heal'||hp<max));
 const result:CardId[]=[];
 while(result.length<3 && pool.length){
  const weights = pool.map(id=>id==='weapon' ? .45 : id==='saws' ? .7 : 1);
  let pick=rng()*weights.reduce((a,b)=>a+b,0), index=0;
  for(let i=0;i<pool.length;i++){pick-=weights[i]??0; if(pick<=0){index=i;break;}}
  const id=pool.splice(index,1)[0]; if(id) result.push(id);
 }
 return result;
}