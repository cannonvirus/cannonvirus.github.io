// 모든 장면은 같은 크기의 도화지에 두 배로 그리고 축소한다.
const W=1120,H=700,S=2,PI=Math.PI,TAU=PI*2,{sin,cos,sqrt,abs,pow}=Math;
let K='#24263b',ivory='#fffbeb',g;
function sheet(s=S){const a=document.createElement('canvas');a.width=W*s;a.height=H*s;return a}
const paper=sheet(),out=sheet(1),ctx=out.getContext('2d',{alpha:false,willReadFrequently:true}),cache={};
function setup(a){g=a.getContext('2d',{willReadFrequently:true});g.setTransform(S,0,0,S,0,0);g.lineCap=g.lineJoin='round'}
function layer(id,fn){
 if(!cache[id]){const old=g; cache[id]=sheet();setup(cache[id]);fn();g=old}
 g.drawImage(cache[id],0,0,W,H)
}
function draw(t){setup(paper);g.save();scene(t);g.restore();ctx.imageSmoothingQuality='low';ctx.drawImage(paper,0,0,W,H);return out.toDataURL().split(',')[1]}
const mix=(a,b,t)=>a+(b-a)*t,clip=a=>Math.min(1,Math.max(0,a)),lin=(t,a,b)=>clip((t-a)/(b-a)),
 smooth=x=>x*x*(3-2*x),e=(t,a,b)=>smooth(lin(t,a,b)),pulse=(t,a,b,c,d)=>e(t,a,b)-e(t,c,d);
function pop(t,a,b){let x=lin(t,a,b)-1;return 1+x*x*(2.55*x+1.55)}
function track(t,pts){
 for(let i=1;i<pts.length;i++){let [t1,x1,y1]=pts[i-1],[t2,x2,y2,arc=0]=pts[i];
 if(t<t2){let p=e(t,t1,t2);return [mix(x1,x2,p),mix(y1,y2,p)-arc*4*p*(1-p)]}}
 return pts.at(-1).slice(1,3)
}
function at(x,y,s,r,fn,sy=s){g.save();g.translate(x,y);g.rotate(r);g.scale(s,sy);fn();g.restore()}
function rot(x,y,r,fn){at(x,y,1,r,()=>{g.translate(-x,-y);fn()})}
function alpha(a,fn){if(a<=0)return;g.save();g.globalAlpha*=clip(a);fn();g.restore()}
function grad(x,y,u,v,...colors){let l=g.createLinearGradient(x,y,u,v);colors.forEach((c,i)=>l.addColorStop(i/(colors.length-1),c));return l}
function paint(p,f,c,w){if(f){g.fillStyle=f;g.fill(p)}if(c&&w>0){g.strokeStyle=c;g.lineWidth=w;g.stroke(p)}}
function path(d){return typeof d==='string'? new Path2D(d):d}
function P(d,f,c=null,w=3){paint(path(d),f,c,w)}
function L(d,c=K,w=3){P(d,null,c,w)}
function box(x,y,w,h,r=0){let p=new Path2D;p.roundRect(x,y,w,h,r);return p}
function R(x,y,w,h,r,f,c=null,b=3){paint(box(x,y,w,h,r),f,c,b)}
function oval(x,y,a,b=a,r=0){let p=new Path2D;p.ellipse(x,y,a,b,r,0,TAU);return p}
function O(x,y,a,b,f,c=null,w=3,r=0){paint(oval(x,y,a,b,r),f,c,w)}
function C(x,y,r,f,c=null,w=3){O(x,y,r,r,f,c,w)}
function seg(x,y,u,v,c=K,w=3){g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.lineWidth=w;g.strokeStyle=c;g.stroke()}
function inside(d,fn){g.save();g.clip(path(d));fn();g.restore()}
function dash(d,c,w,ds,offset=0){g.save();g.setLineDash(ds);g.lineDashOffset=offset;L(d,c,w);g.restore()}
function T(x,y,str,size,color=K,align='center'){
 g.font=size+'px P';g.fillStyle=color;g.textAlign=align;g.textBaseline='alphabetic';g.fillText(str,x,y+size*.355)
}
function star(x,y,s,col,edge=null,angle=0){
 if(s<=.01)return; at(x,y,s/10,angle,()=>P('M0 -13 Q1 -1 10 0 Q1 1 0 13 Q-1 1 -10 0 Q-1 -1 0 -13Z',col,edge,1.4))
}
function tick(x,y,s,c=ivory){at(x,y,s/20,0,()=>L('M-12 0L-4 8 13 -10',c,6))}
function screw(x,y,s=1){at(x,y,s,-.65,()=>{C(0,2,7,'#0c2234');C(0,0,7,'#a3bfc6',K,2);seg(-4,0,4,0,K,2);seg(-3,-3,3,-3,'#f6edd1',1.5)})}
function burst(x,y,s,amount,col,n=7){
 if(amount<=0||amount>=1)return;
 for(let j=0;j<n;j++){let a=j*TAU/n+.19,r=s*(.65+.7*amount),q=r+s*.33*sin(amount*PI);seg(x+r*cos(a),y+r*sin(a),x+q*cos(a),y+q*sin(a),col,5*sin(amount*PI))}
}
function grid(x,y,w,h,k,c,r=1.3){for(let a=x;a<x+w;a+=k)for(let b=y;b<y+h;b+=k)C(a,b,r,c)}
function blink(t,...times){return 1-Math.max(0,...times.map(a=>pulse(t,a,a+.09,a+.115,a+.23)))}
function cursor(x,y,down=0){
 at(x,y,1-.18*down,-.07,()=>{let d='M0 0 L5 48 16 36 25 54 35 49 25 31 42 30Z';P(d,K,'#13162d',8);P(d,'#fff3ce','#fffef3',2);P('M6 11 L11 37 16 31 32 28Z','#ffb22f')})
}
