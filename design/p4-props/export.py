"""Mechanical crop, asset packing and hard alpha as in current compiler."""
from pathlib import Path
from PIL import Image
D=Path(__file__).parent
for atlas,items in [('warehouse-npcs.webp',[('matthes',185),('quast',175)]),('crate-states.webp',[('crate17-closed',180),('crate17-open',180)])]:
 im=Image.open(D/atlas).convert('RGBA')
 for i,(name,width) in enumerate(items):
  tile=im.crop((i*im.width//2,0,(i+1)*im.width//2,im.height))
  tile.putalpha(tile.getchannel('A').point(lambda a:255 if a>120 else 0))
  bb=tile.getbbox();assert bb and bb[0]>0 and bb[2]<tile.width
  crop=tile.crop(bb);h=round(crop.height*width/crop.width);crop=crop.resize((width,h),Image.Resampling.BOX)
  crop.putalpha(crop.getchannel('A').point(lambda a:255 if a>120 else 0))
  crop.save(D/(name+'.png'),optimize=True); print(name,crop.size)
