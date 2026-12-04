import { SECTOR } from './config.js';
export function createShip() { return {x:1200,y:1100,vx:0,vy:0,angle:-Math.PI/2,fuel:100,hull:100,credits:0,cargo:{helium:0,minerals:0,artifacts:0},trail:[]}; }
export function moveShip(ship, input, sector, dt) {
  let dx=(input.has('d')||input.has('arrowright')?1:0)-(input.has('a')||input.has('arrowleft')?1:0);
  let dy=(input.has('s')||input.has('arrowdown')?1:0)-(input.has('w')||input.has('arrowup')?1:0);
  const thrust = Math.hypot(dx,dy)>0 && ship.fuel>0;
  if(thrust){ const n=Math.hypot(dx,dy); dx/=n;dy/=n; ship.angle=Math.atan2(dy,dx); ship.vx+=dx*105*dt;ship.vy+=dy*105*dt;ship.fuel=Math.max(0,ship.fuel-1.15*dt); if(ship.trail.length<65) ship.trail.push({x:ship.x-Math.cos(ship.angle)*15,y:ship.y-Math.sin(ship.angle)*15,life:1}); }
  const drag=Math.pow(.55,dt); ship.vx*=drag;ship.vy*=drag;
  ship.x=Math.max(15,Math.min(SECTOR-15,ship.x+ship.vx*dt)); ship.y=Math.max(15,Math.min(SECTOR-15,ship.y+ship.vy*dt));
  for(const p of ship.trail) p.life-=dt*1.5; ship.trail=ship.trail.filter(p=>p.life>0);
  for(const f of sector.fields) if(Math.hypot(ship.x-f.x,ship.y-f.y)<f.r) ship.hull=Math.max(0,ship.hull-2.5*dt);
  return thrust;
}
