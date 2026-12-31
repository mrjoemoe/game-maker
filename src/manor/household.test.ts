import {it,expect} from "vitest"
import {start,perform,resolve,issue,items,at,level,era} from "./rules"
import {base} from "./catalog"
import {homes} from "../content"
it('starts with three, draws two on every later turn and only caps the hand on ending',()=>{
 const g=start()
 expect(g.hand.length).toBe(3)
 for(const n of [5,7,9]){const expected=g.piles[(era(g)+1)%3].slice(0,2);expect(perform(g,{op:'end'})).toBe(true);expect(g.hand.length).toBe(n);expect(g.hand.slice(-2)).toEqual(expected)}
 expect(perform(g,{op:'end'})).toBe(false)
 expect(g.turn).toBe(4)
 expect(perform(g,{op:'play',id:g.hand[0]})).toBe(true)
 expect(perform(g,{op:'discard',id:g.hand[0]})).toBe(true)
 expect(g.plays).toBe(2)
 expect(perform(g,{op:'end'})).toBe(true)
})
it('rejects an instruction attached to an object',()=>{
 const g=start()
 expect(perform(g,{op:'play',id:g.hand[0],who:0})).toBe(false)
})
it('resolves all claimable objects for the favourite and caps possessions at five, including worn',()=>{
 const g=start()
 for(let i=0;i<4;i++)g.items.push({id:'test'+i,who:0,era:0,quality:4,worn:i===0,protected:true,requires:[]})
 for(const id of [g.hand[1],g.piles[0].find(x=>base(x)==='paper')!])g.table.push({id,room:4,era:0,requires:[]})
 resolve(g)
 const claims=g.history[0].frames.filter(x=>x.phase==='Claim')
 expect(claims[0]?.who).toBe(0)
 expect(claims.filter(x=>x.who===0)).toHaveLength(1)
 expect(items(g,0).length).toBeLessThanOrEqual(5)
})
it('does not remove a winner from subsequent contests',()=>{
 const g=start()
 for(const id of [g.hand[1],g.piles[0].find(x=>base(x)==='paper')!])g.table.push({id,room:4,era:0,requires:[]})
 resolve(g)
 expect(g.history[0].frames.filter(x=>x.phase==='Claim').map(x=>x.who)).toEqual([0,0])
})
it('can collect an authored book only by visiting the room before the next claim phase',()=>{
 let found=false
 for(let i=1;i<30;i++){
  const g=start(0,i)
  perform(g,{op:'walk',room:4})
  perform(g,{op:'play',id:g.hand[0]});resolve(g)
  perform(g,{op:'play',id:g.hand.find(x=>base(x)==='kit')});perform(g,{op:'walk',room:5});resolve(g)
  const book=g.table.find(x=>x.id.includes(':book:'))
  if(!book)continue
  expect(book.room).toBe(4)
  expect(perform(g,{op:'take',id:book.id})).toBe(false)
  perform(g,{op:'walk',room:4})
  expect(perform(g,{op:'take',id:book.id})).toBe(true)
  expect(g.table).toHaveLength(0)
  resolve(g)
  expect(g.hand).toContain(book.id)
  found=true;break
 }
 expect(found).toBe(true)
})
