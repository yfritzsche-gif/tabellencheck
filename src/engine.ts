export type Kind='quickfire'|'estimate'|'booster'|'risk';
export type RoundAnswer={id:string;input:string;correct:boolean;delta:number;answer:string;explanation:string;relativeError?:number};
export type ActiveRound={kind:Kind;ids:string[];index:number;phase:'bet'|'answer'|'result';deadline:number;stake:number;startBalance:number;answers:RoundAnswer[]};
export type Player={version:2;name:string;points:number;attempts:Record<string,{tries:number;solved:boolean;hints:number}>;events:{id:string;label:string;delta:number;at:number}[];active:ActiveRound|null;completed:Partial<Record<Kind,RoundAnswer[]>>};
export function fresh(name:string):Player{return {version:2,name:name.trim().slice(0,24)||'Mein Spiel',points:0,attempts:{},events:[],active:null,completed:{}};}
export function correct(input:string,expected:string|number){const a=input.trim().toLowerCase().replace(/\s/g,'').replace(',','.');const n=Number(expected);return String(expected).trim()!==''&&!Number.isNaN(n)?a!==''&&Number.isFinite(Number(a))&&Math.abs(Number(a)-n)<.005:a===String(expected).trim().toLowerCase().replace(/\s/g,'').replace(',','.');}
export function estimateScore(input:string,target:number){const n=Number(input.trim().replace(',','.'));if(!input.trim()||!Number.isFinite(n)||n<0||!(target>0))return {delta:0,error:Infinity};const error=Math.abs(n-target)/target;return {delta:error<=.1+1e-10?10:error<=.25+1e-10?5:0,error};}
export function standard(p:Player,q:{id:string;stage:number;answer:string},input:string,hints:number,now=Date.now()):Player{
 if(p.active)return p;const prev=p.attempts[q.id]||{tries:0,solved:false,hints:0};const ok=correct(input,q.answer);const delta=ok&&!prev.solved&&q.stage>0&&q.stage<5?10:0;
 return {...p,points:p.points+delta,attempts:{...p.attempts,[q.id]:{tries:prev.tries+1,solved:prev.solved||ok,hints:Math.max(prev.hints,hints)}},events:delta?[...p.events,{id:'standard-'+q.id,label:'Auftrag '+q.id,delta,at:now}]:p.events};
}
export function startRound(p:Player,kind:Kind,ids:string[],now=Date.now()):Player{
 if(p.active||p.completed[kind]||!ids.length)return p;return {...p,active:{kind,ids,index:0,phase:kind==='booster'||kind==='risk'?'bet':'answer',deadline:now+((kind==='booster'||kind==='risk')?30:kind==='quickfire'?45:60)*1000,stake:0,startBalance:p.points,answers:[]}};
}
export function lockStake(p:Player,stake:number,now=Date.now()):Player{
 const a=p.active;if(!a||a.phase!=='bet')return p;
 const allowed=a.kind==='booster'?[0,5,10,20].filter(n=>n<=a.startBalance):[0,Math.floor(a.startBalance/2),a.startBalance];
 const s=now>=a.deadline?0:allowed.includes(stake)?stake:0;
 return {...p,active:{...a,stake:s,phase:'answer',deadline:(now>=a.deadline?a.deadline:now)+90000}};
}
export function settle(p:Player,q:{id:string;answer:string|number;explanation:string},input:string,now=Date.now()):Player{
 const a=p.active;if(!a||a.phase!=='answer'||a.ids[a.index]!==q.id)return p;
 const actual=now>=a.deadline?'':input;let ok=correct(actual,q.answer),delta=0,error:number|undefined;
 if(a.kind==='quickfire')delta=ok?5:0;
 else if(a.kind==='estimate'){const r=estimateScore(actual,Number(q.answer));delta=r.delta;error=r.error;ok=delta===10;}
 else delta=ok?a.stake:-a.stake;
 const result:RoundAnswer={id:q.id,input:actual,correct:ok,delta,answer:String(q.answer),explanation:q.explanation,...(error!==undefined?{relativeError:Number.isFinite(error)?error:1e9}:{})};
 return {...p,points:Math.max(0,p.points+delta),events:[...p.events,{id:a.kind+'-'+q.id,label:({quickfire:'Schnellfeuer',estimate:'Schätzen',booster:'Booster',risk:'Risiko'})[a.kind],delta,at:now}],active:{...a,phase:'result',answers:[...a.answers,result]}};
}
export function advanceRound(p:Player,now=Date.now()):Player{
 const a=p.active;if(!a||a.phase!=='result')return p;
 if(a.index+1>=a.ids.length)return {...p,active:null,completed:{...p.completed,[a.kind]:a.answers}};
 return {...p,active:{...a,index:a.index+1,phase:'answer',deadline:now+(a.kind==='quickfire'?45000:60000)}};
}
