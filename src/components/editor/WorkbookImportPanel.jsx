import {useState} from 'react';
import {readSelectionWorkbook} from '@/lib/readSelectionWorkbook';
import {previewSelections} from '@/lib/editorialSelection';
import registry from '@/data/editorialRegistry.json';
export default function WorkbookImportPanel({current,onApply}){
 const [result,setResult]=useState(null),[error,setError]=useState('');
 return <details className="border border-[#D8D0C5] bg-[#F7F2EA] p-4 text-[#4A3B34]"><summary>Import approved copy workbook</summary><p className="my-3">Only Approved, unlocked selections are eligible. Import changes the draft, never the live site. Source-literal mappings are reported for code review.</p><input type="file" accept=".xlsx" aria-label="Copy selection workbook" onChange={async e=>{try{setError('');setResult(previewSelections(await readSelectionWorkbook(e.target.files[0]),registry,current))}catch(err){setError(err.message);setResult(null)}}}/>{error&&<p role="alert">{error}</p>}{result&&<div><p>{result.changes.length} language-specific changes; {result.conflicts.length} conflicts.</p><ul className="max-h-60 overflow-auto">{result.conflicts.map((c,i)=><li key={i}>{c}</li>)}{result.changes.map(c=><li key={c.id+c.lang}>{c.key} ({c.lang}): {c.value}</li>)}</ul><button type="button" disabled={Boolean(result.conflicts.length)||!result.changes.length} onClick={()=>{onApply(result.changes);setResult(null)}}>Apply reviewed changes to draft</button></div>}</details>
}
