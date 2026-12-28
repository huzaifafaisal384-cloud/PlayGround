const canvas=document.getElementById('canvas'),ctx=canvas.getContext('2d');
let W,H,dpr,playing=false,over=false,time=0,distance=0,speed=0,boost=0,roadX=0,curve=0;
let car={x:0,vx:0,color:'#ff3ea5'}, obstacles=[],particles=[];
const keys={left:false,right:false,brake:false,boost:false};
function resize(){dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;canvas.width=W*dpr;canvas.height=H*dpr;canvas.style.width=W+'px';canvas.style.height=H+'px';ctx.setTransform(dpr,0,0,dpr,0,0)}
addEventListener('resize',resize);resize();
function roadWidth(y){return W*(.17+.58*(1-Math.pow(1-y/H,1.7)));}
function roadCenter(y){return W/2+curve*Math.sin((y/H)*2.2+time*.05)*W*.08+roadX*(y/H)*.22}
function roundedRect(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r)}
function reset(){distance=0;speed=20;boost=100;roadX=0;car.x=0;car.vx=0;obstacles=[];particles=[];over=false;time=0;document.getElementById('gameover').classList.remove('show');}
document.querySelectorAll('.carpick').forEach(p=>p.onclick=()=>{document.querySelectorAll('.carpick').forEach(x=>x.classList.remove('selected'));p.classList.add('selected');car.color=p.dataset.color;document.documentElement.style.setProperty('--pink',car.color)});
document.getElementById('start').onclick=()=>{reset();playing=true;document.getElementById('menu').classList.add('hide')};
document.getElementById('restart').onclick=()=>{reset();playing=true};
const bind=(id,key)=>{const el=document.getElementById(id);const on=e=>{e.preventDefault();keys[key]=true;el.classList.add('active')};const off=e=>{e.preventDefault();keys[key]=false;el.classList.remove('active')};el.addEventListener('pointerdown',on);el.addEventListener('pointerup',off);el.addEventListener('pointercancel',off);el.addEventListener('pointerleave',off)};
bind('left','left');bind('right','right');bind('brake','brake');bind('boost','boost');
addEventListener('keydown',e=>{if(['ArrowLeft','a','A'].includes(e.key))keys.left=true;if(['ArrowRight','d','D'].includes(e.key))keys.right=true;if(['ArrowDown','s','S'].includes(e.key))keys.brake=true;if([' ','Shift','ArrowUp','w','W'].includes(e.key))keys.boost=true});
addEventListener('keyup',e=>{if(['ArrowLeft','a','A'].includes(e.key))keys.left=false;if(['ArrowRight','d','D'].includes(e.key))keys.right=false;if(['ArrowDown','s','S'].includes(e.key))keys.brake=false;if([' ','Shift','ArrowUp','w','W'].includes(e.key))keys.boost=false});
function spawn(){const lane=(Math.floor(Math.random()*5)-2)*.16;obstacles.push({z:1.02,lane,kind:Math.random()<.2?'barrier':'traffic',phase:Math.random()*6})}
function project(z,lane){const t=1-z;const y=H*(.08+t*.86);const w=roadWidth(y);const c=roadCenter(y);return{x:c+lane*w*.5,y,w};}
function drawRoad(){ctx.fillStyle='#090d18';ctx.fillRect(0,0,W,H);
 // sky glow
 let g=ctx.createLinearGradient(0,0,0,H*.55);g.addColorStop(0,'#15172f');g.addColorStop(.7,'#0d1022');g.addColorStop(1,'#080b16');ctx.fillStyle=g;ctx.fillRect(0,0,W,H*.58);
 // distant city
 for(let i=0;i<18;i++){let x=(i*137-time*2)% (W+160)-80,h=25+(i*31%70);ctx.fillStyle=i%3?'#11182b':'#16182f';ctx.fillRect(x,H*.28-h,45,h);ctx.fillStyle='#ffcf70';for(let y=H*.28-h+9;y<H*.28-8;y+=12)for(let xx=x+8;xx<x+40;xx+=12)if((xx+y+i)%5<3)ctx.fillRect(xx,y,3,5)}
 // road strips in slices
 for(let i=0;i<80;i++){let y1=i/80*H,y2=(i+1)/80*H;let c1=roadCenter(y1),c2=roadCenter(y2),w1=roadWidth(y1),w2=roadWidth(y2);ctx.beginPath();ctx.moveTo(c1-w1/2,y1);ctx.lineTo(c1+w1/2,y1);ctx.lineTo(c2+w2/2,y2);ctx.lineTo(c2-w2/2,y2);ctx.closePath();ctx.fillStyle=i%2?'#171a29':'#191c2c';ctx.fill();
 if(i%5===0){ctx.fillStyle='rgba(255,62,165,.07)';ctx.fillRect(c1-w1/2,y1,w1,y2-y1)} }
 // edge neon and lane markers
 for(let edge of [-1,1]){ctx.strokeStyle=edge<0?'#ff3ea5':'#42e8ff';ctx.lineWidth=3;ctx.shadowBlur=12;ctx.shadowColor=edge<0?'#ff3ea5':'#42e8ff';ctx.beginPath();for(let y=0;y<=H;y+=12){let c=roadCenter(y),w=roadWidth(y);let x=c+edge*w/2; y===0?ctx.moveTo(x,y):ctx.lineTo(x,y)}ctx.stroke();ctx.shadowBlur=0}
 for(let lane of [-.5,0,.5]){ctx.strokeStyle='rgba(225,230,246,.42)';ctx.lineWidth=2;ctx.setLineDash([20,28]);ctx.lineDashOffset=-time*260*speed/120;ctx.beginPath();for(let y=0;y<=H;y+=12){let c=roadCenter(y),w=roadWidth(y),x=c+lane*w/2;y===0?ctx.moveTo(x,y):ctx.lineTo(x,y)}ctx.stroke();ctx.setLineDash([])}
}
function drawCar(x,y,w,color,enemy=false){ctx.save();ctx.translate(x,y);let s=w/90;ctx.scale(s,s);ctx.shadowBlur=enemy?8:18;ctx.shadowColor=color;ctx.fillStyle='#080a10';roundedRect(-30,13,18,13,5);ctx.fill();roundedRect(12,13,18,13,5);ctx.fill();ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(-28,-22);ctx.lineTo(-38,5);ctx.lineTo(-30,24);ctx.lineTo(30,24);ctx.lineTo(38,5);ctx.lineTo(28,-22);ctx.lineTo(12,-34);ctx.lineTo(-12,-34);ctx.closePath();ctx.fill();ctx.shadowBlur=0;ctx.fillStyle=enemy?'#121c32':'#171a35';ctx.beginPath();ctx.moveTo(-20,-20);ctx.lineTo(-12,-30);ctx.lineTo(12,-30);ctx.lineTo(20,-20);ctx.lineTo(15,-8);ctx.lineTo(-15,-8);ctx.closePath();ctx.fill();ctx.fillStyle='#ff335c';ctx.fillRect(-27,17,11,5);ctx.fillRect(16,17,11,5);ctx.fillStyle='rgba(255,255,255,.8)';ctx.fillRect(-28,-10,5,4);ctx.fillRect(23,-10,5,4);ctx.restore();}
function update(dt){if(!playing)return;time+=dt;if(!over){let target=keys.brake?55:(keys.boost&&boost>0?175:125);speed+=(target-speed)*dt*(keys.boost?2:1);if(keys.boost&&boost>0)boost-=28*dt;else boost=Math.min(100,boost+10*dt);let acc=(keys.left?-1:0)+(keys.right?1:0);car.vx+=acc*dt*1.5;car.vx*=Math.pow(.08,dt);car.x+=car.vx*dt*.8;car.x=Math.max(-.82,Math.min(.82,car.x));roadX=roadX*.94+(-car.vx*.04)*.06;curve=Math.sin(time*.18)*.35;distance+=speed*dt*.055;if(Math.random()<dt*.9)spawn();for(let o of obstacles){o.z-=dt*(.18+speed/700);let p=project(o.z,o.lane);if(o.z<.08&&o.z>.02){let dx=Math.abs((car.x-o.lane));if(dx<.13){over=true;playing=false;document.getElementById('final').textContent=`Distance ${Math.floor(distance)} m · Speed ${Math.floor(speed)} km/h`;setTimeout(()=>document.getElementById('gameover').classList.add('show'),250)}}}obstacles=obstacles.filter(o=>o.z>-0.12);document.getElementById('speed').textContent=Math.floor(speed);document.getElementById('score').textContent=String(Math.floor(distance)).padStart(4,'0');document.querySelectorAll('.mult i').forEach((el,i)=>el.classList.toggle('on',i<Math.floor(boost/20)));}}
function draw(){drawRoad();let sorted=[...obstacles].sort((a,b)=>b.z-a.z);for(let o of sorted){if(o.z<0||o.z>1.02)continue;let p=project(o.z,o.lane),sz=12+p.w*.08;drawCar(p.x,p.y,sz,o.kind==='barrier'?'#ffd84d':'#ff4f87',true)}
 let carY=H*.79,carW=Math.min(W*.16,105);drawCar(W/2+car.x*roadWidth(carY)*.5,carY,carW,car.color,false);
 // speed streaks
 if(speed>150){ctx.strokeStyle='rgba(120,200,255,.18)';ctx.lineWidth=1;for(let i=0;i<12;i++){let x=(i*173+time*900)%W,y=(i*97+time*500)%H;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(x-W/2)*.08,y+30);ctx.stroke()}}
}
function loop(t){let dt=Math.min(.033,(t-(loop.last||t))/1000);loop.last=t;update(dt);draw();requestAnimationFrame(loop)}requestAnimationFrame(loop);
