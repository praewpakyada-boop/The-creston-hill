import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {parse} from '@babel/parser';
import {isEditorialSource} from './source-policy.mjs';
const base='c2584d09aa8c0b4595df394d5f9e06b093625494';
const read=p=>execFileSync('git',['show',`${base}:${p}`],{maxBuffer:20e6}).toString();
const content=lang=>JSON.parse(read(`src/content/${lang}.js`).replace(/^import[^\n]+\n/,'').replace(/^\s*const \w+ = /,'').replace(/;\s*export default \w+;?\s*$/,'').replace(/\baccount\.([\w.]+)/g,(_,p)=>JSON.stringify(p.split('.').reduce((a,k)=>a?.[k],JSON.parse(read('src/content/account.json')))||'')));
// Load JSON-shaped content modules through tsx instead when computed fields occur.
const en=(await import('../../src/content/en.js')).default, th=(await import('../../src/content/th.js')).default;
const routeMap={home:'/',legacy:'/legacy',masterplan:'/masterplan',residences:'/collections',residence:'/collections/:key',residencesData:'/collections/:key',contact:'/enquiry',land:'/masterplan',location:'/location',lifestyles:'/lifestyles',legal:'/legal/:type',experiences:'/experiences',estate:'/estate',journal:'/journal',footer:'*',nav:'*',common:'*'};
const leaves=(x,p='',out={})=>{for(const[k,v]of Object.entries(x||{})){let q=p?`${p}.${k}`:k;if(typeof v==='string')out[q]=v;else if(v&&typeof v==='object')leaves(v,q,out)}return out};
const E=leaves(en),T=leaves(th);const rows=[];
const id=(f,k)=>'CH-'+crypto.createHash('sha256').update(f+'#'+k).digest('hex').slice(0,16);
function add(f,k,e,t,group,notes='',locked=false){if(!e&&!t)return;rows.push({id:id(f,k),page:group,route:routeMap[group]||'*',thaiRoute:routeMap[group]&&routeMap[group]!=='*'?'/th'+(routeMap[group]==='/'?'':routeMap[group]):'*',section:k.split('.').slice(0,3).join('.'),component:path.basename(f),type:/alt/i.test(k)?'Alt text':/meta|title/i.test(k)?'Heading / metadata':/cta|button|submit/i.test(k)?'Control label':'Copy',en:e||'',th:t||'',locked,source:f,key:k,notes});}
for(const k of new Set([...Object.keys(E),...Object.keys(T)])){const group=k.split('.')[0];const locked=/^(nav\.|cta\.|home\.hero\.(eyebrow|lines\.)|common\.(hours|phone)|footer\.(tagline|legal|pdpaController|appointment)|legal\.)/.test(k)||/crestonIv|privacy|consent|interest|\.primary$|\.submit$|\.policy|\.address|\.contact|guidelines|\.facts|\.stats|\.hero\.title$/.test(k);add('src/content/{en,th}.js',k,E[k],T[k],group,'Central bilingual copy; route usage also indexed in source references.',locked)}
const files=execFileSync('git',['ls-tree','-r','--name-only',base]).toString().split('\n').filter(f=>isEditorialSource(f)&&!/^src\/content\/(en|th)\.js$/.test(f));
const sourceRefs=[];
for(const f of files){let ast;const text=read(f);try{ast=parse(text,{sourceType:'module',plugins:['jsx','typescript'],errorRecovery:true})}catch{continue}let seq=0;const used=new Set();function walk(n,anc=[]){if(!n||typeof n!=='object')return;if(n.type==='StringLiteral'||n.type==='JSXText'||n.type==='TemplateElement') {let v=(n.value?.cooked??n.value??'').trim().replace(/\s+/g,' ');const parent=anc.at(-1);const isText=n.type==='JSXText'||(parent?.type==='JSXAttribute'&&['alt','title','aria-label','placeholder'].includes(parent.name?.name))||(parent?.type==='ConditionalExpression')||(parent?.type==='ObjectProperty'&&/title|text|label|caption|alt|description|heading|body|enTitle|thTitle|enCopy|thCopy|enAlt|thAlt|body_en|body_th|excerpt|message|error|name/.test(parent.key?.name||parent.key?.value||''));if(isText&&v&&/[A-Za-z\u0e00-\u0e7f]/.test(v)&&!/^([/.#]|https?:|[\w.-]+@|[a-z-]+:)/.test(v)&&!used.has(v)){used.add(v);const k=`literal.${n.start}`;const thai=/[\u0e00-\u0e7f]/.test(v);add(f,k,thai?'':v,thai?v:'',f.includes('/pages/')?path.basename(f).replace(/\.[^.]+$/,''):'Shared literals','Source literal; paired-language review required. '+(f.includes('editor')||/SiteEditor|CreativeStudio|Admin/.test(f)?'Owner Studio / administrative UI.':''),/legal|privacy|enquir|site-gate|editor|auth|validation/i.test(f));}}for(const[k,v]of Object.entries(n))if(k!=='loc'&&k!=='tokens'&&k!=='comments'){if(Array.isArray(v))for(const c of v)walk(c,[...anc,n]);else if(v&&typeof v==='object')walk(v,[...anc,n])}}walk(ast);sourceRefs.push({file:f,copyReferences:[...text.matchAll(/\b(?:t|h|r|c)\.([a-zA-Z][\w.]*)/g)].map(m=>m[0])})}
fs.writeFileSync('docs/renovation/content-inventory.json',JSON.stringify({baseline:base,rows,sourceRefs},null,2));console.log(rows.length,'entries',rows.filter(r=>!r.locked).length,'editable');

// Generate the browser registry from the same safe rows, never from server sources.
fs.writeFileSync('src/data/editorialRegistry.json',JSON.stringify(rows.map(({id,source,key,locked,en,th})=>({id,source,key,locked,en,th})))+'\n');
