export function setupInput(canvas, action) {
  const keys=new Set();
  window.addEventListener('keydown',e=>{const k=e.key.toLowerCase(); if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k)) e.preventDefault(); if(!e.repeat && [' ','e','m','r','enter'].includes(k)) action(k); keys.add(k);});
  window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
  window.addEventListener('blur',()=>keys.clear());
  canvas.addEventListener('click',e=>{const rect=canvas.getBoundingClientRect(); action('click',{x:e.clientX-rect.left,y:e.clientY-rect.top});});
  return keys;
}
