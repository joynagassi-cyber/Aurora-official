#!/usr/bin/env python3
"""Vérifie la structure documentaire MIRACraft, pas le logiciel lui-même."""
from pathlib import Path
import re, json, collections, sys
ROOT=Path(__file__).resolve().parents[1]
SPEC=ROOT/'specs'
spec_files=sorted(SPEC.glob('*.md'))
errors=[]; warnings=[]
ids=[]; over400=[]; bad_fences=[]; links=[]; criteria=[]; visual=[]; non_acceptance=[]
# Specification numbering and per-file hygiene.
for p in spec_files:
    m=re.match(r'^(\d+)-',p.name)
    if m: ids.append(int(m.group(1)))
    lines=p.read_text(encoding='utf-8').splitlines()
    if len(lines)>400: over400.append({'file':p.name,'lines':len(lines)})
    if sum(1 for line in lines if line.strip().startswith('```'))%2: bad_fences.append(p.name)
    for no,line in enumerate(lines,1):
        # Criteria must be declared as one row/list item, not prose references.
        mat=re.match(r'^\s*(?:\|\s*([A-Z][A-Z0-9]{1,8}-\d{3})\s*\||[-*]\s+`([A-Z][A-Z0-9]{1,8}-\d{3})`\s+)',line)
        if mat:
            cid=mat.group(1) or mat.group(2)
            record={'id':cid,'file':p.name,'line':no,'text':line.strip()}
            prefix=cid.split('-')[0]
            if prefix=='VIS': visual.append(record)
            elif prefix in ('ADR','ARCH','VDEC'): non_acceptance.append(record)
            else: criteria.append(record)
# Check document identity, status, and review metadata in every specification.
missing_metadata=[]
for p in spec_files:
    text=p.read_text(encoding='utf-8')
    fields={
      'document': bool(re.search(r'^\*\*Document\s*:', text, re.M)),
      'status': bool(re.search(r'^\*\*Statut\s*:', text, re.M)),
      'type': bool(re.search(r'^\*\*Type\s*:', text, re.M)),
      'review': bool(re.search(r'^\*\*Revue documentaire\s*:', text, re.M)),
    }
    absent=[k for k,v in fields.items() if not v]
    if absent: missing_metadata.append({'file':p.name,'missing':absent})
if missing_metadata: errors.append('incomplete specification metadata: '+repr(missing_metadata))

# Check every authored local Markdown link, including README/templates/playbooks/root docs.
markdown_files=[]
for folder in ('specs','templates','playbooks','adr'):
    markdown_files += list((ROOT/folder).rglob('*.md'))
markdown_files += [p for p in ROOT.glob('*.md') if p.name!='MIRACraft-Architecture-Foundation-consolidated.md']
for p in markdown_files:
    lines=p.read_text(encoding='utf-8').splitlines()
    for no,line in enumerate(lines,1):
        for target in re.findall(r'\]\(([^)]+)\)',line):
            if target.startswith(('http://','https://','mailto:','#')): continue
            target=target.split('#',1)[0]
            if not target: continue
            links.append((p,target,no))
missing=[]
for source,target,no in links:
    q=(source.parent/target).resolve()
    if not q.exists(): missing.append({'source':str(source.relative_to(ROOT)),'target':target,'line':no})
# Unique criterion IDs.
all_criteria=criteria+visual
counts=collections.Counter(x['id'] for x in all_criteria)
duplicates={k:v for k,v in counts.items() if v>1}
# Required root docs and tools.
required=['DOCUMENTATION-STANDARD.md','INDUSTRY-STANDARDS-REGISTER.md','ARCHITECTURE-AUDIT-v1.3.md','ARCHITECTURE-BASELINE-VIEWS.md','GLOSSARY.md','DECISION-REGISTER.md','README.md','CHANGELOG.md','ARCHITECTURE-STATUS.md','MIRACraft-Architecture-Foundation-consolidated.md','TECHNICAL-ARCHITECTURE-RECOMMENDATION-v1.5.md','OPEN-SOURCE-COMPONENT-CATALOG-v1.5.md','ENGINE-IMPLEMENTATION-ROADMAP-v1.5.md','TECHNICAL-POC-PLAN-v1.5.md','TECHNICAL-RESEARCH-SOURCES-v1.5.md','TECHNICAL-DECISION-REVIEW-v1.5.md','playbooks/specification-value-gate.md','playbooks/standards-review.md','playbooks/open-source-component-selection.md']
for name in required:
    if not (ROOT/name).exists(): errors.append('missing required artifact: '+name)
expected=list(range(58))
if sorted(ids)!=expected: errors.append('spec numbering mismatch: '+repr(sorted(ids)))
if bad_fences: errors.append('unbalanced markdown fences: '+repr(bad_fences))
if missing: errors.append('broken local markdown links: '+repr(missing[:30]))
if duplicates: errors.append('duplicate acceptance/visual criterion IDs: '+repr(duplicates))
if over400: errors.append('specifications exceed 400 lines: '+repr(over400))
# Check 43 base files + eight split children.
split_map={'43':'13','44':'13','45':'14','46':'14','47':'15','48':'15','49':'17','50':'20'}
for child,parent in split_map.items():
    cp=list(SPEC.glob(child+'-*.md')); pp=list(SPEC.glob(parent+'-*.md'))
    if len(cp)!=1 or len(pp)!=1: errors.append(f'split mapping missing {parent}->{child}')
report={
 'version':'1.5','date':'2026-12-03',
 'specification_files':len(spec_files),
 'specifications_with_complete_metadata':len(spec_files)-len(missing_metadata),
 'specifications_missing_metadata':missing_metadata,
 'base_and_detail_specs':'00–50 (51 files from v1.3)',
 'technical_specs':'51–57 (7 added files; not separate deployable services)',
 'numbering':'00–57 contiguous' if sorted(ids)==expected else sorted(ids),
 'formal_acceptance_criteria':len(criteria),
 'visual_acceptance_criteria':len(visual),
 'unique_acceptance_criteria_total':len(set(x['id'] for x in all_criteria)),
 'architecture_decision_and_closure_ids_excluded_from_acceptance_count':len(non_acceptance),
 'duplicate_criterion_ids':duplicates,
 'authored_local_markdown_links_checked':len(links),
 'broken_local_markdown_links':missing,
 'balanced_markdown_fences':not bad_fences,
 'specifications_over_400_lines':over400,
 'errors':errors,
 'scope':'Contrôle documentaire uniquement : numérotation, identifiants, liens, clôture Markdown et seuil de longueur. Ne prouve ni faisabilité runtime, ni sécurité, ni conformité réglementaire, ni qualité utilisateur.'
}
(ROOT/'VERIFICATION-REPORT-v1.5.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps(report,ensure_ascii=False,indent=2))
sys.exit(1 if errors else 0)
