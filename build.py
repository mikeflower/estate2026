import io
s=''.join(open(f'src/{n}',encoding='utf8').read() for n in ['0.html','1.js','2.js','3.js','4.js','4b.js','4c.js','4d.js','5.js'])
open('index.html','w',encoding='utf8',newline='\n').write(s)
