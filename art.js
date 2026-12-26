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
const bird=new Image(), towers=new Image()
bird.src='phoenix.png'
towers.src='gates.png'
const feather=new Image(),plumes=document.createElement('canvas')
let tailReady=false
feather.onload=()=>{
 plumes.width=840;plumes.height=280
 const brush=plumes.getContext('2d')
 brush.imageSmoothingQuality='high'
 brush.drawImage(feather,0,0,840,280)
 const fade=brush.createLinearGradient(0,0,300,0)
 fade.addColorStop(0,'#0000');fade.addColorStop(.52,'#000a');fade.addColorStop(1,'#000')
 brush.globalCompositeOperation='destination-in'
 brush.fillStyle=fade;brush.fillRect(0,0,840,280)
 tailReady=true
}
feather.src='tail.png'
function tailAngle(flap){return -.098+.062*sin(flap*.56+.6)}
function phoenix(x,y,s,tilt,phase){
 if(!bird.naturalWidth)return
 c.save();c.translate(x,y);c.rotate(tilt);c.scale(s,s)
 c.imageSmoothingQuality='high'
 c.save()
 c.translate(-24,10)
 c.rotate(tailAngle(phase))
 c.drawImage(plumes,-184,-33,187,62)
 c.restore()
 function wing(far){
 c.save()
 const beat=cos(phase-(far?.23:0))
 c.translate(far?-5:-17,far?1:12)
 c.rotate((far?.42:-.04)+beat*.62)
 c.scale(far?.78:1,(far?.85:1)*(.87+.16*beat))
 c.drawImage(bird,768,0,768,1024,-93,-115,102,136)
 c.restore()
 }
 wing(true)
 c.drawImage(bird,0,0,768,1024,-53,-99,108,144)
 wing(false)
 star(31,-31,2.4+sin(t*4)*1.7)
 c.restore()
}
const designs=[
 [0,0], // amethyst
 [1,1], // breathing rose arch
 [0,2], // tower and hanging crystal
 [1,2], // moving briars over a tower
 [3,2], [0,1]
]
function gateShape(g){
 const [top,bottom]=designs[g.kind]
 let upper=g.mid-g.gap/2,lower=g.mid+g.gap/2
 const wave=sin(elapsed*2.14+g.seed)
 if(g.kind===1){upper+=wave*32;lower+=wave*32}
 if(g.kind===3)upper+=wave*38
 if(g.kind===5)lower+=wave*32
 return {top,bottom,upper,lower}
}
function hits(g,x,y){
 const {top,bottom,upper,lower}=gateShape(g)
 const dx=Math.abs(g.x-x)
 function touches(type,depth){
 if(depth < -13)return false
 const width=[Math.min(34,depth*.29),Math.min(32,10+depth*.23),Math.min(39,7+Math.max(0,depth-42)*.32)][type]
 return dx<16+Math.max(1,width)
 }
  if(top===3){
 const {cx,cy}=swing(g)
 return Math.hypot(x-cx,y-cy)<54 || (y<cy && Math.abs(x-g.x-(cx-g.x)*y/cy)<18) || touches(bottom,y-lower)
 }
 return touches(top,upper-y)||touches(bottom,y-lower)
}
function obstacle(x,y,dir,kind){
 if(!towers.naturalWidth)return
 c.save();c.translate(x,y);c.scale(1,dir)
 const h=Math.max(460,(dir===1?720-y:y)+5)
 const cx=[225,620,1023][kind],w=[132,130,148][kind]
 c.drawImage(towers,cx-170,0,340,1254,-w/2,0,w,h)
 if(kind===0){
 star(0,h*.36,8+sin(t*4)*5)
 star(-9,h*.106,5+cos(t*3)*4)
 }else if(kind===1){
 for(let i=0;i<5;i++){
 const a=t*.35+i*.2,r=a%1
 c.save();c.translate(sin(17*a)*41,r*200+16);c.rotate(16*a)
 c.globalAlpha=sin(PI*r)
 path('M0 5 Q-8 -3 -1 -4 Q6 -5 0 5','#ff8aaf','#ffdcbd',.65)
 c.restore()
 }
 }else star(0,h*.244,7+sin(t*3)*4)
 c.restore()
}
function drawGate(g){
 const {top,bottom,upper,lower}=gateShape(g)
 if(top===3)pendulum(g);else obstacle(g.x,upper,-1,top);obstacle(g.x,lower,1,bottom)
}
function swing(g){
 const r=gateShape(g).upper+24,a=.29*sin(elapsed*2.62+g.seed)
 return {cx:g.x+r*sin(a),cy:r*cos(a)-62}
}
function pendulum(g){
 const {cx,cy}=swing(g)
 c.save();c.translate(cx,cy)
 c.rotate(Math.atan2(cx-g.x,cy))
 for(let i=40;i<cy+32;i+=13){
 c.beginPath();c.ellipse(0,-i,i%2?3:6,10,0,0,2*PI)
 c.lineWidth=6;c.strokeStyle='#5e245d';c.stroke()
 c.lineWidth=3;c.strokeStyle='#ffda78';c.stroke()
 }
 c.rotate(elapsed*1.1)
 for(let i=0;i<8;i++){
 c.rotate(PI/4)
 path('M-13 -21 L0 -49 13 -21Z',grad(-10,-25,9,-25,'#ea6c28','#fffbc5','#ffbd27'),'#913450',2)
 }
 oval(0,0,32,32,'#963964')
 oval(0,0,29,29,'#ffe58f')
 oval(0,0,25,25,grad(-13,-23,14,24,'#fc9eff','#7021ae','#271265','#40c9ff'))
 star(0,0,19+3*sin(t*4))
 oval(-10,-13,4,3,'#fffada')
 c.restore()
}

