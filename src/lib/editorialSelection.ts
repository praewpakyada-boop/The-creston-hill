export interface SelectionRow { id: string; source: string; key: string; locked: boolean; en: string; th: string }
export interface ApprovedSelection { id: string; approval: string; en: string; th: string }
export function previewSelections(rows: ApprovedSelection[], registry: SelectionRow[], current: Record<string, Record<string,string>>) {
 const map=new Map(registry.map(r=>[r.id,r])); const changes: {id:string;lang:string;key:string;value:string}[]=[]; const conflicts:string[]=[];const seen=new Set<string>();
 for(const row of rows){const ref=map.get(row.id);if(seen.has(row.id)){conflicts.push(`${row.id}: duplicate ID`);continue}seen.add(row.id);
 if(!ref){conflicts.push(`${row.id}: unknown ID`);continue}if(ref.locked){if(row.en!==ref.en||row.th!==ref.th)conflicts.push(`${row.id}: locked`);continue}if(row.approval!=='Approved')continue;
 if(ref.source!=='src/content/{en,th}.js'){conflicts.push(`${row.id}: source literal requires reviewed code mapping; not imported`);continue}
 if(ref.key.split('.').some(k=>['__proto__','prototype','constructor'].includes(k))){conflicts.push(`${row.id}: unsafe path`);continue}
 for(const lang of ['en','th'] as const){const value=row[lang];if(typeof value!=='string'||!value.trim()){conflicts.push(`${row.id}: empty ${lang}`);continue}if(current[lang]?.[ref.key]&&current[lang][ref.key]!==ref[lang]&&current[lang][ref.key]!==value){conflicts.push(`${row.id}: ${lang} draft conflict`);continue}if(value!==ref[lang])changes.push({id:row.id,lang,key:ref.key,value})}
 }return {changes,conflicts};
}
