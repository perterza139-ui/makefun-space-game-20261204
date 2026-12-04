import { RESOURCE_LABEL } from './config.js';
import { sound } from './audio.js';
export function nearby(game){return [...game.sector.worlds,game.sector.station].find(w=>Math.hypot(w.x-game.ship.x,w.y-game.ship.y)<w.r+105);}
export function record(game,title,text){game.log.unshift({title,text,sol:Math.floor(game.time/20)+1});game.banner=title;game.bannerTime=4;sound('discover');}
export function scan(game){
  const w=nearby(game); game.pulse=1; sound('scan');
  if(!w || w===game.sector.station){game.message='No survey target in range';return;}
  if(!w.scanned){w.scanned=true;record(game,'CHARTED · '+w.name,w.flavor+' Resource: '+RESOURCE_LABEL[w.resource]+'.');} else game.message=w.name+' already charted · '+RESOURCE_LABEL[w.resource];
}
export function dock(game){
  const w=nearby(game); if(!w){game.message='Move closer to a world or station';return;}
  sound('dock');
  if(w===game.sector.station){
    const c=game.ship.cargo; const earned=c.helium*18+c.minerals*25+c.artifacts*50;game.ship.credits+=earned;c.helium=c.minerals=c.artifacts=0;game.ship.fuel=100;game.ship.hull=100;
    game.message=earned?'Cargo sold for '+earned+' credits. Ship restored.':'Ship refuelled and repaired.';
    if(game.sector.worlds.every(p=>p.scanned)) game.screen='complete'; return;
  }
  if(!w.landed){w.landed=true;record(game,'LANDFALL · '+w.name,'Survey crew touched down. '+w.flavor);}
  if(w.stock>0){game.ship.cargo[w.resource]++;w.stock--;game.message='Collected '+RESOURCE_LABEL[w.resource]+' · '+w.stock+' deposits remain';}else game.message='Local deposits exhausted';
}
export function checkAnomaly(game){const a=game.sector.anomaly;if(!a.found&&Math.hypot(a.x-game.ship.x,a.y-game.ship.y)<a.r+30){a.found=true;record(game,'ANOMALY · THE LANTERN','A signal without a sender flickers at the edge of hearing.');}}
