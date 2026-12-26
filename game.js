const $=id=>document.getElementById(id)
let best=0
try{best=Number(localStorage.frunio)||0}catch{}
$('record').textContent=best+' m'
let pitch=0, state='intro',y=360,v=0,dist=0,gates=[],notes=[],phase=0,elapsed=0,end=0,score=0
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
function jump(){if(!bird.naturalWidth||!sky.naturalWidth)return
 audio()
 if(state==='over'&&t-end<.45)return
 if(state!=='flight'){
 if(bus){bus.disconnect();bus=null;audio()}
 state='flight';dist=elapsed=score=0;pitch=0;notes=[360];y=360;gates=[];phase=0
 $('hint').style.display='none'
 }
 v=-352
 if(ctx){tone(620-y*.35,ctx.currentTime,.25,.07);tone(880-y*.45,ctx.currentTime+.045,.18,.04)}
}
canvas.onpointerdown=e=>{if(e.button===0){if(state==='intro'&&e.pointerType==='touch')enterScreen();jump()}}
window.onkeydown=e=>{
 if(e.code==='Space'){e.preventDefault();if(!e.repeat)jump()}
}
const px=()=>310
// Use the distance at the centre of each pipe, so visible gates never resize.
function difficulty(metres){
 const level=Math.floor(metres/100)
 const k=1-Math.pow(.78,level)
 return {level,speed:210+204*k,gap:270-130*k,spacing:425-98*k,minRise:24+62*k,maxRise:55+110*k}
}
function nextGate(last){
 const spacing=last?difficulty(last.at/12).spacing+Math.random()*22:660
 const at=(last?.at||0)+spacing
 const {gap,minRise,maxRise}=difficulty(at/12)
 let mid=342
 if(last){
 const span=minRise+Math.random()*(maxRise-minRise)
 let sign=Math.random()<.5?-1:1
 if(last.mid+span*sign<174||last.mid+span*sign>546)sign=-sign
 mid=last.mid+sign*span
 }
 return {at,mid,gap,x:px()+at-dist}
}
function update(dt){
 elapsed+=dt
 const speed=difficulty(score).speed
 dist+=speed*dt;score=Math.floor(dist/12)
 v+=1070*dt;y+=v*dt
 phase+=dt*(v<0?12:7)
 if(notes.length<=elapsed*8)notes.push(y)
 pitch+=(Math.min(.5,v*.00087)-pitch)*(1-Math.exp(-11*dt))
 for(let g of gates)g.x=px()+g.at-dist
 if(gates[0]?.x<-190)gates.shift()
 let last=gates.at(-1)
 if(!last||last.x<W-265){
 const g=nextGate(last)
 gates.push(g)
 }
 if(y<17||y>703||gates.some(g=>hits(g,px(),y))){
 state='over';end=t;notes.push(y);song()
 if(score>best){best=score;try{localStorage.frunio=best}catch{}}
 $('record').textContent=best+' m'
 }
}
function label(str,x,y,size,fill,outline,width=W*.9){
 c.font='bold '+size+'px "Trebuchet MS", sans-serif';c.textAlign='center';c.textBaseline='middle'
 c.lineJoin='round'
 if(outline){c.strokeStyle=outline;c.lineWidth=size*.093;c.strokeText(str,x,y,width)}
 c.fillStyle=fill;c.fillText(str,x,y,width)
}
function menu(){
 const m=W/2,b=352+sin(t*3)*9
 chick(m,b,2,-.08+.05*sin(t*3),4.6+1.23*sin(t*5))
 c.save()
 c.shadowColor='#164a3266';c.shadowBlur=12;c.shadowOffsetY=8
 label('Frunio',m,149,136,'#076238','#fffce1')
 c.shadowColor='transparent'
 label('Frunio',m,145,136,grad(0,92,0,194,'#fffed0','#ffe839','#ff9914'),'#125a2e')
 c.restore()
 for(let dir of [-1,1]){
 c.save();c.translate(m+dir*235,148);c.scale(dir,1)
 for(let i=0;i<2;i++){
 c.rotate(i?1.12:-.15)
 path('M0 0Q0 -43 64 -38Q49 10 0 0',grad(0,0,50,-40,'#158436','#b6ec2c'),'#0c6532',3)
 path('M1 -1Q20 -18 50 -30',null,'#f1ff9f',2)
 }
 c.restore()
 }
}
function results(){
 const m=W/2,w=Math.min(W-24,475)
 c.fillStyle='#06291077';c.fillRect(0,0,W,720)
 c.beginPath();c.roundRect(m-w/2,134,w,455,35);c.fillStyle='#07432bed';c.fill()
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
 c.shadowColor='#054126bb';c.shadowBlur=13;c.shadowOffsetY=6
 c.beginPath();c.roundRect(-w/2,-35,w,70,36)
 c.fillStyle=grad(0,-35,0,35,'#fff7ab','#ffce46','#ff9425');c.fill()
 c.shadowBlur=c.shadowOffsetY=0;c.lineWidth=3;c.strokeStyle='#fff4bc';c.stroke()
 if(state==='intro')path('M-65 -13 Q-65 -17 -61 -15 L-41 -2 Q-38 0 -41 2 L-61 15 Q-65 17 -65 13Z','#164426')
 label(state==='intro'?'Graj':'Jeszcze raz',state==='intro'?18:0,1,36,'#164426',null,w*.86)
 c.restore()
}
let prev=0
function frame(ms){
 let dt=Math.min(.06,(ms-prev)/1000);prev=ms;t+=dt
 while(dt>0&&state==='flight'){let step=Math.min(dt,1/120);update(step);dt-=step}
 scene(dist)
 if(!bird.naturalWidth||!sky.naturalWidth){
 label('Ładowanie…',W/2,360,42,'#fff','#431763')
 requestAnimationFrame(frame);return
 }
 if(state==='intro')menu()
 else{
 for(let g of gates)drawGate(g)
 chick(px(),y,.47,pitch,phase)
 if(state==='over')results()
 }
 if(state!=='flight')button()
 const stage=1+Math.floor(score/100)
 $('level').hidden=state==='intro'
 if($('level').textContent!=='Poziom '+stage)$('level').textContent='Poziom '+stage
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









