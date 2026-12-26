const canvas=document.querySelector('canvas'), c=canvas.getContext('2d'), sky=new Image()
sky.src='sky.png'
let W,t=0
const {sin,cos,PI}=Math, colors=['#ff2867','#ff8420','#ffde2a','#58ec74','#00e6eb','#4183ff','#a14cff']
function resize(){
 const k=Math.min(devicePixelRatio,2)
 canvas.width=Math.round(canvas.clientWidth*k);canvas.height=Math.round(canvas.width*9/16)
 W=1280
 c.scale(canvas.height/720,canvas.height/720)
}
new ResizeObserver(resize).observe(canvas);resize()
function grad(x,y,u,v,...a){
 const g=c.createLinearGradient(x,y,u,v)
 a.forEach((s,i)=>g.addColorStop(i/(a.length-1),s));return g
}
function path(d,f,b,w=1){
 const p=new Path2D(d)
 if(f){c.fillStyle=f;c.fill(p)}
 if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke(p)}
}
function oval(x,y,r,h,f){
 c.beginPath();c.ellipse(x,y,r,h,0,0,PI*2);c.fillStyle=f;c.fill()
}
function star(x,y,r,f='#fffada'){
 c.save();c.translate(x,y);c.scale(r,r)
 path('M0 -1Q.08 -.08 .75 0Q.08 .08 0 1Q-.08 .08 -.75 0Q-.08 -.08 0 -1',f);c.restore()
}
function scene(scroll){
 const w=Math.max(W,720*sky.width/sky.height||1280)*1.045,h=w*sky.height/sky.width
 if(sky.naturalWidth)c.drawImage(sky,(W-w)*.5+W*.019*sin(scroll*.001),(720-h)*.5+6*sin(t*.4),w,h)
 for(let i=1;i<110;i++){
 let x=((i*317.2-scroll*(i%4+1)*.27)%(W+40)+W+40)%(W+40)-20
 let y=(i*i*71.7)%720+15*cos(t+i)
 c.globalAlpha=.5+.46*sin(i+t*2)
 star(x,y,i%5?2:6)
 }
 c.globalAlpha=1
}
function phoenix(x,y,s,tilt,phase){
 c.save();c.translate(x,y);c.rotate(tilt);c.scale(s,s)
 // Long curling tail plumes
 for(let i=6;i>=0;i--){
 const dy=(i-3)*9,a=sin(phase*.55+i*.24)*12
 const X=-137-40*cos((i-3)*.65),Y=dy+14+a
 path(`M-12 1 C-70 ${dy-12-a},-82 ${Y+30},${X} ${Y} C-105 ${Y+57},-62 ${dy+14-a},-12 14Z`,grad(-20,0,X,Y,'#ffb72b',colors[i],colors[i],'#fffab7'),'#fff4ba99',.8)
 }
 function wing(far){
 c.save();c.translate(far?5:-5,0)
 const beat=cos(phase-(far?.25:0))
 c.rotate((far?.42:0)+beat*.62-.15)
 if(far)c.scale(.82,.95)
 for(let i=6;i>=0;i--){
 let a=.39+i*.185+.16*sin(phase-i*.19),l=110-i*6
 let u=-sin(a)*l,v=-cos(a)*l
 path(`M0 5 Q${u*.35+13} ${v*.62-17} ${u} ${v} Q${u*.86-6} ${v*.5+12} -10 12Z`,grad(0,0,u,v,'#fe355e',colors[i],colors[i],'#fff5b0'),'#85206980',1)
 }
 for(let i=5;i>=0;i--){
 c.save();c.rotate(-i*.26)
 path('M2 5 Q13 -22 -21 -52 Q-21 -23 -12 -4Z',grad(0,0,-12,-50,'#ea174d','#ff7a0e','#ffeb5f'),'#ffdea2',.7);c.restore()
 }
 c.restore()
 }
 wing(true)
 path('M-51 9 Q-32 10 -16 -3 Q3 -12 12 -23 C45 -49 48 -6 22 12 Q3 30 -51 9Z',grad(0,-14,5,21,'#ff7811','#ff3040','#bb1353'),'#942049',1.4)
 path('M-24 13 Q15 18 18 -13 L36 -12 Q28 21 -10 19Z',grad(0,-10,0,19,'#fffdd1','#ffe259','#ff7324'))
 wing(false)
 c.save();c.translate(26,-18+sin(phase)*1.5)
 for(let i=0;i<3;i++){
 c.save();c.rotate(i*.39+.06*sin(phase+i))
 path('M5 -9 C-7 -26 -18 -9 -38 -24 Q-24 1 4 0Z',grad(-33,-23,0,0,'#ffef63','#ff5523','#d51b63'),'#ffad45');c.restore()
 }
 path('M9 -4 Q31 -7 28 8 Q23 4 12 11Z',grad(18,-4,19,10,'#fff77a','#ff9116','#ce3a20'),'#9d362c')
 oval(0,0,18,18,grad(0,-18,0,18,'#ffcc2c','#ff451c','#ffb11a'))
 path('M-22 -4 Q-4 5 14 -5 Q20 16 -14 14 Q-6 10 -22 -4','#fff4ba')
 if(t%4.5<.13)path('M-2 0 Q6 5 12 -2',null,'#401339',2)
 else{
 oval(5,-2,7.3,8.5,'#fffef1');oval(6,-2,6,7.6,'#341035');oval(6,0,5,5,'#0086a1');oval(7,-3,4.7,5.6,'#170e39');oval(8,-6,2.4,2.4,'white');oval(4,1,1,1,'white')
 }
 oval(-5,5,4,2,'#ff9b67');c.restore();c.restore()
}
function spire(x,y,dir){
 c.save();c.translate(x,y);c.scale(1,dir)
 for(let i of [-1,1,0]){
 c.save();c.translate(i*21,Math.abs(i)*47);c.scale(i?.56:1,1)
 path('M-27 760 L-27 58 0 0 27 58 27 760Z',grad(-27,0,27,0,'#ec96ff','#8742c9','#421986','#271055','#8747d8'),'#391255',3)
 path('M-27 58 L0 0 -6 78Z','#fac2ff')
 path('M-6 78 L0 0 27 58Z','#a859f7')
 path('M-6 78 L-27 58 -6 164Z','#ff98ff70')
 path('M-6 78 L27 58 -6 164Z','#30075380')
 c.restore()
 }
 path('M-34 91 Q0 125 34 91 L34 103 Q0 138 -34 103Z',grad(-34,0,34,0,'#ffbf6a','#fff3b7','#b8643b'))
 path('M0 92 L12 112 0 133 -12 112Z','#ff4da6','#ffdf94',3)
 star(0,112,9+sin(t*4)*2);star(-9,33,6+sin(t*4)*4)
 c.restore()
}

