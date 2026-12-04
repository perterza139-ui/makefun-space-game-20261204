import { generateSector } from './world.js';
import { createShip, moveShip } from './ship.js';
import { setupInput } from './input.js';
import { scan, dock, checkAnomaly } from './discovery.js';
import { toggleMute } from './audio.js';
import { render, resize, screenToWorld } from './render.js';
import { stageShot } from './shots.js';

const params=new URLSearchParams(location.search),seed=Number(params.get('seed'))||1;
function fresh(){return {sector:generateSector(seed),ship:createShip(),screen:'title',time:0,log:[],pulse:0,banner:'',bannerTime:0,message:'',messageTime:0,marker:null,endReason:''};}
let game=fresh();
function action(key,point){
  if(key==='m'){game.message=toggleMute()?'Sound muted':'Sound enabled';game.messageTime=2;return;}
  if(key==='r'){game=fresh();game.screen='playing';return;}
  if(game.screen==='title' && (key==='enter'||key===' ')){game.screen='playing';return;}
  if(game.screen!=='playing')return;
  if(key==='e')scan(game);if(key===' ')dock(game);if(key==='click')game.marker=screenToWorld(game,point);game.messageTime=3;
}
const keys=setupInput(document.querySelector('#space'),action);
resize();window.addEventListener('resize',resize);
const shot=params.get('shot');if(shot)stageShot(game,shot);
let previous=0;
function frame(now){
  const dt=Math.min((now-previous)/1000||0,.05);previous=now;
  if(game.screen==='playing' && !shot){game.time+=dt;moveShip(game.ship,keys,game.sector,dt);checkAnomaly(game);game.pulse=Math.max(0,game.pulse-dt*.65);game.bannerTime-=dt;game.messageTime-=dt;if(game.messageTime<=0)game.message='';
    if(game.ship.hull<=0){game.screen='gameover';game.endReason='The hull gave way in the asteroid fields. The Wayfarer falls silent.';}
    else if(game.ship.fuel<=0 && Math.hypot(game.ship.x-game.sector.station.x,game.ship.y-game.sector.station.y)>game.sector.station.r+105){game.screen='gameover';game.endReason='The tanks ran dry far from Hearth Station. Your last transmission joins the stars.';}
  }
  render(game);requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
