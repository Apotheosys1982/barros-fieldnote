"""Maintainer review only. Recheck against local copies. No network or model use at build time."""
import sys,json,re,hashlib,datetime as dt
from pathlib import Path
from bs4 import BeautifulSoup
from pypdf import PdfReader
root=Path(__file__).parent
raw=Path(sys.argv[1])
year='2026-27'
def digest(data):return hashlib.sha256(data).hexdigest()
def sha(o):return digest(json.dumps(o,ensure_ascii=False,separators=(',',':')).encode())
sources={}
def source(key,title,url,file,section,edition=year):
 p=raw/file
 sources[key]=dict(id=key,title=title,url=url,section=section,catalog=edition,publicationDate=None,effective='Fall 2026–Summer 2027' if key=='miramar' else 'Fall 2026 interim' if edition else None,retrievedAt=dt.datetime.fromtimestamp(p.stat().st_mtime,dt.timezone.utc).isoformat(timespec='seconds'),sha256=digest(p.read_bytes()))
 return BeautifulSoup(p.read_bytes(),'html.parser') if file!='mir.pdf' else PdfReader(p)
home=source('edition','UCSD General Catalog','https://catalog.ucsd.edu/','home','Fall interim')
assert year in home.title.text
major=source('major','UCSD CS BS','https://catalog.ucsd.edu/curric/CSE-ug.html','CSE-ug.html','BS Computer Science Program')
uc=source('courses','UCSD CSE courses','https://catalog.ucsd.edu/courses/CSE.html','CSE.html','Course descriptions')
transfer=source('prep','UCSD transfer preparation','https://admissions.ucsd.edu/transfer/transfer-major-preparation.html','transfer-major-preparation.html','Computer Science, required',None)
pdf=source('miramar','Miramar CS AS-T','https://www.sdccd.edu/docs/ISPT/instsrv/Catalogs/MetaFiles/2026_2027/Miramar2026_2027.pdf','mir.pdf','PDF pp. 231–232, 426–428, 500, 525')
pages={p:pdf.pages[p-1].extract_text(extraction_mode='layout') for p in [2,231,232,426,427,428,500,525]}
assert '2026–2027' in pages[2]
def anyof(*ids):return {'any':list(ids)}
def allof(*ids):return {'all':list(ids)}
def codes(o):
 if isinstance(o,str):return [o]
 return [c for v in next(iter(o.values())) for c in codes(v)]
records={}
def put(k,src,**value):
 records[k]=dict(source=src,key=k,retrievedAt=sources[src]['retrievedAt'],value=value)
def course(code,units,title,needs,src,page=None,note='',coreq=None):
 put(code,src,type='course',institution='miramar' if src=='miramar' else 'ucsd',identifier=code,title=title,units=units,basis='semester' if src=='miramar' else 'quarter',prerequisite=needs,corequisite=coreq,note=note,page=page)
# Course gates, advisories and award rules are distinct.
rules={
 'CISC 190':(427,None,'Prior programming experience is advised.'),
 'CISC 191':(427,'CISC 190',''),
 'CISC 187':(426,'CISC 192',''),
 'CISC 211':(427,anyof('CISC 179','CISC 190','CISC 192','CISC 193'),''),
 'CISC 246':(428,anyof(*['CISC '+n for n in '106 179 187 190 192 193 201'.split()]),''),
 'MATH 150':(500,anyof('MATH 141','Milestone M60'),'Below M60, check the required MATH 150X pathway.'),
 'MATH 151':(500,'MATH 150',''),
 'PHYS 195':(525,'MATH 150','MATH 151 is advised before or alongside. Check prior physics credit restrictions.'),
 'PHYS 196':(525,allof('PHYS 195','MATH 151'),'')}
degree=pages[231].split('COMPUTER SCIENCE - ASSOCIATE')[1]+pages[232].split('CONTEMPORARY POLICE')[0]
assert '33.0-34.0' in degree and '60 semester units' in degree
for code,(page,needs,note) in rules.items():
 title,units=re.search(code+r'\s+(.+?)\s+\(Active\)\s+(\d)\.0',degree).groups()
 assert code in pages[page] and (not needs or all(c in pages[page] for c in codes(needs)))
 course(code,int(units),title.strip(),needs,'miramar',page,note)
for k,u,t,p,needs,note,co in [('CISC 192',4,'C/C++ Programming',427,None,'CISC 186 is advised.',None),('MATH 150L',1,'Calculus I Laboratory',500,'MATH 141','','MATH 150')]:
 assert k in pages[p] and t in pages[p]
 course(k,u,t,needs,'miramar',p,note,co)
science=anyof('PHYS 196','BIOL 210A',allof('CHEM 200','CHEM 200L'))
mir=['CISC 190',anyof('CISC 187','CISC 191'),'CISC 211','CISC 246','MATH 150','MATH 151','PHYS 195',science]
assert all(k in degree for g in mir for k in codes(g))
put('miramar','miramar',type='program',institution='San Diego Miramar College',degree='Computer Science AS-T',basis='semester',majorUnits=[33,34],awardUnits=60,groups=mir,system='CSU',minimumGrade='C or P',gpa=2,ge='Cal-GETC')
majorText=' '.join(major.stripped_strings).split('BS Computer Science Program')[-1]
assert '124 units' in majorText and 'fifty-two units' in majorText and 'seventy-two upper-division' in majorText
core=[anyof('CSE 8B','CSE 11'),'CSE 12',anyof('CSE 15L','CSE 29'),anyof('CSE 20','MATH 15A','MATH 31CH','MATH 109'),anyof('CSE 21','MATH 154','MATH 184'),'CSE 30']
math=['MATH 20A','MATH 20B',anyof('MATH 20C','MATH 31BH'),anyof('MATH 18','MATH 31AH')]
stats=anyof('MATH 181A','MATH 183','ECE 109','ECON 120A','CSE 103')
assert all(k in majorText for g in core+math+[stats] for k in codes(g))
put('ucsd','major',type='program',institution='University of California San Diego',degree='Computer Science BS',basis='quarter',majorUnits=124,lower=52,upper=72,groups=core,math=math,statistics=stats,other='General science and an approved lower-division elective also apply.',scope='Selected requirements only')
prep=next(x for x in transfer.select('button') if x.get_text(strip=True)=='Computer Science').find_next('ul')
groups=[re.findall(r'[A-Z]+ \d+[A-Z]*',t.get_text()) for t in prep.select('li')]
assert groups[0]==['MATH 18','MATH 20A','MATH 20B','MATH 20C'] and groups[2]==['CSE 11','CSE 12','CSE 20'] and len(groups[1])>=18
assert 'end of the spring term prior to fall admission' in transfer.get_text()
put('transfer','prep',deadline='Complete minimum major preparation by the end of spring before fall admission.',type='transfer',origin='miramar',destination='ucsd',articulation=None,requirements=groups[0]+groups[2]+[anyof(*groups[1])],unresolved=['Agreement year','Course equivalencies','Admission eligibility'])
lookup={}
for number,needs,note in [
 ('8A',None,'No prior programming assumed.'),('11',None,'Accelerated introductory route.'),
 ('12',anyof('CSE 8B','CSE 11'),''),('15L',anyof('CSE 8B','CSE 11','CSE 12','DSC 30'),''),
 ('20',anyof('CSE 11','CSE 6R','CSE 8A','CSE 8B','ECE 15'),'C− or better. No credit after MATH 109 or duplicate credit with MATH 15A.'),
 ('21',anyof('CSE 20','MATH 15A','MATH 31CH'),'Prior or concurrent MATH 154, 184 or 188 prevents credit.'),
 ('29',anyof('CSE 11','CSE 8B','ECE 15'),'Only two units after CSE 15L.'),
 ('30',anyof('CSE 15L','CSE 29','ECE 15'),'')]+[(n,None,None) for n in ['100','101','110','120','130','150A','150B']]:
 code='CSE '+number
 elem=next(x for x in uc.select('p.course-name') if x.text.startswith(code+'.'))
 title,units=re.match(r'^CSE \w+\. (.*?) \((\d)\)',elem.text).groups()
 if note is None:
  lookup[code]=sha(dict(identifier=code,title=title,units=int(units),basis='quarter'))
 else:
  body=' '.join(elem.find_next('p',class_='course-descriptions').stripped_strings)
  assert not needs or all(k in body for k in codes(needs))
  course(code,int(units),title,needs,'courses',note=note+(' Restricted to undergraduates, with graduate access as space permits.' if 'restricted to undergraduates' in body else ''))
assert 'CSE 8B or CSE 11 may be taken concurrently with CSE 20' in major.get_text() and 'department approval' in major.get_text()
records['ucsd']['value']['concurrent']={'CSE 20':{'with':anyof('CSE 8B','CSE 11'),'condition':'Department preauthorization required for concurrent enrollment.'}}
manifest=dict(id='sd-cs',version='2026.27.1',catalog=year,validation={'records':len(records),'structuralChecks':'passed','remoteHeadingPins':len(lookup)},sources=list(sources.values()),recordsSHA256=sha(records),lookup=lookup)
(root/'catalog.json').write_text(json.dumps(dict(manifest=manifest,records=records),indent=2,ensure_ascii=False)+'\n')
print(manifest['validation'])
