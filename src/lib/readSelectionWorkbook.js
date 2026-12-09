import {unzipSync,strFromU8} from 'fflate';
const choices=['Original','A','B','C','Custom'];
export async function readSelectionWorkbook(file){
 if(file.size>15*1024*1024)throw new Error('Workbook exceeds 15 MB.');
 let expanded=0,entries=0;
 const files=unzipSync(new Uint8Array(await file.arrayBuffer()),{filter:f=>{expanded+=f.originalSize;entries++;if(expanded>40*1024*1024||entries>500)throw new Error('Workbook archive exceeds safe limits.');return f.originalSize<25*1024*1024&&/^xl\/(sharedStrings.xml|worksheets\/sheet\d+\.xml)$/.test(f.name)}});
 const xml=data=>{const doc=new DOMParser().parseFromString(strFromU8(data),'application/xml');if(doc.querySelector('parsererror'))throw new Error('Invalid workbook XML');return doc};
 const strings=files['xl/sharedStrings.xml']?[...xml(files['xl/sharedStrings.xml']).querySelectorAll('si')].map(n=>n.textContent||''):[];
 const rows=[];for(const [name,data] of Object.entries(files)){if(!name.startsWith('xl/worksheets/'))continue;for(const row of xml(data).querySelectorAll('row')){const cols={};for(const c of row.querySelectorAll('c')){const key=c.getAttribute('r')?.replace(/\d/g,'');cols[key]=c.getAttribute('t')==='s'?strings[Number(c.querySelector('v')?.textContent)]:c.querySelector('is')?.textContent||c.querySelector('v')?.textContent||''}
 if(!String(cols.A).startsWith('CH-'))continue;
 const pick=(lang)=>{const option=cols[lang==='en'?'Q':'R'];if(!choices.includes(option))throw new Error('Invalid selection for '+cols.A);const column=lang==='en'?{Original:'H',A:'J',B:'L',C:'N',Custom:'S'}:{Original:'I',A:'K',B:'M',C:'O',Custom:'T'};return cols[column[option]]||''};
 rows.push({id:cols.A,approval:cols.X,en:pick('en'),th:pick('th')});}}
 if(!rows.length)throw new Error('No stable content IDs found.');return rows;
}
