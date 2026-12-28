import cv2, numpy as np, json, sys
sys.path.insert(0,'/home/claude/kr-lead/tools/ref')
P=dict(p=(545,-275),q=(700,-320),r=(319.4,-163.6),a=(420,-235),b=(345,-300),d=(225,-335),g=(-130,-245),j=(-480,-80),k=(-545,-195),m=(-320,-75),n=(-190,-145))
PX=0.14923*1500/1224
D=json.load(open('/home/claude/kr-lead/js/data/kuching.json'))
def view(key,x0,x1,y0,y1,out,k=5,step=10,extra=None):
    im=cv2.imread(f'/home/claude/refs/sat/roads/{key}.jpg'); cx,cy=P[key]
    W,H=int((x1-x0)*k),int((y1-y0)*k)
    mx=((np.arange(W)/k+x0)-cx)/PX+612; my=((cy-(y1-np.arange(H)/k)))/PX+449
    c=cv2.remap(im,np.repeat(mx[None].astype(np.float32),H,0),np.repeat(my[:,None].astype(np.float32),W,1),cv2.INTER_CUBIC)
    c=cv2.convertScaleAbs(c,alpha=1.35,beta=-20)
    f=lambda p:(int((p[0]-x0)*k),int((y1-p[1])*k))
    for r in D['kerbs']:   # 遊戲裡的路緣石
        q=r['p'] if isinstance(r,dict) else r
        pts=np.array([f((q[i],q[i+1])) for i in range(0,len(q),2)],np.int32); cv2.polylines(c,[pts],False,(255,0,255),1,cv2.LINE_AA)
    for x in range(int(np.ceil(x0/step)*step),int(x1)+1,step):
        X=int((x-x0)*k); cv2.line(c,(X,0),(X,6 if x%50 else H),(0,255,255),1); cv2.putText(c,str(x),(X+2,14),0,.42,(0,255,255),1,cv2.LINE_AA)
        for y in range(int(np.ceil(y0/step)*step),int(y1)+1,step): cv2.circle(c,f((x,y)),1,(0,255,255),-1)
    for y in range(int(np.ceil(y0/step)*step),int(y1)+1,step):
        Y=int((y1-y)*k); cv2.putText(c,str(y),(2,Y+4),0,.42,(255,255,0),1,cv2.LINE_AA)
    if extra: extra(c,f)
    cv2.imwrite(out,c,[cv2.IMWRITE_JPEG_QUALITY,90]); print(out,c.shape)
if __name__=='__main__':
    print(type(D['kerbs'][0]), str(D['kerbs'][0])[:80])
    view('a',330,520,-315,-165,'ra.jpg',7)
    view('b',250,400,-340,-270,'rb.jpg',9)
    view('d',130,300,-385,-315,'rd.jpg',8)
    view('g',-200,-20,-290,-185,'rg.jpg',8)
    view('k',-610,-470,-230,-130,'rk.jpg',9)
