import hashlib
s=''.join(open(f'src/{n}',encoding='utf8').read() for n in ['0.html','1.js','2.js','3.js','3b.js','4.js','4b.js','4c.js','4d.js','4e.js','4f.js','4g.js','4h.js','4i.js','4j.js','4k.js','4l.js','4m.js','4n.js','4p.js','4q.js','4r.js','5.js'])
assert s.count('@@VER@@')==1
v=hashlib.sha256(s.encode()).hexdigest()[:12]  # versione.txt dice alla pagina se ne esiste una piu' nuova
open('index.html','w',encoding='utf8',newline='\n').write(s.replace('@@VER@@',v))
open('versione.txt','w',newline='\n').write(v)
