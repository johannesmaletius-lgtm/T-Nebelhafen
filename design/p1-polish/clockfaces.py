"""Neue, code-native Uhranzeigen. Kein Eingriff in die gemalten Raumplatten."""
from pathlib import Path
from math import sin,cos,pi
D=Path(__file__).parent/'props'
def clock(name,diameter,hour,minute,numbers=True):
 c=diameter/2; r=c-1
 def xy(angle,length):
  return (c+sin(angle*pi/180)*length,c-cos(angle*pi/180)*length)
 el=[f'<svg xmlns="http://www.w3.org/2000/svg" width="{diameter}" height="{diameter}" viewBox="0 0 {diameter} {diameter}"><defs><radialGradient id="face"><stop offset="0" stop-color="#dfc7a2"/><stop offset="0.88" stop-color="#d6b98b"/><stop offset="1" stop-color="#b99768"/></radialGradient></defs><circle cx="{c}" cy="{c}" r="{r}" fill="url(#face)" stroke="#4c3824" stroke-width="1.5"/>']
 for i in range(60):
  a,b=xy(i*6,r*(0.88 if i%5==0 else .94)),xy(i*6,r*.97)
  el.append(f'<path d="M {a[0]:.2f} {a[1]:.2f} L {b[0]:.2f} {b[1]:.2f}" stroke="#342718" stroke-width="{2 if i%5==0 else .8}"/>')
 if numbers:
  for i in range(1,13):
   x,y=xy(i*30,r*.75)
   el.append(f'<text x="{x:.2f}" y="{y:.2f}" text-anchor="middle" dominant-baseline="central" font-family="serif" font-size="{r*.24:.2f}" font-weight="700" fill="#281d13">{i}</text>')
 for angle,length,sw in [((hour%12+minute/60)*30,r*.53,r*.075),(minute*6,r*.83,r*.052)]:
  x,y=xy(angle,length)
  el.append(f'<path d="M {c} {c} L {x:.2f} {y:.2f}" stroke="#2b2118" stroke-linecap="round" stroke-width="{sw:.2f}"/>')
 el.append(f'<circle cx="{c}" cy="{c}" r="{r*.075:.2f}" fill="#32251a" stroke="#a47c42" stroke-width="1.2"/></svg>')
 (D/f'{name}.svg').write_text(''.join(el)+'\n')
clock('uhr-platz',122,23,47)
clock('uhr-tor',100,23,45)
clock('uhr-turm-band',100,21,10,False)
clock('uhr-turm-plan',116,22,35,False)
clock('uhr-turm-register',100,23,20,False)
