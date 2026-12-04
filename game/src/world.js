import { SECTOR, STATION, WORLDS } from './config.js';
import { seededRandom } from './random.js';

export function generateSector(seed = 1) {
  const random = seededRandom(seed);
  const worlds = WORLDS.map(w => ({...w, x:w.x+(random()-.5)*100, y:w.y+(random()-.5)*100, scanned:false, landed:false, stock:3}));
  const stars = Array.from({length:260}, () => ({x:random()*SECTOR,y:random()*SECTOR,size:random()*1.7+.3,depth:random()*.6+.25}));
  const fields = [{x:640,y:1000,r:165},{x:1550,y:690,r:150},{x:1950,y:1680,r:150}].map(f => ({...f, rocks:Array.from({length:25},()=>({x:(random()-.5)*f.r*1.7,y:(random()-.5)*f.r*1.7,r:3+random()*10,a:random()*6.28}))}));
  return {worlds, station:{...STATION}, stars, fields, anomaly:{x:1470,y:1550,r:55,found:false}};
}
