from PIL import Image
from pathlib import Path
D=Path(__file__).parent
im=Image.open(D/'rathaus-npcs.webp').convert('RGBA')
for i,name,lim in [(0,'pahl',(130,135)),(1,'juergens',(180,170))]:
 crop=im.crop((i*im.width//2,0,(i+1)*im.width//2,im.height))
 crop.putalpha(crop.getchannel('A').point(lambda a:255 if a>120 else 0))
 b=crop.getbbox();assert b and b[0]>0 and b[2]<crop.width and b[1]>0 and b[3]<crop.height
 crop=crop.crop(b);k=min(lim[0]/crop.width,lim[1]/crop.height)
 crop=crop.resize((round(crop.width*k),round(crop.height*k)),Image.Resampling.BOX)
 crop.putalpha(crop.getchannel('A').point(lambda a:255 if a>120 else 0))
 crop.save(D/(name+'.png'),optimize=True)
 print(name,crop.size)
