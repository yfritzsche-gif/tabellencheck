/** Accept formatting variants while preserving the meaning of a supplied unit. */
const plain=(s:string)=>s.normalize('NFKC').trim().toLowerCase().replace(/[−–—]/g,'-');
export function unitText(raw:string):string{return plain(raw).replace(/euros?\b|eur\b/g,'€').replace(/\b(pro|je|per)\b/g,'/').replace(/tonnen?\b|tonne\b/g,'t').replace(/kilogramm(?:e|en)?\b/g,'kg').replace(/gramm(?:e|en)?\b/g,'g').replace(/lastkilometer(?:n)?\b|kilometer(?:n)?\b/g,'km').replace(/meter(?:n)?\b/g,'m').replace(/produktivstunden?\b|stunden?\b|std\.?\b/g,'h').replace(/tage(?:n)?\b|tag\b/g,'d').replace(/\s|\./g,'').replace(/\/1(?=[a-z])/g,'/');}
type Unit={dimension:string;factor:number};
function unit(raw:string):Unit|null{const s=unitText(raw);const units:Record<string,Unit>={'€':{dimension:'money',factor:1},'cent':{dimension:'money',factor:.01},'ct':{dimension:'money',factor:.01},'kg':{dimension:'mass',factor:1},'g':{dimension:'mass',factor:.001},'t':{dimension:'mass',factor:1000},'km':{dimension:'distance',factor:1},'min':{dimension:'time',factor:1/60},'m':{dimension:'distance',factor:.001},'h':{dimension:'time',factor:1},'d':{dimension:'days',factor:1}};
 if(units[s])return units[s];if(s.startsWith('€/')){const denominator=units[s.slice(2)];return denominator?{dimension:'money/'+denominator.dimension,factor:1/denominator.factor}:null}return null;}
export function parseQuantity(input:string,expectedUnit=''):number|null{
 const s=plain(input).replace(/^(?:ca\.?|circa|rund)\s*/,'');const found=s.match(/[+-]?(?:\d[\d\s.,'’]*|[.,]\d+)/);if(!found||found.index===undefined)return null;
 let number=found[0].replace(/[\s'’]/g,'');const rest=(s.slice(0,found.index)+s.slice(found.index+found[0].length)).trim();
 if(number.includes(',')&&number.includes('.')){const decimal=number.lastIndexOf(',')>number.lastIndexOf('.')?',':'.';const grouping=decimal===','?'.':',';number=number.split(grouping).join('').replace(decimal,'.');}
 else if(number.includes(',')){if((number.match(/,/g)||[]).length>1)return null;number=number.replace(',','.');}
 else if(/^[+-]?[1-9]\d{0,2}(?:\.\d{3})+$/.test(number))number=number.replace(/\./g,'');
 if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(number))return null;const n=Number(number);if(!Number.isFinite(n))return null;
 if(!rest)return n;if(!expectedUnit)return /^(?:zone|preis|wert)$/.test(rest)?n:null;
 const supplied=unit(rest),expected=unit(expectedUnit);if(!supplied||!expected)return null;
 if(supplied.dimension===expected.dimension)return n*supplied.factor/expected.factor;
 // The field already states €/t or €/km; an additional Euro suffix is sufficient.
 if(supplied.dimension==='money'&&expected.dimension.startsWith('money/'))return n*supplied.factor;
 return null;
}
function textAnswer(input:string){let s=unitText(input);if(s.includes('€'))return s;s=plain(input).replace(/\b(bühne|buehne)\b/g,'').replace(/\s|[.,:]/g,'').replace(/^-|-$/g,'');if(['nichtanwendbar','neinnichtanwendbar','nein'].includes(s))return 'nein';return s.replace(/(?:kg|kilogramm)$/g,'').replace(/bis/g,'-').replace(/\s/g,'');}
export function correct(input:string,expected:string|number,expectedUnit=''):boolean{
 const n=Number(expected);if(String(expected).trim()!==''&&Number.isFinite(n)){const actual=parseQuantity(input,expectedUnit);return actual!==null&&Math.abs(actual-n)<.005;}
 return textAnswer(input)===textAnswer(String(expected));
}
