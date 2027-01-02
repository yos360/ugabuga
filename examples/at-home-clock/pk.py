import sys; from film import *; from PIL import Image
bs=[float(x) for x in sys.argv[1].split(',')]; w=int(sys.argv[2]) if len(sys.argv)>2 else 360; h=w*16//9; im=Image.new('RGB',(w*len(bs),h))
for i,b in enumerate(bs): im.paste(Image.fromarray(render(OFF+b*BT,4)).resize((w,h),Image.LANCZOS),(i*w,0))
im.save('/tmp/pk.jpg',quality=90)
