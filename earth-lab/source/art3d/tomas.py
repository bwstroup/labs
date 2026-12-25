"""Playground turned Tomas's skin much darker and his hair into a brown cap; this puts back his own colours. Run: python3 tomas.py <folder>"""
import sys, cv2, numpy as np
for m in ('rest','happy','think'):
    p=f'{sys.argv[1]}/tomas-{m}.png'; im=cv2.imread(p,-1); bgr=im[...,:3]; y,x=np.mgrid[:600,:500]
    lab=cv2.cvtColor(bgr.astype(np.float32)/255,cv2.COLOR_BGR2LAB); L,A,B=lab[...,0],lab[...,1],lab[...,2]; ch=np.hypot(A,B)
    al=im[...,3]>0; face=((x-226)/78.)**2+((y-200)/68.)**2<=1
    cap=(y<176)&~face&(x<306)&(x>143)&(y>82); goggles=(np.hypot(x-194,y-138)<25)|(np.hypot(x-254,y-138)<25)
    brown=al&(ch>7)&(ch<np.where(y<268,82,62))&(A>2)&(B>0)
    head=(y<268)&(y>82)&(x>142)&(x<322)&~cap; arms=((x<158)&(y>330)&(y<475))|((x>322)&(y>235)&(y<372))|((x>290)&(y>320)&(y<372))
    skin=(brown&(head|arms)&~goggles).astype(np.float32); skin=cv2.GaussianBlur(skin,(0,0),.8)
    ear=(np.abs(x-226)>70)&(y<250); k=skin*np.where(ear,np.clip((L-3)/8,0,1)*1.15,np.clip((L-15)/14,0,1))
    A=np.where(skin>.5,A*np.minimum(1,38/np.maximum(ch,1)),A); B=np.where(skin>.5,B*np.minimum(1,38/np.maximum(ch,1)),B)
    lab[...,0]=L+k*(17+.12*L); lab[...,1]=A*(1-.12*k); lab[...,2]=B+k*3
    h=cv2.GaussianBlur((al&cap&~goggles&(ch>4)).astype(np.float32),(0,0),.8)
    lab[...,0]*=1-.42*h; lab[...,1]*=1-.45*h; lab[...,2]*=1-.45*h
    im[...,:3]=(cv2.cvtColor(lab,cv2.COLOR_LAB2BGR).clip(0,1)*255).astype(np.uint8); cv2.imwrite(p,im)
