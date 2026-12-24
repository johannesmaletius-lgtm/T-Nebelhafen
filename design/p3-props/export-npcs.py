from PIL import Image
from pathlib import Path
D=Path(__file__).parent
im=Image.open(D/'ferry-npcs.webp').convert('RGBA')
for i,name,lim in [(0,'enna',(190,180)),(1,'moeller',(145,135))]:
 cell=im.crop((i*im.width//2,0,(i+1)*im.width//2,im.height))
 cell.putalpha(cell.getchannel('A').point(lambda a:255 if a>120 else 0))
 b=cell.getbbox()
 assert b and b[0]>0 and b[2]<cell.width
 cell=cell.crop(b);k=min(lim[0]/cell.width,lim[1]/cell.height)
 cell=cell.resize((round(cell.width*k),round(cell.height*k)),Image.Resampling.BOX)
 cell.putalpha(cell.getchannel('A').point(lambda a:255 if a>120 else 0))
 cell.save(D/(name+'.png'),optimize=True)
 print(name,cell.size)
