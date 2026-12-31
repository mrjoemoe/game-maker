import {it,expect} from "vitest"
import {population,observe,roles} from "../../scripts/assessment/agents"
import {start} from "./rules"
import {offer} from "./guide"
it("uses only actual offers, in reproducible equal groups, with a sealed holdout",()=>{
 const group=population("full",360),other=population("holdout",360)
 expect(group.length).toBe(10080)
 expect(new Set([...group,...other].map(x=>x.seed)).size).toBe(13080)
 expect(group.every(d=>offer(d.seed).some(o=>o.id===d.id))).toBe(true)
 for(let i=0;i<6;i++)expect(group.filter(d=>d.id===i)).toHaveLength(1680)
 expect(population("quick",360)).toEqual(group.slice(0,120))
 expect(new Set(roles).size).toBe(12)
})
it("does not leak the deal, future dice or draw order",()=>{
 const g=start(),snapshot=observe(g)
 g.seed++;g.piles.forEach(p=>p.reverse())
 expect(observe(g)).toEqual(snapshot)
 expect(snapshot).not.toHaveProperty("seed")
 expect(snapshot).not.toHaveProperty("piles")
})
