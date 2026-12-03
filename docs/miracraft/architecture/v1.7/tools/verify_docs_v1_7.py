#!/usr/bin/env python3
"""Vérifie l'intégrité documentaire MIRACraft (pas les moteurs runtime)."""
from pathlib import Path
import re, json, collections, sys, zipfile
ROOT=Path(__file__).resolve().parents[1]
SPEC=ROOT/'specs'
spec_files=sorted(SPEC.glob('*.md'))
errors=[]; ids=[]; over400=[]; bad_fences=[]; links=[]; criteria=[]; visual=[]; non_acceptance=[]
for p in spec_files:
    m=re.match(r'^(\d+)-',p.name)
    if m: ids.append(int(m.group(1)))
    lines=p.read_text(encoding='utf-8').splitlines()
    if len(lines)>400: over400.append({'file':p.name,'lines':len(lines)})
    if sum(1 for line in lines if line.strip().startswith('```'))%2: bad_fences.append(p.name)
    for no,line in enumerate(lines,1):
        mat=re.match(r'^\s*(?:\|\s*([A-Z][A-Z0-9]{1,8}-\d{3})\s*\||[-*]\s+`([A-Z][A-Z0-9]{1,8}-\d{3})`\s+)',line)
        if mat:
            cid=mat.group(1) or mat.group(2); rec={'id':cid,'file':p.name,'line':no}
            if cid.startswith('VIS-'): visual.append(rec)
            elif cid.startswith(('ADR-','ARCH-','VDEC-')): non_acceptance.append(rec)
            else: criteria.append(rec)
missing_metadata=[]
for p in spec_files:
    text=p.read_text(encoding='utf-8')
    fields={'document':bool(re.search(r'^\*\*Document\s*:',text,re.M)),'status':bool(re.search(r'^\*\*Statut\s*:',text,re.M)),'type':bool(re.search(r'^\*\*Type\s*:',text,re.M)),'review':bool(re.search(r'^\*\*Revue documentaire\s*:',text,re.M))}
    absent=[k for k,v in fields.items() if not v]
    if absent: missing_metadata.append({'file':p.name,'missing':absent})
if missing_metadata: errors.append('incomplete specification metadata')
markdown_files=[]
for folder in ('specs','templates','playbooks','adr'):
    markdown_files += list((ROOT/folder).rglob('*.md'))
markdown_files += [p for p in ROOT.glob('*.md') if p.name!='MIRACraft-Architecture-Foundation-consolidated.md']
for p in markdown_files:
    for no,line in enumerate(p.read_text(encoding='utf-8').splitlines(),1):
        for target in re.findall(r'\]\(([^)]+)\)',line):
            if target.startswith(('http://','https://','mailto:','#')): continue
            target=target.split('#',1)[0]
            if target: links.append((p,target,no))
missing=[{'source':str(p.relative_to(ROOT)),'target':target,'line':no} for p,target,no in links if not (p.parent/target).resolve().exists()]
counts=collections.Counter(x['id'] for x in criteria+visual); dup={k:v for k,v in counts.items() if v>1}
required=['README.md','CHANGELOG.md','ARCHITECTURE-STATUS.md','DECISION-REGISTER.md','DOCUMENTATION-STANDARD.md','INDUSTRY-STANDARDS-REGISTER.md','GLOSSARY.md','TECHNICAL-ARCHITECTURE-RECOMMENDATION-v1.7.md','OPEN-SOURCE-COMPONENT-CATALOG-v1.7.md','TECHNICAL-POC-PLAN-v1.7.md','ENGINE-IMPLEMENTATION-ROADMAP-v1.7.md','TECHNICAL-RESEARCH-SOURCES-v1.7.md','TECHNICAL-DECISION-REVIEW-v1.7.md','TECHNICAL-DECISION-REVIEW.md','TECHNICAL-ARCHITECTURE-RECOMMENDATION.md','OPEN-SOURCE-COMPONENT-CATALOG.md','TECHNICAL-POC-PLAN.md','ENGINE-IMPLEMENTATION-ROADMAP.md','TECHNICAL-RESEARCH-SOURCES.md','playbooks/supabase-first-backend-setup.md']
for name in required:
    if not (ROOT/name).exists(): errors.append('missing required artifact: '+name)
expected=list(range(58))
if sorted(ids)!=expected: errors.append('spec numbering mismatch')
if bad_fences: errors.append('unbalanced code fences: '+repr(bad_fences))
if missing: errors.append('broken local links: '+repr(missing[:20]))
if dup: errors.append('duplicate criterion ids: '+repr(dup))
if over400: errors.append('spec >400 lines: '+repr(over400))
split_map={'43':'13','44':'13','45':'14','46':'14','47':'15','48':'15','49':'17','50':'20'}
for child,parent in split_map.items():
    if len(list(SPEC.glob(child+'-*.md')))!=1 or len(list(SPEC.glob(parent+'-*.md')))!=1: errors.append(f'split mapping missing {parent}->{child}')
report={'version':'1.7','date':'2026-12-03','specification_files':len(spec_files),'specifications_with_complete_metadata':len(spec_files)-len(missing_metadata),'specifications_missing_metadata':missing_metadata,'numbering':'00–57 contiguous' if sorted(ids)==expected else sorted(ids),'formal_acceptance_criteria':len(criteria),'visual_acceptance_criteria':len(visual),'unique_acceptance_criteria_total':len(set(x['id'] for x in criteria+visual)),'duplicate_criterion_ids':dup,'authored_local_markdown_links_checked':len(links),'broken_local_markdown_links':missing,'balanced_markdown_fences':not bad_fences,'specifications_over_400_lines':over400,'required_artifacts':required,'errors':errors,'scope':'Contrôle documentaire uniquement ; ne prouve pas les performances, le runtime, les permissions Supabase réelles, la conformité légale ou la qualité créative.'}
(ROOT/'VERIFICATION-REPORT-v1.7.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps(report,ensure_ascii=False,indent=2))
sys.exit(1 if errors else 0)
