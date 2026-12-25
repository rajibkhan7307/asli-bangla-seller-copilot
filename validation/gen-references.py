from PIL import Image, ImageDraw
import math, random
random.seed(7)
S = 224
def save(img, name):
    img.save(f"reference-images/{name}.png")

# 1. red-white stripes
img = Image.new("RGB", (S,S), "white"); d = ImageDraw.Draw(img)
for x in range(0, S, 28): d.rectangle([x,0,x+13,S], fill=(200,30,30))
save(img, "stripes-red")

# 2. checkerboard
img = Image.new("RGB", (S,S), "white"); d = ImageDraw.Draw(img)
for y in range(0, S, 28):
    for x in range(0, S, 28):
        if (x//28 + y//28) % 2 == 0: d.rectangle([x,y,x+27,y+27], fill=(20,20,20))
save(img, "checkerboard")

# 3. polka dots on blue
img = Image.new("RGB", (S,S), (30,80,180)); d = ImageDraw.Draw(img)
for y in range(14, S, 28):
    for x in range(14, S, 28): d.ellipse([x-9,y-9,x+9,y+9], fill=(255,255,255))
save(img, "polka-blue")

# 4. floral circles pink
img = Image.new("RGB", (S,S), (255,230,235)); d = ImageDraw.Draw(img)
for _ in range(14):
    cx, cy = random.randint(20,S-20), random.randint(20,S-20)
    r = random.randint(14,26)
    for k in range(6):
        a = k*math.pi/3
        d.ellipse([cx+int(r*0.7*math.cos(a))-8, cy+int(r*0.7*math.sin(a))-8,
                   cx+int(r*0.7*math.cos(a))+8, cy+int(r*0.7*math.sin(a))+8], fill=(230,80,130))
    d.ellipse([cx-7,cy-7,cx+7,cy+7], fill=(255,200,40))
save(img, "floral-pink")

# 5. green triangles
img = Image.new("RGB", (S,S), (240,248,240)); d = ImageDraw.Draw(img)
for y in range(0, S, 32):
    for x in range(0, S, 32):
        d.polygon([(x+16,y+4),(x+30,y+28),(x+2,y+28)], fill=(30,140,70))
save(img, "triangles-green")

# 6. sunset gradient + sun
img = Image.new("RGB", (S,S))
for y in range(S):
    t = y/S
    img.paste((int(255*(1-t)+120*t), int(120*(1-t)+40*t), int(40*(1-t)+90*t)), (0,y,S,y+1))
d = ImageDraw.Draw(img); d.ellipse([82,70,142,130], fill=(255,220,90))
d.rectangle([0,160,S,S], fill=(40,30,60))
save(img, "sunset")

# 7. paisley swirls
img = Image.new("RGB", (S,S), (250,245,230)); d = ImageDraw.Draw(img)
for cx, cy, r, col in [(60,60,42,(180,60,120)), (160,70,48,(60,120,180)), (110,160,52,(200,140,30)), (170,170,34,(90,160,90))]:
    for k in range(0, 300, 4):
        a = k/300*4*math.pi
        rr = r*(k/300)
        d.ellipse([cx+rr*math.cos(a)-3, cy+rr*math.sin(a)-3, cx+rr*math.cos(a)+3, cy+rr*math.sin(a)+3], fill=col)
save(img, "paisley")

# 8. smiley face
img = Image.new("RGB", (S,S), (255,235,90)); d = ImageDraw.Draw(img)
d.ellipse([12,12,S-12,S-12], fill=(255,220,0), outline=(0,0,0), width=4)
d.ellipse([65,80,85,100], fill=(0,0,0)); d.ellipse([139,80,159,100], fill=(0,0,0))
d.arc([70,120,154,180], 0, 180, fill=(0,0,0), width=5)
save(img, "smiley")
print("8 reference images written")
