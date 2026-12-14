import {evaluate,modules} from './logic.js';
import {createMachine} from './turing.js';
const leaf=(id,ok)=>({id,ok});
const node=(key,v,f)=>({key,v,f});
const auth=(m,next)=>node('u',node('c',next,leaf(m+'02',false)),leaf(m+'01',false));
export const trees={G:auth('G',node('t',leaf('G03',true),node('a',leaf('G05',true),leaf('G04',false)))),R:auth('R',node('a',leaf('R03',true),node('t',node('r',leaf('R06',true),leaf('R05',false)),leaf('R04',false)))),C:auth('C',node('a',node('h',leaf('C05',true),leaf('C04',false)),leaf('C03',false))),A:auth('A',node('t',node('d',leaf('A04',true),leaf('A03',false)),node('a',node('d',leaf('A07',true),leaf('A06',false)),leaf('A05',false))))};
export const keys=['u','c','t','a','r','d','h'];
export const root=node('M=G',trees.G,node('M=R',trees.R,node('M=C',trees.C,trees.A)));
export function walk(bits,m){let n=trees[m],path=[];while(n.key){let v=!!bits[keys.indexOf(n.key)];path.push([n.key,v]);n=v?n.v:n.f;}return {...n,path};}
export function leaves(p=[.9,.95,.85,.15,.4,.2,.8]){let rows=[];function visit(n,path,m){if(n.key){visit(n.v,[...path,[n.key,true]],m);visit(n.f,[...path,[n.key,false]],m);}else{let factors=[.25,...path.map(([k,v])=>v?p[keys.indexOf(k)]:1-p[keys.indexOf(k)])];rows.push({...n,m,path,count:2**(7-path.length),factors,prob:factors.reduce((a,b)=>a*b,1)});}}for(let m of Object.keys(trees))visit(trees[m],[],m);return rows.sort((a,b)=>a.id.localeCompare(b.id));}
export function verify(){let hits={},errors=[],counts={};for(let m of Object.keys(trees)){counts[m]=[0,0];for(let i=0;i<128;i++){let b=i.toString(2).padStart(7,'0').split('').map(Number),w=walk(b,m),tm=createMachine(b,m);while(!tm.snapshot().halted)tm.step();let e=evaluate(b,m).accepted;if(w.ok!==e||tm.snapshot().accepted!==e)errors.push(b.join('')+m);hits[w.id]=(hits[w.id]||0)+1;counts[m][e?0:1]++;}}for(let l of leaves())if(hits[l.id]!==l.count)errors.push(l.id);return {errors,counts,hits};}
