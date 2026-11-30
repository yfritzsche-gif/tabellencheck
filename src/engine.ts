import {correct,parseQuantity,unitText} from './answers.ts';
export type Kind='quickfire'|'estimate'|'booster'|'risk';
export type RoundAnswer={id:string;input:string;correct:boolean;delta:number;answer:string;explanation:string;relativeError?:number};
export type ActiveRound={kind:Kind;ids:string[];index:number;phase:'bet'|'answer'|'result';deadline:number;stake:number;startBalance:number;answers:RoundAnswer[]};
export type Player={version:2;name:string;points:number;streak?:number;attempts:Record<string,{tries:number;solved:boolean;hints:number;lastInput?:string}>;events:{id:string;label:string;delta:number;at:number}[];active:ActiveRound|null;completed:Partial<Record<Kind,RoundAnswer[]>>};
export function fresh(name:string):Player{return {version:2,name:name.trim().slice(0,24)||'Mein Spiel',points:0,streak:0,attempts:{},events:[],active:null,completed:{}};}
export {correct} from './answers.ts';
export const HINT_COSTS=[2,4,8] as const;
export function estimateScore(input:string,target:number,unit=''){const n=parseQuantity(input,unit);if(n===null||n<0||!(target>0))return {delta:-3,error:Infinity};const error=Math.abs(n-target)/target;return {delta:error<=.1+1e-10?10:error<=.25+1e-10?5:-3,error};}
export function buyHint(p:Player,q:{id:string;stage:number},tier:number,now=Date.now()):Player{
 if(p.active||q.stage===0||q.stage===5||tier<1||tier>3)return p;const prev=p.attempts[q.id]||{tries:0,solved:false,hints:0};if(prev.solved||tier!==prev.hints+1)return p;const cost=q.stage===0||q.stage===5?0:HINT_COSTS[tier-1];return {...p,points:p.points-cost,streak:cost?0:p.streak,attempts:{...p.attempts,[q.id]:{...prev,hints:tier}},events:cost?[...p.events,{id:'hint-'+q.id+'-'+tier,label:'Tipp '+tier+' · Auftrag '+q.id,delta:-cost,at:now}]:p.events};
}
export function standard(p:Player,q:{id:string;stage:number;answer:string;unit?:string},input:string,_hints:number,now=Date.now()):Player{
 if(p.active)return p;const prev=p.attempts[q.id]||{tries:0,solved:false,hints:0};const numeric=parseQuantity(input,q.unit);const signature=numeric!==null?'number:'+numeric:unitText(input);if(prev.lastInput===signature&&!prev.solved)return p;
 const ok=correct(input,q.answer,q.unit);const scored=q.stage>0&&q.stage<5&&!prev.solved;const clean=scored&&ok&&prev.tries===0&&prev.hints===0;const streak=scored?(clean?(p.streak||0)+1:0):(p.streak||0);const combo=clean&&streak%3===0?5:0;const delta=scored?(ok?10+combo:-3):0;
 return {...p,points:p.points+delta,streak,attempts:{...p.attempts,[q.id]:{...prev,tries:prev.tries+1,solved:prev.solved||ok,lastInput:signature}},events:scored?[...p.events,{id:'attempt-'+q.id+'-'+(prev.tries+1),label:ok?'Auftrag '+q.id+(combo?' · Dreierserie +5':''):'Falsche Antwort · Auftrag '+q.id,delta,at:now}]:p.events};
}
export function startRound(p:Player,kind:Kind,ids:string[],now=Date.now()):Player{
 if(p.active||p.completed[kind]||!ids.length)return p;return {...p,active:{kind,ids,index:0,phase:kind==='booster'||kind==='risk'?'bet':'answer',deadline:now+((kind==='booster'||kind==='risk')?30:kind==='quickfire'?45:60)*1000,stake:0,startBalance:p.points,answers:[]}};
}
export function lockStake(p:Player,stake:number,now=Date.now()):Player{
 const a=p.active;if(!a||a.phase!=='bet')return p;
 const allowed=a.kind==='booster'?[0,5,10,20].filter(n=>n<=Math.max(0,a.startBalance)):[0,Math.floor(Math.max(0,a.startBalance)/2),Math.max(0,a.startBalance)];
 const s=now>=a.deadline?0:allowed.includes(stake)?stake:0;
 return {...p,active:{...a,stake:s,phase:'answer',deadline:(now>=a.deadline?a.deadline:now)+90000}};
}
export function settle(p:Player,q:{id:string;answer:string|number;explanation:string;unit?:string},input:string,now=Date.now()):Player{
 const a=p.active;if(!a||a.phase!=='answer'||a.ids[a.index]!==q.id)return p;
 const actual=now>=a.deadline?'':input;let ok=correct(actual,q.answer,q.unit),delta=0,error:number|undefined;
 if(a.kind==='quickfire')delta=ok?5:-3;
 else if(a.kind==='estimate'){const r=estimateScore(actual,Number(q.answer),q.unit);delta=r.delta;error=r.error;ok=delta===10;}
 else delta=ok?a.stake:-a.stake;
 const result:RoundAnswer={id:q.id,input:actual,correct:ok,delta,answer:String(q.answer),explanation:q.explanation,...(error!==undefined?{relativeError:Number.isFinite(error)?error:1e9}:{})};
 return {...p,points:p.points+delta,events:[...p.events,{id:a.kind+'-'+q.id,label:({quickfire:'Schnellfeuer',estimate:'Schätzen',booster:'Booster',risk:'Risiko'})[a.kind],delta,at:now}],active:{...a,phase:'result',answers:[...a.answers,result]}};
}
export function advanceRound(p:Player,now=Date.now()):Player{
 const a=p.active;if(!a||a.phase!=='result')return p;
 if(a.index+1>=a.ids.length)return {...p,active:null,completed:{...p.completed,[a.kind]:a.answers}};
 return {...p,active:{...a,index:a.index+1,phase:'answer',deadline:now+(a.kind==='quickfire'?45000:60000)}};
}
