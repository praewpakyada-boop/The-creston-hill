"""Generate owner-selection XLSX files from the reviewed source inventory. Requires openpyxl."""
from pathlib import Path
import json,glob,collections,re,os
from openpyxl import Workbook,load_workbook
from openpyxl.styles import Font,PatternFill,Alignment,Protection
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.workbook.properties import CalcProperties
ROOT=Path(__file__).resolve().parents[2]; OUT=Path(os.environ.get('EDITORIAL_OUTPUT','/home/vercel-sandbox/deliverables'));OUT.mkdir(exist_ok=True,parents=True)
inv=json.loads((ROOT/'docs/renovation/content-inventory.json').read_text());registry={r['id']:r for r in json.loads((ROOT/'src/data/editorialRegistry.json').read_text())}
technical=set(json.loads((ROOT/'docs/renovation/technical-reference-locks.json').read_text()))
for ident in technical:
 if ident in registry:registry[ident]['locked']=True
proposal_file=ROOT/'docs/renovation/editorial-proposals.json'
proposals={r['id']:r for r in json.loads(proposal_file.read_text())} if proposal_file.exists() else {r['id']:r for f in glob.glob('/tmp/creston-options/*.json') for r in json.load(open(f))}
proposals.update({r['id']:r for f in glob.glob('/tmp/creston-options-repair/*.json') for r in json.load(open(f))})
proposals.update({r['id']:r for f in glob.glob('/tmp/creston-options-final-repair/*.json') for r in json.load(open(f))})
headers=['Stable content ID','Page','English route','Thai route','Section','Component','Content type','Current English','Current Thai','A — Poetic Intellectualism EN','A — Poetic Intellectualism TH','B — Architectural Editorial EN','B — Architectural Editorial TH','C — Restrained Minimalism EN','C — Restrained Minimalism TH','Recommended option','English selection','Thai selection','Custom English','Custom Thai','Final English','Final Thai','Locked or editable','Owner approval','Source file and key','Editorial notes']
w=Workbook();summary=w.active;summary.title='Summary';w.calculation=CalcProperties(calcId=191029,fullCalcOnLoad=True)
summary.append(['THE CRESTON HILL — Owner Copy Selection','Source snapshot '+inv['baseline']]);summary.append(['Selections','Original by default; EN and TH are independent. No proposed wording is published.']);summary.append(['Approval','Only Approved rows are eligible for draft import. Locked cells are protected; worksheet protection is not encryption.']);summary.append(['Coverage caveat','Source extraction includes central copy and source literals, including administrative UI. Unpaired literals need bilingual/context review; dynamic/generated strings may require manual inventory reconciliation.']);summary.append(['Routes','* means shared or multi-route; source literals need route-context reconciliation. Do not treat this automated inventory as a certified exhaustive rendered-content audit.']);summary.append(['Missing photo archive','Media workbook is blocked, not a completed nine-photo review.']);summary.append(['Page','Total','Locked','Editable','Approved','Pending','Missing alternative sets'])
groups=collections.defaultdict(list)
for row in inv['rows']:groups[row['page']].append(row)
for group,rows in groups.items():
 name=re.sub(r'[\\/*?:\[\]]',' ',group)[:27];base=name;n=1
 while name in w.sheetnames:n+=1;name=base[:24]+' '+str(n)
 s=w.create_sheet(name);s.append(headers);s.freeze_panes='J2';s.auto_filter.ref=f'A1:Z{len(rows)+1}'
 selection=DataValidation(type='list',formula1='"Original,A,B,C,Custom"');approval=DataValidation(type='list',formula1='"Pending,Approved,Revise,Rejected,Locked"');s.add_data_validation(selection);s.add_data_validation(approval)
 missing=0
 for i,r in enumerate(rows,2):
  locked=registry.get(r['id'],r)['locked'];p=proposals.get(r['id']);opts=[r['en'],r['th']]*3 if locked else [p.get(k,'') if p else '' for k in ['A_en','A_th','B_en','B_th','C_en','C_th']]
  if not locked and (not all(opts) or len(set(opts[0::2]))<3 or len(set(opts[1::2]))<3):missing+=1
  notes=r['notes']+(' LOCKED: use original.' if locked else ' AI-generated proposals: human bilingual/factual review required before approval.')
  s.append([r['id'],r['page'],r['route'],r['thaiRoute'],r['section'],r['component'],r['type'],r['en'],r['th'],*opts,'Original' if locked else 'A','Original','Original','','',f'=IF(Q{i}="A",J{i},IF(Q{i}="B",L{i},IF(Q{i}="C",N{i},IF(Q{i}="Custom",S{i},H{i}))))',f'=IF(R{i}="A",K{i},IF(R{i}="B",M{i},IF(R{i}="C",O{i},IF(R{i}="Custom",T{i},I{i}))))','Locked' if locked else 'Editable','Locked' if locked else 'Pending',r['source']+'#'+r['key'],notes])
  if not locked:
   for col in ['Q','R','S','T','X']:s[f'{col}{i}'].protection=Protection(locked=False)
   selection.add(f'Q{i}:R{i}');approval.add(f'X{i}')
  s.row_dimensions[i].height=74
  for cell in s[i]:
   cell.alignment=Alignment(vertical='top',wrap_text=True)
   if cell.column not in (21,22):cell.data_type='s' if isinstance(cell.value,str) else cell.data_type
 for c in s[1]:c.font=Font(bold=True,color='F7F2EA');c.fill=PatternFill('solid',fgColor='4A3B34')
 for col in ['H','I','J','K','L','M','N','O','S','T','U','V','Z']:s.column_dimensions[col].width=58
 for col in ['A','B','C','D','E','F','G','P','Q','R','W','X','Y']:s.column_dimensions[col].width=25
 s.protection.sheet=True;s.protection.autoFilter=False;s.protection.selectUnlockedCells=False
 end=len(rows)+1;summary.append([group,len(rows),sum(registry.get(r['id'],r)['locked'] for r in rows),sum(not registry.get(r['id'],r)['locked'] for r in rows),f'=COUNTIF(\'{name}\'!X2:X{end},"Approved")',f'=COUNTIF(\'{name}\'!X2:X{end},"Pending")',missing])
summary.append(['TOTAL',len(inv['rows']),sum(registry.get(r['id'],r)['locked'] for r in inv['rows']),sum(not registry.get(r['id'],r)['locked'] for r in inv['rows'])]);summary.freeze_panes='A8';summary.column_dimensions['A'].width=43;summary.column_dimensions['B'].width=100
for row in summary:
 for c in row:c.alignment=Alignment(wrap_text=True,vertical='top')
summary.row_dimensions[4].height=50;summary.row_dimensions[5].height=40
w.save(OUT/'THE_CRESTON_HILL_Master_Copy_Selection.xlsx')
m=Workbook();s=m.active;s.title='Editorial Collection';s.append(['Asset ID','Original filename','Thumbnail','Resolution','Aspect ratio','Recommended page / section','Crop / focal point','Title A EN','Title A TH','Title B EN','Title B TH','Title C EN','Title C TH','Caption EN','Caption TH','Alt EN','Alt TH','Quality','Embedded text / watermark','Authenticity','Publication rights','Owner approval','Blocker'])
for i in range(1,10):s.append([f'ED-{i:03d}']+['Not assessed — archive missing']*21+['Supply THE_CRESTON_HILL_Editorial_09_Unique.zip; no image published.'])
s.freeze_panes='B2';s.auto_filter.ref='A1:W10'
for col in range(1,24):s.column_dimensions[__import__('openpyxl').utils.get_column_letter(col)].width=32
note=m.create_sheet('Status');note.append(['BLOCKED — NOT A COMPLETED MEDIA REVIEW']);note.append(['The archive was not attached or found in the accessible workspace. IDs are reserved slots, not invented photographs.']);note.append(['Existing Architectural Collection is unchanged. ARCH ID-to-filename mapping and approved manual require owner-supplied verification.']);note.column_dimensions['A'].width=130
m.save(OUT/'THE_CRESTON_HILL_Editorial_Media_Selection.xlsx')
check=load_workbook(OUT/'THE_CRESTON_HILL_Master_Copy_Selection.xlsx');assert sum(s.max_row-1 for s in check if s.title!='Summary')==len(inv['rows']);print('Wrote',len(inv['rows']),'rows;',len(proposals),'proposal sets available')
