import {base,kind,innate,lesson,goals,planFor,supplies} from "../../src/manor/catalog"
import {homes} from "../../src/manor/house"
import {at,era,items,level,roomCards,routeBetween,initiative,odds,type Game,type Action} from "../../src/manor/rules"
import {offer} from "../../src/manor/guide"

export const roles=["Random","Beginner","Collector","Librarian","Engineer","Social","Traveller","Opportunist","Cautious","Speedrunner","Fixed","Adaptive"] as const
export type Role=typeof roles[number]
export const sizes={quick:120,development:1200,full:10080,holdout:3000}
export type Mode=keyof typeof sizes
export function population(mode:Mode,n:number){
 const result:{id:number;seed:number}[]=[]
 // A permutation of a million integer keys. Inspect only the three public offers.
 let i=mode==="holdout"?500000:0
 while(result.length<sizes[mode]){
 const seed=1+((i++*7919+n)%999983),id=result.length%goals.length
 if(offer(seed).some(o=>o.id===id))result.push({id,seed})
 }
 return result
}

export function observe(g:Game){
 const e=era(g),w=g.goalId
 return {id:w,turn:g.turn,year:e,actions:g.actions,swapped:g.swapped,here:at(g),
  hand:[...g.hand],supply:[...g.piles[e]].sort(),layout:g.layout.slice(),
  table:g.table.map(x=>({room:x.room,id:x.id})),
  mats:homes.map((_,i)=>({place:g.places[e][i],held:items(g,i).map(x=>x.id),levels:homes.map((_,s)=>level(g,i,s))})),
  queue:initiative(g),thresholds:g.layout.map(r=>odds(g,w,r)),dist:g.layout.map(r=>routeBetween(g,at(g),r).length),free:g.layout.map(r=>3-roomCards(g,r).length)}
}
export type View=ReturnType<typeof observe>
