import React, {useEffect, useRef} from 'react';

type Point={x:number;y:number;vx:number;vy:number;r:number};
export function NeuralCoast({motion}:{motion:boolean}){
 const canvas=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  const el=canvas.current;if(!el)return;const ctx=el.getContext('2d');if(!ctx)return;
  let w=0,h=0,raf=0,clock=0;const points:Point[]=[];const pointer={x:-1000,y:-1000};
  const seed=()=>{const rect=el.getBoundingClientRect();w=Math.max(1,rect.width);h=Math.max(1,rect.height);const dpr=Math.min(window.devicePixelRatio||1,2);el.width=Math.ceil(w*dpr);el.height=Math.ceil(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);points.length=0;const count=Math.min(75,Math.max(28,Math.round(w*h/15000)));for(let i=0;i<count;i++)points.push({x:Math.random()*w,y:Math.random()*h,vx:(Math.random()-.5)*.48,vy:(Math.random()-.5)*.35,r:1+Math.random()*1.7})};
  const move=(e:PointerEvent)=>{const rect=el.getBoundingClientRect();pointer.x=e.clientX-rect.left;pointer.y=e.clientY-rect.top};
  const leave=()=>{pointer.x=-1000;pointer.y=-1000};
  const draw=()=>{ctx.clearRect(0,0,w,h);clock++;const t=clock*.011;
   // Calm illuminated arcs over the shoreline, an AI research diagram rather than an opaque mask.
   ctx.lineWidth=1;for(let i=0;i<4;i++){ctx.beginPath();const y=h*(.23+i*.18);ctx.moveTo(0,y+16*Math.sin(t+i));ctx.bezierCurveTo(w*.27,y-55,w*.62,y+70,w,y-12*Math.sin(t*.75+i));ctx.strokeStyle=`rgba(117,229,219,${.075+i*.013})`;ctx.stroke()}
   for(let i=0;i<points.length;i++){const a=points[i];if(motion){a.x+=a.vx;a.y+=a.vy;if(a.x<0||a.x>w)a.vx*=-1;if(a.y<0||a.y>h)a.vy*=-1}const pd=Math.hypot(a.x-pointer.x,a.y-pointer.y);if(pd<160){ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(pointer.x,pointer.y);ctx.strokeStyle=`rgba(170,255,220,${(1-pd/160)*.27})`;ctx.lineWidth=.7;ctx.stroke()}
    for(let j=i+1;j<points.length;j++){const b=points[j],dist=Math.hypot(a.x-b.x,a.y-b.y);if(dist<145){ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.strokeStyle=`rgba(133,241,222,${(1-dist/145)*.30})`;ctx.lineWidth=.65;ctx.stroke()}}
    const glow=ctx.createRadialGradient(a.x,a.y,0,a.x,a.y,a.r*8);glow.addColorStop(0,'rgba(181,255,221,.58)');glow.addColorStop(.35,'rgba(98,230,221,.17)');glow.addColorStop(1,'rgba(98,230,221,0)');ctx.fillStyle=glow;ctx.beginPath();ctx.arc(a.x,a.y,a.r*8,0,Math.PI*2);ctx.fill();ctx.fillStyle='#c3fff0';ctx.globalAlpha=.48;ctx.beginPath();ctx.arc(a.x,a.y,a.r,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
   }
   if(motion)raf=requestAnimationFrame(draw)
  };
  seed();draw();const resize=new ResizeObserver(()=>{seed();if(!motion)draw()});resize.observe(el);window.addEventListener('pointermove',move);window.addEventListener('pointerout',leave);return()=>{cancelAnimationFrame(raf);resize.disconnect();window.removeEventListener('pointermove',move);window.removeEventListener('pointerout',leave)};
 },[motion]);
 return <canvas className="neural-coast" ref={canvas} aria-hidden="true"/>;
}
