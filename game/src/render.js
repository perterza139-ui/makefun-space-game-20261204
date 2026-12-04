import { SECTOR, RESOURCE_LABEL } from './config.js';
import { nearby } from './discovery.js';
const canvas=document.querySelector('#space'),ctx=canvas.getContext('2d'),map=document.querySelector('#map'),mc=map.getContext('2d');
const el=id=>document.getElementById(id);
export function resize(){canvas.width=innerWidth*devicePixelRatio;canvas.height=innerHeight*devicePixelRatio;ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);}
export function screenToWorld(game,p){return {x:p.x-innerWidth/2+game.ship.x,y:p.y-innerHeight/2+game.ship.y};}
function circle(x,y,r,color){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();}
function worldArt(w,x,y){
  const glow=ctx.createRadialGradient(x,y,w.r*.5,x,y,w.r*1.7);glow.addColorStop(0,w.color+'55');glow.addColorStop(1,w.color+'00');circle(x,y,w.r*1.7,glow);
  if(w.type==='DERELICT STATION'){ctx.save();ctx.translate(x,y);ctx.rotate(.4);ctx.strokeStyle=w.color;ctx.lineWidth=5;ctx.strokeRect(-35,-25,70,50);ctx.strokeRect(-50,-8,100,16);ctx.restore();return;}
  if(w.type==='GAS GIANT'){ctx.save();ctx.translate(x,y);ctx.rotate(-.35);ctx.strokeStyle='#d2b9e899';ctx.lineWidth=9;ctx.beginPath();ctx.ellipse(0,0,w.r*1.55,w.r*.35,0,0,Math.PI*2);ctx.stroke();ctx.restore();}
  const g=ctx.createRadialGradient(x-w.r*.35,y-w.r*.4,2,x,y,w.r);g.addColorStop(0,w.color);g.addColorStop(.65,w.color);g.addColorStop(1,'#172630');circle(x,y,w.r,g);
  ctx.save();ctx.beginPath();ctx.arc(x,y,w.r,0,Math.PI*2);ctx.clip();ctx.strokeStyle='#ffffff24';ctx.lineWidth=w.type==='GAS GIANT'?12:5;for(let i=-2;i<3;i++){ctx.beginPath();ctx.ellipse(x-10,y+i*24,w.r*1.2,12,-.2,0,Math.PI*2);ctx.stroke();}ctx.restore();
}
export function render(game){
  const W=innerWidth,H=innerHeight,s=game.ship, ox=W/2-s.x,oy=H/2-s.y;ctx.clearRect(0,0,W,H);ctx.fillStyle='#07131e';ctx.fillRect(0,0,W,H);
  const neb=ctx.createRadialGradient(W*.6,H*.45,10,W*.6,H*.45,W*.7);neb.addColorStop(0,'#23404a66');neb.addColorStop(.5,'#13293844');neb.addColorStop(1,'#07111a00');ctx.fillStyle=neb;ctx.fillRect(0,0,W,H);
  for(const star of game.sector.stars){let x=((star.x-s.x*star.depth)%W+W)%W,y=((star.y-s.y*star.depth)%H+H)%H;circle(x,y,star.size,'#bce9e5aa');}
  ctx.strokeStyle='#8cb6ac0c';ctx.lineWidth=1;for(let x=((ox%200)+200)%200;x<W;x+=200){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();}for(let y=((oy%200)+200)%200;y<H;y+=200){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
  for(const f of game.sector.fields){ctx.strokeStyle='#d8a47b33';ctx.setLineDash([4,7]);ctx.beginPath();ctx.arc(f.x+ox,f.y+oy,f.r,0,7);ctx.stroke();ctx.setLineDash([]);for(const r of f.rocks){circle(f.x+r.x+ox,f.y+r.y+oy,r.r,'#8e8177');}}
  const a=game.sector.anomaly;ctx.strokeStyle='#b48df0aa';ctx.lineWidth=2;ctx.beginPath();ctx.arc(a.x+ox,a.y+oy,25,0,5);ctx.stroke();ctx.beginPath();ctx.arc(a.x+ox,a.y+oy,14,2,7);ctx.stroke();
  for(const w of game.sector.worlds){const x=w.x+ox,y=w.y+oy;worldArt(w,x,y);ctx.textAlign='center';ctx.fillStyle='#e8f3eb';ctx.font='15px Georgia';ctx.fillText(w.name,x,y+w.r+25);ctx.font='9px Arial';ctx.fillStyle='#a6c6bd';ctx.fillText(w.scanned?RESOURCE_LABEL[w.resource].toUpperCase():w.type,x,y+w.r+40);}
  const st=game.sector.station,x=st.x+ox,y=st.y+oy;ctx.save();ctx.translate(x,y);ctx.rotate(Math.PI/4);ctx.strokeStyle='#99ebd0';ctx.lineWidth=3;ctx.strokeRect(-31,-31,62,62);ctx.strokeRect(-18,-18,36,36);ctx.restore();circle(x,y,7,'#daf8db');ctx.fillStyle='#d3eee2';ctx.font='14px Georgia';ctx.textAlign='center';ctx.fillText(st.name,x,y+65);
  if(game.marker){ctx.strokeStyle='#e9c98c99';ctx.setLineDash([3,7]);ctx.beginPath();ctx.moveTo(W/2,H/2);ctx.lineTo(game.marker.x+ox,game.marker.y+oy);ctx.stroke();ctx.setLineDash([]);ctx.strokeRect(game.marker.x+ox-6,game.marker.y+oy-6,12,12);}
  for(const p of s.trail) circle(p.x+ox,p.y+oy,3*p.life,'#9ef2d0'+Math.floor(p.life*180).toString(16).padStart(2,'0'));
  ctx.save();ctx.translate(W/2,H/2);ctx.rotate(s.angle);ctx.fillStyle='#d9f1df';ctx.beginPath();ctx.moveTo(19,0);ctx.lineTo(-12,-10);ctx.lineTo(-7,0);ctx.lineTo(-12,10);ctx.closePath();ctx.fill();ctx.fillStyle='#5ebda9';ctx.fillRect(-6,-3,11,6);ctx.restore();
  if(game.pulse>0){ctx.strokeStyle=`rgba(155,245,215,${game.pulse})`;ctx.lineWidth=2;ctx.beginPath();ctx.arc(W/2,H/2,(1-game.pulse)*200+25,0,7);ctx.stroke();}
  drawHud(game);
}
function drawHud(g){
  const s=g.ship,count=g.sector.worlds.filter(w=>w.scanned).length;el('fuel').textContent=Math.ceil(s.fuel)+'%';el('hull').textContent=Math.ceil(s.hull)+'%';el('fuelbar').style.width=s.fuel+'%';el('hullbar').style.width=s.hull+'%';for(const k of ['helium','minerals','artifacts'])el(k).textContent=s.cargo[k];el('credits').textContent=s.credits;el('clock').textContent='SOL '+String(Math.floor(g.time/20)+1).padStart(3,'0');el('objective').innerHTML=`${count===7?'☑':'☐'} Chart seven worlds <b>${count}/7</b><br>${g.screen==='complete'?'☑':'☐'} Return to Hearth Station`;
  el('log').innerHTML=g.log.length?g.log.slice(0,5).map(e=>`<div class="logentry"><b>${e.title} · SOL ${String(e.sol).padStart(3,'0')}</b><span>${e.text}</span></div>`).join(''):'<div class="logentry"><span>Your journal awaits its first discovery. Fly near a world and scan it.</span></div>';
  const near=nearby(g);el('status').textContent=g.message || (near?'IN RANGE OF '+near.name.toUpperCase()+' · E SCAN / SPACE DOCK':'Explore the sector · click to set a course');
  const banner=el('banner');banner.classList.toggle('hidden',g.bannerTime<=0);banner.querySelector('b').textContent=g.banner;
  mc.clearRect(0,0,210,150);mc.fillStyle='#091922';mc.fillRect(0,0,210,150);const mx=v=>12+v/SECTOR*186,my=v=>8+v/SECTOR*134;mc.strokeStyle='#537a733d';for(let i=1;i<4;i++){mc.beginPath();mc.moveTo(i*52,0);mc.lineTo(i*52,150);mc.stroke();}for(const w of g.sector.worlds){mc.fillStyle=w.scanned?w.color:'#597b7a';mc.beginPath();mc.arc(mx(w.x),my(w.y),w.scanned?4:3,0,7);mc.fill();}mc.fillStyle='#cbf8dc';mc.fillRect(mx(g.sector.station.x)-3,my(g.sector.station.y)-3,6,6);mc.fillStyle='#fff';mc.beginPath();mc.arc(mx(s.x),my(s.y),3,0,7);mc.fill();
  const overlay=el('overlay');overlay.classList.toggle('hidden',g.screen==='playing');if(g.screen!=='playing'){const complete=g.screen==='complete',over=g.screen==='gameover';el('overline').textContent=complete?'CHARTER COMPLETE / WELCOME HOME':over?'EXPEDITION SIGNAL LOST':'A VOYAGE INTO THE UNKNOWN';el('title').innerHTML=complete?'The stars<br>are yours.':over?'Lost among<br>the stars.':'Starlight<br>Charter';el('description').textContent=complete?'Seven worlds charted. A thousand stories still waiting. Your voyage has made the dark a little smaller.':over?g.endReason:'Seven distant worlds. One small ship. Chart the sector, gather its stories, and find your way home.';el('cta').textContent=complete||over?'PRESS R TO FLY AGAIN':'PRESS ENTER TO BEGIN';}
}
