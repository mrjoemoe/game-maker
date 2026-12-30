import {it,expect} from 'vitest'
import {start,act,finish,goals,level,die,score,threshold} from './game'
import {solutions} from './routes'
it('pays for movement, rejects remote and over-budget actions and advances only on end turn',()=>{
 const g=start(0,2)
 expect(g.turn).toBe(1)
 expect(act(g,'go:3').ap).toBe(1)
 expect(act(act(g,'go:3'),'go:8')).toEqual(act(g,'go:3'))
 expect(act(g,'take:vol2')).toEqual(g)
 expect(finish(g).turn).toBe(2)
})
it('checks one shared die per room and guarantees favourite rooms at a distance',()=>{
 let g=start(0,1)
 expect(threshold(g,4,0)).toBe(1)
 expect(threshold(g,4,1)).toBe(2)
 while(die(g.seed,1,4)!==1)g=start(0,g.seed+1)
 g=finish(act(act(g,'go:4'),'put:primer'))
 expect(g.logs[0].rolls).toHaveLength(12)
 expect(level(g,0)).toBe(1)
 expect(level(g,1)).toBe(0)
})
it('supports 100,000 d6 samples for all thresholds',()=>{
 const rolls=Array.from({length:100000},(_,i)=>die(i,1,4))
 for(let n=1;n<=6;n++)expect(Math.abs(rolls.filter(d=>d>=n).length/rolls.length-(7-n)/6)).toBeLessThan(.007)
})
it('rewriting a lesson erases its effects but keeps transported volumes',()=>{
 let g=start(0,5)
 for(const actions of solutions[0].slice(0,6))g=finish(actions.reduce(act,g))
 expect(level(g,0)).toBe(2)
 g=act(g,'take:primer')
 expect(level(g,0)).toBe(0)
 expect(g.players[0].hand).toContain('vol3')
})
for(const [i,route] of solutions.entries())it('wins mission '+i+' in nine legal turns across 100 seeds',()=>{
 for(let s=1;s<=100;s++){
 let g=start(i,s)
 for(const actions of route){
 for(const key of actions){
 const old=g;g=act(g,key)
 expect(g.ap,JSON.stringify([s,g.turn,key])).toBeLessThan(old.ap)
 }
 g=finish(g)
 }
 expect(g.done).toBe(true)
 expect(goals(g).every(Boolean)).toBe(true)
 expect(score(g)).toBeGreaterThanOrEqual(100)
 expect(finish(g)).toBe(g)
 expect(act(g,'go:5')).toBe(g)
 }
})
