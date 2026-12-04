import { record } from './discovery.js';
export function stageShot(game,name){
  if(name==='start') return;
  game.screen='playing'; game.time=132; game.ship.fuel=72;game.ship.hull=87;game.ship.credits=85;game.ship.cargo={helium:2,minerals:3,artifacts:1};
  for(const w of game.sector.worlds.slice(0,3)){w.scanned=true;w.landed=true;record(game,'CHARTED · '+w.name,w.flavor);}
  const target=game.sector.worlds[3];game.ship.x=target.x-185;game.ship.y=target.y+75;game.ship.angle=-.35;game.marker={x:target.x,y:target.y};game.banner='NEW HORIZON · '+target.name;game.bannerTime=100;
  if(name==='scan'){game.ship.x=target.x-120;game.ship.y=target.y+30;target.scanned=true;game.pulse=.65;record(game,'CHARTED · '+target.name,target.flavor+' Resource: Artifacts.');game.bannerTime=100;}
  if(name==='end'){for(const w of game.sector.worlds) w.scanned=true;game.ship.x=game.sector.station.x;game.ship.y=game.sector.station.y-110;game.screen='complete';game.banner='';game.bannerTime=0;game.message='';}
}
