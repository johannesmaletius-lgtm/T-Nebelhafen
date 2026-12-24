"""Mechanische Atlas-Aufteilung. Originales Alpha, keine neue KI-Grafik.
Kontrast und harte Kanten sind wie in tools/build_art.py. Keine Texte in Assets."""
from pathlib import Path
from PIL import Image
D=Path(__file__).parent
def split(name,cols,rows,labels):
 image=Image.open(D/'sources'/name).convert('RGBA')
 w,h=image.size
 results={}
 for i,label in enumerate(labels):
  y,x=divmod(i,cols)
  cell=image.crop((x*w//cols,y*h//rows,(x+1)*w//cols,(y+1)*h//rows))
  # Das Generat enthält kleine subpixel-alpha-Fragmente weit außerhalb des Motivs.
  # Wie der vorhandene Asset-Compiler bis 120 ausblenden, damit keine Geisterpixel sichtbar werden.
  cell.putalpha(cell.getchannel('A').point(lambda a:255 if a>120 else 0))
  bbox=cell.getbbox()
  assert bbox and bbox[0]>0 and bbox[1]>0 and bbox[2]<cell.width and bbox[3]<cell.height, (label,bbox,cell.size)
  results[label]=cell.crop(bbox)
 return results
npcs=split('npcs-atlas.webp',3,1,['dutt','schenk','kater'])
items=split('items-atlas.webp',4,2,['paket','lieferbeleg','adresskarte','leerkassette','steckmodul','kassette','nachweis','zettel'])
def fit(im,limit):
 w,h=im.size;k=min(limit[0]/w,limit[1]/h)
 out=im.resize((round(w*k),round(h*k)),Image.Resampling.BOX)
 out.putalpha(out.getchannel('A').point(lambda a:255 if a>120 else 0))
 return out
for name,lim in [('dutt',(96,92)),('schenk',(128,141)),('kater',(114,60))]:
 fit(npcs[name],lim).save(D/'props'/f'{name}.png',optimize=True)
for name,lim in [('paket',(123,80)),('zettel',(38,40))]:
 fit(items[name],lim).save(D/'props'/f'{name}.png',optimize=True)
for name,im in items.items():
 if name=='zettel':continue
 icon=fit(im,(72,72));canvas=Image.new('RGBA',(80,80));canvas.alpha_composite(icon,((80-icon.width)//2,(80-icon.height)//2))
 canvas.save(D/'items'/f'{name}.png',optimize=True)
