import { it,expect } from 'vitest'
import {plans,goals,decks,innate,skills,base} from './catalog'
it('has 54 physical cards and six distinct personal goals',()=>{
 expect(decks.map(d=>d.length)).toEqual([18,18,18])
 expect(new Set(decks.flat()).size).toBe(54)
 expect(goals).toHaveLength(6)
 expect(new Set(goals.map(x=>x.product)).size).toBe(6)
 expect(new Set(goals.map(x=>x.who)).size).toBe(6)
 expect(goals.find(x=>x.who===4)).toMatchObject({room:5,product:'seal'})
})
it('splits 36 recipes equally between shared and unique objects and gives every resident three points',()=>{
 expect(plans).toHaveLength(36)
 expect(new Set(plans.map(p=>p.id)).size).toBe(36)
 expect(plans.filter(p=>p.maker===null)).toHaveLength(18)
 for(let i=0;i<6;i++){
 expect(plans.filter(p=>p.maker===i)).toHaveLength(3)
 expect(innate[i]).toHaveLength(6)
 expect(innate[i].reduce((a,b)=>a+b)).toBe(3)
 expect(innate[i].filter(Boolean).length).toBeGreaterThanOrEqual(2)
 expect(innate.reduce((n,row)=>n+row[i],0)).toBe(3)
 }
})
it('has no circular or unavailable inputs, and never requires more than three crafting steps',()=>{
 const depth=(id:string,path:string[]=[]):number=>{
 const plan=plans.find(p=>p.id===id)
 if(!plan){expect(decks.flat().map(base)).toContain(id); return 0}
 expect(path).not.toContain(id)
 expect(plan.ingredients.length).toBeGreaterThan(0)
 for(const [s,n] of plan.skills){expect(skills[s]).toBeTruthy();expect([1,2,3]).toContain(n)}
 return 1+Math.max(...[...plan.ingredients,...plan.tools].map(k=>depth(k,[...path,id])))
 }
 const levels=plans.map(p=>depth(p.id))
 expect(Math.max(...levels)).toBe(3)
 expect(plans.find(p=>p.id==='seal')).toMatchObject({maker:4,skills:[[4,3],[2,2]],ingredients:['royalPaper']})
})
