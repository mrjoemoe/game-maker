import {it,expect} from 'vitest'
import {start} from './rules'
it('separates a five card hand, three doors and three plays',()=>{
 const g=start()
 expect([g.doors,g.plays,g.hand.length]).toEqual([3,3,5])
})
import {perform,at} from './rules'
it('plays at the origin, cannot repeat it and refuses a fourth door',()=>{
 const g=start()
 expect(perform(g,{op:'play',id:g.hand[0]})).toBe(true)
 expect(perform(g,{op:'walk',room:4})).toBe(true)
 expect(perform(g,{op:'walk',room:5})).toBe(true)
 expect(perform(g,{op:'play',id:g.hand[0]})).toBe(false)
 expect(perform(g,{op:'walk',room:2})).toBe(false)
 expect([at(g),g.plays,g.doors]).toEqual([5,2,1])
})
import {resolve,level,items} from './rules'
it('teaches one reader at a distance, resolves twelve rooms and clears all loose objects',()=>{
 const g=start()
 g.places[0][0]=11
 perform(g,{op:'walk',room:4});perform(g,{op:'play',id:g.hand[0]})
 resolve(g)
 expect(level(g,0,0)).toBe(1)
 expect(level(g,1,0)).toBe(0)
 expect(g.history[0].rolls).toHaveLength(12)
 expect(g.table.length).toBe(0)
 expect(g.hand).toHaveLength(5)
})
