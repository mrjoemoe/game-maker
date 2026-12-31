import {rooms,names,homes,affinity} from '../content'
import {path,random,die} from '../game'
import {base,kind,decks,plans,skills,goals,abilities,source,label,playerEffects,npcEffects} from './catalog'
export type Item={id:string,quality:number,protected:boolean,requires:string[]}
type Acquisition={id:string,room:number,who:number,skill:number}
type Effect={id:string,who:number,room:number,era:number,until:number}
type Learning={id:string,era:number,who:number,skill:number,level:number,room:number,turn:number}
type Ownership=Item & {who:number,era:number,worn:boolean}
type Project={plan:number,room:number,era:number,who:number}
export type Frame={title:string,text:string,room?:number,who?:number,roll?:number,places:number[],object?:string,phase:string}
export type Report={turn:number,frames:Frame[],rolls:number[],changes:string[],drawn:number,played:number}
export type Action={op:'walk'|'play'|'take'|'project'|'redraw'|'rewrite'|'drop'|'end',room?:number,who?:number,id?:string,extra?:string,skill?:number}
export type Game=ReturnType<typeof start>
export const era=(g:Game)=>(g.turn-1)%3
export const goal=(g:Game)=>goals[g.goalId]
export const person=(g:Game)=>goal(g).who
export const items=(g:Game,w:number,e=era(g))=>g.items.filter(x=>x.who===w&&x.era<=e)
export const project=(g:Game,w:number,e=era(g))=>g.projects.find(p=>p.who===w&&p.era<=e)
export const level=(g:Game,w:number,s:number,e=era(g))=>Math.max(0,...g.lessons.filter(l=>l.who===w&&l.skill===s&&l.era<=e).map(l=>l.level))
export const effect=(g:Game,id:string,w:number,r?:number,e=era(g))=>g.effects.find(x=>base(x.id)===id&&x.era<=e&&x.who===w&&(r===undefined||r===x.room))
export const invite=(g:Game,w:number,e=era(g))=>effect(g,'invite',w,undefined,e)?.room
export const ability=(g:Game,k:string)=>g.players[g.active].abilities.some(x=>base(x)===k)
export const isTool=(k:string)=>plans.some(p=>p.tool===k)
export const isMaterial=(k:string)=>plans.some(p=>p.material===k)
export const hasSpace=(g:Game,w:number)=>g.items.filter(x=>x.who===w&&!x.worn).length<3
export const roomCards=(g:Game,r:number)=>g.table.filter(x=>x.room===r)
export const at=(g:Game)=>g.players[g.active].room
export const occupied=(g:Game)=>g.used.includes(at(g))&&g.quick!==at(g)
export const steps=(g:Game,r:number)=>g.passage?0:path(at(g),r).length
export const neighbors=(r:number)=>rooms.map((_,i)=>i).filter(n=>path(r,n).length===1)
export const recommended=(g:Game)=>[goal(g).plan.material,goal(g).plan.tool,'lesson'+person(g)+'1','kit','invite','ribbon']
export function shuffle<T>(list:T[],seed:number,t:number){
 const result=list.slice()
 for(let i=list.length-1;i>0;i--){const j=Math.floor(random(seed,t,i)*(i+1));[result[i],result[j]]=[result[j],result[i]]}
 return result
}
export function start(goalId=0,seed=416,guest=-1){
 const goal=goals[goalId], {material,tool}=goal.plan
 const piles=decks.map((deck,i)=>{
  const pool=shuffle(deck,seed,i+28),top:string[]=[]
  const featured=[['lesson'+goal.who+'1',material,'invite',...(guest>=0?['note']:[])],['kit','kit',tool,'ribbon'],[tool,'ribbon']][i]
  for(const key of featured){
   const j=pool.findIndex(k=>base(k)===key)
   if(j>=0)top.push(...pool.splice(j,1))
  }
  return top.concat(pool)
 })
 const hand=piles[0].splice(0,5)
 return {goalId,seed,guest,turn:1,done:false,players:[{room:5,abilities:[] as string[]}],active:0,hand,
  doors:3,plays:3,piles,drawn:5,swapped:false,used:[] as number[],picked:[] as number[],quick:-1,passage:false,
  table:[] as Acquisition[],items:[] as Ownership[],lessons:[] as Learning[],effects:[] as Effect[],projects:[] as Project[],
  places:[0,1,2].map(()=>homes.slice()),history:[] as Report[],quality:{} as Record<string,number>,
  assisted:false,contributors:[] as number[],unused:0,last:'',played:0}
}
export function draw(g:Game){
 const p=g.piles[era(g)]
 while(g.hand.length<5&&p.length){g.hand.push(p.shift()!);g.drawn++}
}
export function recycle(g:Game,id:string){
 const e=source(id)
 if(e>=0)g.piles[e].push(id)
 delete g.quality[id]
}
export function odds(g:Game,w:number,r:number,type='claim',e=era(g)){
 const has=(k:string)=>!!effect(g,k,w,r,e)
 if(homes[w]===r||effect(g,'sure',w,undefined,e))return 1
 const offset=Number(has('note'))+2*Number(has('family'))-Number(has('music'))+
 (type==='claim'?2*Number(has('curious'))-2*Number(has('drawer'))+Number(ability(g,'collector')):0)+
 (type==='study'?Number(has('lamp'))+Number(ability(g,'scholar')):0)-
 (type==='craft'&&project(g,w,e)&&plans[project(g,w,e)!.plan].skill===2?2*Number(has('fright')):0)
 return Math.max(1,Math.min(6,affinity[r][w]-offset))
}
export const percent=(n:number)=>Math.round(100*(7-n)/6)+'%'
export function consequence(g:Game,id:string){
 const l=g.lessons.find(l=>l.id===id)
 if(!l)return {lessons:[],items:[]}
 const lessons=g.lessons.filter(x=>x.who===l.who&&x.skill===l.skill&&x.level>=l.level)
 return {lessons,items:g.items.filter(i=>i.requires.some(d=>lessons.some(x=>x.id===d)))}
}
export const publications=(g:Game)=>g.items.filter(x=>x.era<=era(g)&&base(x.id).startsWith('lesson')&&homes[x.who]===at(g)&&era(g)===2)
export function targets(g:Game,k:string,w:number){
 if(k==='resource')return g.piles.flat().filter(x=>isMaterial(base(x)))
 if(k==='unlock')return g.piles[era(g)].filter(x=>isTool(base(x)))
 if(k==='foresight')return g.piles[era(g)].slice(0,3)
 if(['steal','ribbon','anchor','attachment','case'].includes(k))return items(g,w).map(x=>x.id)
 return []
}
export function issue(g:Game,a:Action):string{
 const r=at(g),w=a.who??person(g),id=a.id??'',k=base(id),extra=a.extra??''
 if(g.done)return 'This story has ended.'
 if(a.op==='end')return ''
 if(a.op==='walk')return a.room===undefined||!rooms[a.room]||a.room===r||steps(g,a.room)>g.doors?'Out of reach this turn.':''
 if(a.op==='redraw')return g.swapped||g.used.length||g.picked.length||!g.hand.includes(id)?'Exchange once before playing or collecting.':''
 if(a.op==='take'){
  if(g.picked.includes(r))return 'Already collected here this turn.'
  if(![...publications(g),...roomCards(g,r)].some(x=>x.id===id))return 'Visit the correct room to collect.'
  return g.hand.length>=5&&!g.hand.includes(extra)?'Choose a card to return to its deck.':''
 }
 if(a.op==='drop')return !items(g,w).some(x=>x.id===id)||roomCards(g,r).length>=3||g.places[era(g)][w]!==r?'Meet the resident in a room with space.':''
 if(!g.plays)return 'No placements left.'
 if(occupied(g))return 'Already played here. Walk to another room.'
 if(a.op==='rewrite')return g.lessons.some(l=>l.id===id&&l.era===era(g)&&l.room===r)?'':'Visit the original room in its decade.'
 if(a.op==='project')return plans.some(p=>p.id===id)&&!g.projects.some(p=>p.who===w&&plans[p.plan].id===id)?'':'This project is already assigned.'
 if(!g.hand.includes(id))return 'Missing card.'
 if(kind(k)==='Object'&&roomCards(g,r).length>=3)return 'The three object slots are full.'
 if(k==='echo'&&!g.last)return 'Play a resident modifier first.'
 if(['resource','unlock','foresight','steal','ribbon','anchor','attachment','case'].includes(k)&&!targets(g,k,w).includes(extra))return 'Choose an available object first.'
 if(k==='resource'&&g.hand.length<2)return 'Requires a second card.'
 if(kind(k)==='Resident'&&!['attachment','case','invite'].includes(k)&&g.effects.filter(x=>x.room===r&&x.who===w&&x.id.split(':')[0] in npcEffects).length>=2)return 'Two modifiers already occupy this cell.'
 return ''
}
// Mutates only the supplied working copy. UI commits immutable snapshots for undo.
export function perform(g:Game,a:Action):boolean{
 if(issue(g,a))return false
 const r=at(g),w=a.who??person(g),id=a.id??'',k=base(id),extra=a.extra??'',e=era(g)
 const remove=(id:string)=>g.hand.splice(g.hand.indexOf(id),1)
 const take=(id:string)=>{const item=g.items.find(x=>x.id===id);if(item)g.quality[id]=item.quality;g.items=g.items.filter(x=>x.id!==id);g.hand.push(id)}
 switch(a.op){
 case 'end':resolve(g);return true
 case 'walk':g.doors-=steps(g,a.room!);g.passage=false;g.players[g.active].room=a.room!;return true
 case 'redraw':remove(id);recycle(g,id);draw(g);g.swapped=true;return true
 case 'take':
  if(g.hand.length===5){remove(extra);recycle(g,extra)}
  g.table=g.table.filter(x=>x.id!==id);take(id);g.picked.push(r);return true
 case 'drop':
  g.quality[id]=g.items.find(x=>x.id===id)!.quality
  g.items=g.items.filter(x=>x.id!==id);g.table.push({room:r,who:-1,id,skill:w});return true
 }
 g.plays--;g.used.push(r);g.played++
 if(a.op==='rewrite'){
  const c=consequence(g,id)
  g.lessons=g.lessons.filter(l=>!c.lessons.includes(l))
  g.items=g.items.filter(x=>!c.items.includes(x));return true
 }
 if(a.op==='project'){
  g.projects=g.projects.filter(p=>p.who!==w)
  g.projects.push({who:w,plan:plans.findIndex(p=>p.id===id),room:r,era:e});return true
 }
 remove(id)
 if(kind(id)==='Object'){
  g.table.push({id,room:r,who:w,skill:a.skill??w});return true
 }
 const owner=g.players[g.active]
 if(abilities.includes(k)){
  if(owner.abilities.length===2)recycle(g,owner.abilities.shift()!)
  owner.abilities.push(id);return true
 }
 if(k==='hour'){g.doors++;g.plays+=2}
 else if(k==='quick'){g.quick=r;g.plays+=2}
 else if(k==='passage')g.passage=true
 else if(k==='steal')take(extra)
 else if(k==='foresight'){const p=g.piles[e];p.splice(p.indexOf(extra),1);p.unshift(extra)}
 else if(k==='resource'||k==='unlock'){
  if(k==='resource')recycle(g,g.hand.pop()!)
  const pile=g.piles[source(extra)];pile.splice(pile.indexOf(extra),1);g.hand.push(extra)
 }
 else if(['ribbon','attachment','case','anchor'].includes(k)){
  const item=g.items.find(x=>x.id===extra)!
  if(k==='anchor')item.requires=[];else item.protected=true
 }
 else{
  const key=k==='echo'?g.last:k
  if(key==='invite')g.effects=g.effects.filter(x=>{if(x.who===w&&base(x.id)==='invite'){recycle(g,x.id);return false}return true})
  if(k in npcEffects)g.last=k
  const short=['sure','chance','spark'].includes(key)
  g.effects.push({id:k==='echo'?key+':echo:'+g.turn:id,who:w,room:r,era:e,until:short?g.turn:9})
  if(k==='sure')g.assisted=true
  if(k!=='echo')return true
 }
 recycle(g,id)
 return true
}
export function resolve(g:Game){throw Error('pending')}
