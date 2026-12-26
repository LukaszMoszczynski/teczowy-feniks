const canvas=document.querySelector('canvas'), c=canvas.getContext('2d'), sky=new Image()
sky.src='garden.png'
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
 for(let i=1;i<54;i++){
 let x=((i*317.2-scroll*(i%4+1)*.27)%(W+40)+W+40)%(W+40)-20
 let y=(i*i*71.7)%720+15*cos(t+i)
 c.globalAlpha=.5+.46*sin(i+t*2)
 star(x,y,i%5?2:6)
 }
 c.globalAlpha=1
}
const bird=new Image()
bird.src='bird.png'
function chick(x,y,s,tilt,phase){
 if(!bird.naturalWidth)return
 c.save();c.translate(x,y);c.rotate(tilt);c.scale(s,s)
 c.imageSmoothingQuality='high'
 function wing(far){
 c.save();c.translate(far?4:-5,far?-4:5)
 const beat=cos(phase+(far?.18:0))
 c.rotate((far?.63:0)+beat*.86-.18)
 c.scale(.95,.83+beat*.2)
 c.drawImage(bird,815,0,721,1024,-80,-77,95,135)
 c.restore()
 }
 wing(true)
 c.drawImage(bird,0,0,770,1024,-65,-88,119,158)
 wing(false)
 c.restore()
}
const rim=55,shaft=40
function pipe(x,y,dir){
 c.save();c.translate(x,y);c.scale(1,dir)
 function metal(r,top,h,round){
 const paint=grad(-r,0,r,0,'#1f8a43','#81d93c','#ccfb6a','#8ae933','#59cb22','#37b727','#17923a','#076a35','#3abb43')
 c.beginPath();c.roundRect(-r,top,2*r,h,round)
 c.fillStyle=paint;c.fill();c.strokeStyle='#064a2b';c.lineWidth=4;c.stroke()
 }
 metal(shaft,27,720,2)
 c.fillStyle=grad(0,37,0,60,'#003b20bb','#08462900')
 c.fillRect(-shaft+2,37,2*shaft-4,23)
 metal(rim,2,37,6)
 c.fillStyle='#edffabac';c.fillRect(-rim+6,5,2*rim-12,3)
 c.fillStyle='#00442666';c.fillRect(-rim+4,33,2*rim-8,4)
 c.restore()
}
function drawGate(g){
 pipe(g.x,g.mid-g.gap/2,-1);pipe(g.x,g.mid+g.gap/2,1)
}
function hits(g,x,y){
 const dx=Math.abs(g.x-x),dy=g.gap/2-Math.abs(y-g.mid)
 return Math.hypot(Math.max(0,dx-rim),Math.max(0,dy))<17
}
