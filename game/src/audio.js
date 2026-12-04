let context, muted=false;
export function toggleMute(){ muted=!muted; return muted; }
export function sound(kind){
  if(muted) return;
  try { context ||= new AudioContext(); const notes=kind==='discover'?[520,660,880]:kind==='scan'?[600,800]:[150]; notes.forEach((freq,i)=>{const o=context.createOscillator(),g=context.createGain(),t=context.currentTime+i*.09; o.type=kind==='dock'?'triangle':'sine';o.frequency.setValueAtTime(freq,t);g.gain.setValueAtTime(.055,t);g.gain.exponentialRampToValueAtTime(.001,t+.15);o.connect(g).connect(context.destination);o.start(t);o.stop(t+.16);}); } catch { /* Audio is optional. */ }
}
