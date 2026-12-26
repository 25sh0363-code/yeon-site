import '@fontsource-variable/manrope'
import '@fontsource-variable/fraunces'
import '@fontsource-variable/fraunces/wght-italic.css'
import './style.css'
const $=s=>document.querySelector(s)
const sky=$('#sky'), c=sky.getContext('2d')
function landscape(){
 let seed=74,rand=()=> (seed=seed*16807%2147483647)/2147483647
 const w=sky.width=Math.round(sky.clientWidth/3),h=sky.height=Math.round(sky.clientHeight/3)
 function rect(color,x,y,a,b){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),a,b)}
 for(let i=0;i<w*h*.18;i++)rect(rand()<.5?'#9a4d2106':'#ffffff18',rand()*w,rand()*h,1,1)
 for(let [x,y] of [[0,.24],[.42,.18],[.93,.32],[.05,.74],[.5,.68],[.85,.79]]){
 for(let j=0;j<16;j++){let t=rand()*2-1;rect('#fff9e739',x*w+t*29,y*h-(1-t*t)*rand()*9,6+Math.floor(rand()*19),3)}
 }
 for(let [x,y] of [[.49,.39],[.89,.6],[.85,.19],[.4,.65],[.07,.32]]){
 for(let i=-4;i<=4;i++){let k=i===0?3:Math.abs(i)<2?1:0;rect('#e99556',x*w-k,y*h+i,2*k+1,1)}
 }
 ;['#f7bb88','#ec9876','#cb7460','#945450','#623e40'].forEach((color,j)=>{
 let noise=0
 for(let x=0;x<w;x++){
 noise=noise*.94+rand()*2-1
 let a=Math.abs(x/w-.5)*2,y=h*(.89+j*.042-a*a*.16)+Math.sin(x*.044+j*2)*5+noise
 rect(color,x,y,1,h)
 if(j>=2&&rand()<.3){let size=Math.floor(rand()*a**4*22+2)
 for(let i=0;i<size;i++){let k=Math.floor(i*.23*rand());rect(color,x-k,y-size+i,1+2*k,2)}}
 }
 })
}
landscape();addEventListener('resize',landscape)
let night=true
$('#light').onclick=e=>{
 night=!night;$('.room').style.backgroundImage='url(./'+(night?'night':'day')+'.png)'
 e.target.textContent=night?'Switch to daylight ☀':'Switch to night ☾'
}
const apps=[
['BUDDY','neutral','“How was your day?”','Talk out loud with your companion and see its expressions change.'],
['ECHO','echo','Saved · Jasmine tea','Keep a preference for your next conversation.'],
['LENS','lens','“That’s a fern.”','Point the camera at an object and ask about it.'],
['GRAPH','graph','▁▃▆█▆▃▁▃▆█','Explore plots, diagrams and AI-generated artwork.'],
['PLAY','play','♜ ♞ ♝ ♛ ♚ ♝ ♞ ♜','Play interactive games or challenge the AI to chess.'],
['MOMENTS','moments','Sunset · 18:42','Take a photograph and revisit it later.'],
['RELAY','relay','안녕하세요 → Hello','Translate speech between languages in real time.'],
['YEON Connect','happy','Mac · Connected','Control your Mac through the native YEON Connect app.']]
for(const [title,icon,sample,copy] of apps){
 const btn=document.createElement('button')
 btn.innerHTML='<img alt="" src="./'+icon+'.png">'+title
 btn.onclick=()=>{
 for(const item of $('#choices').children)item.setAttribute('aria-pressed',item===btn)
 $('#display').innerHTML=btn.innerHTML+'<strong>'+sample+'</strong>'
 $('#description').textContent=copy
 }
 $('#choices').append(btn)
}
$('#choices button').click()
const {photos,video,devpost}=window.yeonMedia
$('#dev').href=devpost||'https://devpost.com/software/search?query=YEON'
$('#dev').textContent=devpost?'Devpost ↗':'Search Devpost ↗'
if(!photos.length)$('#media').innerHTML='<img class="placeholder" alt="" src="./moments.png">Hardware photos coming soon<br>'
for(const {src,alt} of photos){let im=new Image();im.src=src;im.alt=alt;$('#media').append(im)}
if(video){let link=document.createElement('a');link.href=video;link.textContent='Watch the hardware demo ↗';$('#media').append(link)}
else $('#media').append('Demo video coming soon')
const model=$('#model'),rotate=$('#rotate')
function simple(){
 rotate.textContent='Switch apartment lighting'
 let day=true
 rotate.onclick=()=>{day=!day;$('#fallback').style.backgroundImage='url(./'+(day?'day':'night')+'.png)'}
}
if(matchMedia('(max-width: 700px), (prefers-reduced-motion: reduce)').matches)simple()
else import('./model.js').then(m=>m.start(model,rotate)).catch(simple)
