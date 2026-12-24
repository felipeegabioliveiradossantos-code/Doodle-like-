import { describe, expect, it } from 'vitest';
import { ABILITIES, DEFAULT_EXPANSION, ExpansionRuntime, RARITIES, awardRun, buyAbility, parseExpansion, registerVisit, rollRarity } from './expansion';
import { GameEngine } from './engine';

describe('Doodle-Like expansion progression',()=>{
 it('sanitizes invalid save data and caps ability levels',()=>{
  const save=parseExpansion({coins:-5,abilityLevels:{chain:99,fireball:-4,magnet:2.4},skins:['not-a-skin','blue-ink'],unlockedBiomes:['invalid']});
  expect(save.coins).toBe(0);
  expect(save.abilityLevels.chain).toBe(ABILITIES.chain.max);
  expect(save.abilityLevels.fireball).toBe(0);
  expect(save.abilityLevels.magnet).toBe(2);
  expect(save.skins).toEqual(['pencil-hero','blue-ink']);
  expect(save.unlockedBiomes).toEqual(['paper-forest']);
 });
 it('spends currency and improves only the selected ability',()=>{
  const start={...DEFAULT_EXPANSION,coins:100};
  const next=buyAbility(start,'chain');
  expect(next.coins).toBe(65);
  expect(next.abilityLevels.chain).toBe(1);
  expect(next.abilityLevels.fireball).toBe(0);
  const broke=buyAbility({...next,coins:0},'fireball');
  expect(broke.coins).toBe(0);
  expect(broke.abilityLevels.fireball).toBe(0);
 });
 it('uses all five rarity weights with a deterministic roll',()=>{
  expect(RARITIES.reduce((sum,r)=>sum+r.weight,0)).toBe(100);
  expect(rollRarity(()=>0.001)).toBe('Comum');
  expect(rollRarity(()=>0.55)).toBe('Incomum');
  expect(rollRarity(()=>0.83)).toBe('Raro');
  expect(rollRarity(()=>0.97)).toBe('Épico');
  expect(rollRarity(()=>0.999)).toBe('Lendário');
 });
 it('registers a streak without punishing a failed run',()=>{
  const yesterday=new Date(2026,11,23),today=new Date(2026,11,24);
  const first=registerVisit({...DEFAULT_EXPANSION,lastVisit:'2026-12-23',streak:3},today);
  expect(first.streak).toBe(4);expect(first.coins).toBe(10);
  const sameDay=registerVisit(first,today);expect(sameDay.coins).toBe(10);
  const run=awardRun(first,{kills:2,wave:1});
  expect(run.streak).toBe(4);
  expect(run.totalRuns).toBe(1);
  expect(run.coins).toBeGreaterThan(0);
  const nextDay=registerVisit(first,new Date(2026,11,25));expect(nextDay.dailyTaskId).not.toBe(first.dailyTaskId);
  expect(yesterday.getDate()).toBe(23);
 });
 it('runs upgraded attacks and the magnetic field inside the actual game engine',()=>{
  const game=new GameEngine();game.mode='playing';game.spawn('common',game.x+20,game.y);const target=game.enemies[0]!;
  const runtime=new ExpansionRuntime({...DEFAULT_EXPANSION.abilityLevels,chain:1,fireball:1,boomerang:1,magnet:1,summon:1});
  runtime.chainTimer=0;runtime.fireTimer=0;runtime.boomerangTimer=0;runtime.summonTimer=0;runtime.update(.02,game);
  expect(target.hp).toBeLessThan(target.max);expect(game.gemMagnetRange).toBeGreaterThan(90);
  expect(runtime.orbs.length).toBeGreaterThanOrEqual(2);expect(runtime.guardians.length).toBeGreaterThan(0);
  const legendary=new ExpansionRuntime({...DEFAULT_EXPANSION.abilityLevels},'paper-forest',['thunder-pencil','ember-quill','orbit-eraser']);
  expect(legendary.levels.chain).toBe(1);expect(legendary.levels.fireball).toBe(1);expect(legendary.levels.boomerang).toBe(1);
 });
 it('applies the extra-heart and fortune cards to real combat rewards',()=>{
  const game=new GameEngine();game.mode='cards';game.offers=['heart'];game.choose('heart');
  expect(game.maxHp).toBe(115);expect(game.hp).toBe(115);expect(game.levels.heart).toBe(1);
  game.levels.fortune=2;game.spawn('common',game.x+60,game.y);const enemy=game.enemies[0]!;game.kill(enemy);
  expect(game.gems[0]?.value).toBe(5);
 });
 it('adds healer and mimic enemies with their own behavior',()=>{
  const game=new GameEngine();game.mode='playing';game.spawn('common',game.x+120,game.y);const ally=game.enemies[0]!;game.spawn('healer',game.x+140,game.y);const healer=game.enemies[1]!;ally.hp=5;healer.shoot=0;game.update(.02);
  expect(ally.hp).toBeGreaterThan(5);game.spawn('mimic',game.x+220,game.y);const mimic=game.enemies[2]!;mimic.shoot=0;game.update(.02);expect(mimic.special).toBeGreaterThan(0);
 });
 it('advances boss phases, evolves enemies, and creates map events',()=>{
  const game=new GameEngine();game.mode='playing';game.wave=4;game.spawn('centipede',game.x+180,game.y);const boss=game.enemies[0]!;boss.hp=boss.max*.6;game.spawn('common',game.x+140,game.y);const normal=game.enemies[1]!;const oldMax=normal.max;
  const runtime=new ExpansionRuntime();runtime.eventTimer=0;runtime.update(.02,game);expect(boss.special).toBe(1);expect(normal.evolved).toBe(true);expect(normal.max).toBeGreaterThan(oldMax);expect(runtime.hazards.length).toBeGreaterThan(0);
  boss.hp=boss.max*.2;runtime.update(.02,game);expect(boss.special).toBe(2);
 });
 it('unlocks new biomes and milestones through actual run results',()=>{
  const next=awardRun(DEFAULT_EXPANSION,{kills:55,wave:10});
  expect(next.unlockedBiomes).toContain('ink-caves');
  expect(next.unlockedBiomes).toContain('crayon-desert');
  expect(next.achievements).toContain('slayer-50');
  expect(next.achievements).toContain('wave-10');
 });
});
