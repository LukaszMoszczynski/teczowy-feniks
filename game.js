const $=id=>document.getElementById(id)
let best=0
try{best=Number(localStorage.feniks)||0}catch{}
$('record').textContent=best+' m'
let state='intro',y=360,v=0,dist=0,gates=[],trail=[],notes=[],phase=0,elapsed=0,end=0,score=0
let ctx,bus,muted=false,duration=0,playAt=0
function audio(){
 if(!window.AudioContext)return
 ctx??=new AudioContext()
 if(ctx.state==='suspended')ctx.resume()
 if(!bus){bus=ctx.createGain();bus.connect(ctx.destination);bus.gain.value=muted?0:1}
}
function tone(hz,when,len,level,type='sine'){
 if(!ctx)return
 const osc=ctx.createOscillator(),gain=ctx.createGain()
 osc.type=type;osc.frequency.value=hz
 gain.gain.setValueAtTime(.0001,when)
 gain.gain.exponentialRampToValueAtTime(level,when+.016)
 gain.gain.exponentialRampToValueAtTime(.0001,when+len)
 osc.connect(gain);gain.connect(bus);osc.start(when);osc.stop(when+len)
}
function song(){
 if(!ctx)return
 const n=Math.min(48,Math.max(8,notes.length))
 playAt=ctx.currentTime+.08;duration=n*.18
 for(let i=0;i<n;i++){
 let h=notes[Math.round(i*(notes.length-1)/(n-1))]
 const key=[0,2,4,7,9,12,14,16,19,21,24,26,28][Math.max(0,Math.min(12,Math.round((720-h)/60)))]
 let f=220*2**(key/12),at=playAt+i*.18
 tone(f,at,.86,.16);tone(f*2,at,.28,.036);tone(f,at+.27,.5,.035)
 if(i%4===0){tone(110,at,1.3,.09,'triangle');tone(165,at,1.1,.048)}
 }
}
$('sound').onclick=()=>{
 audio();muted=!muted
 $('waves').style.display=muted?'none':''
 $('sound').ariaPressed=String(!muted)
 if(bus)bus.gain.value=muted?0:1
}
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():enterScreen()
if(!document.fullscreenEnabled)$('full').hidden=true
function jump(){
 audio()
 if(state==='over'&&t-end<.45)return
 if(state!=='flight'){
 if(bus){bus.disconnect();bus=null;audio()}
 state='flight';dist=elapsed=score=0;trail=[];notes=[360];y=360;gates=[];phase=0
 $('hint').style.display='none'
 }
 v=-352
 if(ctx){tone(620-y*.35,ctx.currentTime,.25,.07);tone(880-y*.45,ctx.currentTime+.045,.18,.04)}
}
canvas.onpointerdown=e=>{if(e.button===0){if(state==='intro'&&e.pointerType==='touch')enterScreen();jump()}}
window.onkeydown=e=>{
 if(e.code==='Space'){e.preventDefault();if(!e.repeat)jump()}
}
const px=()=>Math.min(W*.28,310),scale=()=>Math.min(1,W/550)
function update(dt){
 elapsed+=dt
 const speed=(210+Math.min(105,elapsed*2.2))*scale()
 dist+=speed*dt/scale();score=Math.floor(dist/12)
 v+=1070*dt;y+=v*dt
 phase+=dt*(v<0?12:7)
 if(notes.length<=elapsed*8)notes.push(y)
 trail.unshift([px()-12*scale(),y])
 for(let p of trail)p[0]-=speed*dt
 while(trail.length&&trail.at(-1)[0]<-12)trail.pop()
 for(let g of gates)g.x-=speed*dt
 if(gates[0]?.x<-50)gates.shift()
 let last=gates.at(-1)
 if(!last||last.x<W-360*scale()){
 const mid=last?Math.min(503,Math.max(217,last.mid+Math.random()*278-139)):360
 gates.push({x:last?last.x+360*scale():Math.min(W+52,px()+550),mid,gap:Math.max(176,272-elapsed*2.4)})
 }
 if(y<12||y>708||gates.some(g=>{
 let dx=Math.abs(g.x-px()),edge=g.gap/2-Math.abs(y-g.mid)
 return dx<35+15*scale()&&edge<12*scale()-Math.max(0,dx-16*scale())*1.35
 })){
 state='over';end=t;notes.push(y);song()
 if(score>best){best=score;try{localStorage.feniks=best}catch{}}
 $('record').textContent=best+' m'
 }
}
function label(str,x,y,size,fill,outline,width=W*.9){
 c.font='bold '+size+'px Georgia, serif';c.textAlign='center';c.textBaseline='middle'
 c.lineJoin='round'
 if(outline){c.strokeStyle=outline;c.lineWidth=size*.093;c.strokeText(str,x,y,width)}
 c.fillStyle=fill;c.fillText(str,x,y,width)
}
function ribbon(x,y,s){
 for(let j=0;j<7;j++){
 c.beginPath()
 if(state==='intro'){
 for(let i=0;i<100;i++){
 let u=i/100
 c.lineTo(x-25*s-u*W*.55,y+u*50+sin(u*8-t*2)*u*55+(j-3)*(5+u*6))
 }
 }else{
 for(let [a,b] of trail)c.lineTo(a,b+(j-3)*3*scale())
 }
 c.strokeStyle=grad(0,0,x,0,colors[j]+'00',colors[j]+'99',colors[j])
 c.lineWidth=state==='intro'?9:4*scale();c.stroke()
 }
 for(let i=0;i<30;i++){
 const u=(t*.46+i*.133)%1
 const p=state==='intro'?[x-u*W*.55,y+u*50+sin(u*8-t*2)*u*55]:trail[Math.floor(u*trail.length)]
 if(p)star(p[0],p[1]+sin(i*13)*36,5*sin(u*PI))
 }
}
function menu(){
 const m=W/2,sz=Math.min(91,W*.106),s=Math.min(1.52,W/298),x=m+42*s,b=371+sin(t*3)*9
 ribbon(x,b,s)
 phoenix(x,b,s,-.07+.04*sin(t*3),4.45+1.12*sin(t*4.4))
 c.save();c.shadowColor='#391463';c.shadowBlur=14;c.shadowOffsetY=6
 label('Tęczowy Feniks',m,151,sz,grad(0,119,0,195,'#fffde6','#fff5ba','#ffc24d','#ff892e'),'#69255c')
 c.restore()
 const a=Math.min(W*.32,240)
 for(let d of [-1,1]){
 path(`M${m+d*15} 221 Q${m+d*a*.65} 217 ${m+d*a} 206 Q${m+d*a*.65} 221 ${m+d*15} 222`,'#ffde87')
 star(m+d*a,206,6)
 }
 star(m,221,14,'#ffde87')
}
function results(){
 const m=W/2,w=Math.min(W-24,475)
 c.fillStyle='#24134a70';c.fillRect(0,0,W,720)
 c.beginPath();c.roundRect(m-w/2,134,w,455,35);c.fillStyle='#271651ed';c.fill()
 c.strokeStyle='#ffdc94';c.lineWidth=2;c.stroke()
 label('Koniec lotu',m,197,47,'#ffe7a0',null,w*.85)
 label(score+' m',m,263,60,'#fff')
 label('♫  Melodia Twojego lotu',m,330,24,'#ffdb98',null,w*.9)
 let f=duration?Math.min(1,Math.max(0,(ctx.currentTime-playAt)/duration)):1
 let n=Math.min(150,notes.length)
 for(let i=0;i<n;i++){
 let u=i/(n-1),a=m+(u-.5)*w*.77,b=366+notes[Math.round(u*(notes.length-1))]*.13
 c.globalAlpha=u<=f?1:.4
 oval(a,b,Math.min(6,w/n*.5),Math.abs(u-f)<.026?14:6,colors[Math.floor(u*6.99)])
 }
 c.globalAlpha=1
}
function button(){
 const m=W/2,w=Math.min(W*.72,278),b=528
 c.save();c.translate(m,b);c.scale(1+.018*sin(t*3),1+.018*sin(t*3))
 c.shadowColor='#39134ebb';c.shadowBlur=13;c.shadowOffsetY=6
 c.beginPath();c.roundRect(-w/2,-35,w,70,36)
 c.fillStyle=grad(0,-35,0,35,'#fff7ab','#ffce46','#ff9425');c.fill()
 c.shadowBlur=c.shadowOffsetY=0;c.lineWidth=3;c.strokeStyle='#fff4bc';c.stroke()
 if(state==='intro')path('M-65 -13 Q-65 -17 -61 -15 L-41 -2 Q-38 0 -41 2 L-61 15 Q-65 17 -65 13Z','#65264b')
 label(state==='intro'?'Graj':'Jeszcze raz',state==='intro'?18:0,1,36,'#58204a',null,w*.86)
 c.restore()
}
let prev=0
function frame(ms){
 let dt=Math.min(.06,(ms-prev)/1000);prev=ms;t+=dt
 while(dt>0&&state==='flight'){let step=Math.min(dt,1/120);update(step);dt-=step}
 scene(dist)
 if(state==='intro')menu()
 else{
 for(let g of gates){spire(g.x,g.mid-g.gap/2,-1);spire(g.x,g.mid+g.gap/2,1)}
 ribbon(px(),y,scale());phoenix(px(),y,.48*scale(),Math.min(.62,v*.001),phase)
 if(state==='over')results()
 }
 if(state!=='flight')button()
 $('meters').textContent=score+' m'
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)

async function enterScreen(){
 try{
 if(!document.fullscreenElement && document.fullscreenEnabled)await document.documentElement.requestFullscreen()
 if(navigator.maxTouchPoints)await screen.orientation.lock('landscape')
 }catch{}
}
