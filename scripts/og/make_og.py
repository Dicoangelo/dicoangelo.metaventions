import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W,H=1200,630
WALL='/Users/dicoangelo/.gemini/antigravity/scratch/grokbot-black-amethyst-avatars/wallpapers/black_amethyst_constellation_4k.jpg'
import os
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','public')+'/'
out=sys.argv[1]
# Background: constellation, crystal shifted left-of-centre, darkened
wall=Image.open(WALL).convert('RGB')
s=H*1.25/wall.height
wall=wall.resize((int(wall.width*s),int(wall.height*s)),Image.LANCZOS)
cx=wall.width//2; left=cx-430; top=(wall.height-H)//2
bg=wall.crop((left,top,left+W,top+H))
bg=Image.blend(bg,Image.new('RGB',(W,H),(6,5,12)),0.45)
# Left-to-right darkening for text legibility
grad=Image.new('L',(W,1))
for x in range(W):
    grad.putpixel((x,0),int(max(0,200-x*0.28)))
grad=grad.resize((W,H))
bg=Image.composite(Image.new('RGB',(W,H),(4,3,9)),bg,grad)
# Headshot on the right with soft left fade
hs=Image.open(ROOT+'headshot.jpg').convert('RGB')
hh=640; hw=int(hs.width*hh/hs.height); hs=hs.resize((hw,hh),Image.LANCZOS)
pw=500; fx=int(hw*0.5); hs=hs.crop((fx-pw//2,4,fx+pw//2,4+H))
mask=Image.new('L',(pw,H),255); md=ImageDraw.Draw(mask)
for x in range(160):
    md.line([(x,0),(x,H)],fill=int(255*(x/160)**1.4))
bg.paste(hs,(W-pw,0),mask)
d=ImageDraw.Draw(bg)
# Crest
crest=Image.open(ROOT+'black-amethyst/crest.webp').convert('RGBA').resize((64,64),Image.LANCZOS)
cm=Image.new('L',(64,64),0); ImageDraw.Draw(cm).ellipse([0,0,63,63],fill=255)
bg.paste(crest.convert('RGB'),(64,60),cm)
mono=ImageFont.truetype('/System/Library/Fonts/SFNSMono.ttf',18)
d.text((144,82),'METAVENTIONS AI',font=mono,fill=(183,148,255))
bold=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Black.ttf',76)
d.text((62,232),'DICO',font=bold,fill=(255,255,255))
d.text((62,318),'ANGELO',font=bold,fill=(255,255,255))
d.rectangle([64,428,64+86,431],fill=(123,44,255))
sub=ImageFont.truetype('/System/Library/Fonts/SFNSMono.ttf',22)
d.text((64,452),'// FOUNDER, METAVENTIONS AI',font=sub,fill=(232,228,245))
small=ImageFont.truetype('/System/Library/Fonts/SFNSMono.ttf',16)
d.text((64,548),'dicoangelo.metaventionsai.com',font=small,fill=(150,140,175))
bg.save(out,optimize=True)
print(out)
