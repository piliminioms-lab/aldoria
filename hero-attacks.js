/* Hero attacks copied from the supplied index; boss AI remains unchanged. */
(function(){
 const HS={'Mago':'orb','Guerrero':'blade','Arquero':'arrow','Ninja':'shuriken','Princesa':'star','Elfo':'leaf','Unicornio':'rainbow','Vampiro':'bat','Hada':'dust','Bruja':'poison'};
 let ALLB=[];
 const _shot=shot;
 shot=function(x,y,vx,vy,dmg,life,from,r,pierce){
  if(from!=='p'||shot.raw){_shot(x,y,vx,vy,dmg,life,from,r,pierce);return}
  let p=null,bd=1e9;P.forEach(q=>{const d=Math.hypot(q.x-x,q.y-y);if(d<bd){bd=d;p=q}});const sty=p&&HS[p.c.n];
  const add=(vx2,vy2,d2,pr)=>{_shot(x,y,vx2,vy2,d2,life,from,r,pr);const b=B[B.length-1];b.sty=sty;b.own=p;b.t0=now();b.sd=Math.random()*6};
  if(sty==='arrow')add(vx*1.5,vy*1.5,dmg,pierce);
  else if(sty==='shuriken'){const a=Math.atan2(vy,vx),s=Math.hypot(vx,vy);[-.2,0,.2].forEach((o,i)=>add(Math.cos(a+o)*s,Math.sin(a+o)*s,i===1?dmg:dmg*.55,0))}
  else if(sty==='blade'||sty==='rainbow')add(vx*.85,vy*.85,dmg,1);
  else add(vx,vy,dmg,pierce)};

 function tick(dt){if(state!=='play')return;const t=now(),k=dt/16.67;

  B.forEach(b=>{if(!b.sty)return;const age=t-b.t0;
   if(b.sty==='orb'||b.sty==='dust'){let tg=null,bd=b.sty==='dust'?260:200;E.forEach(e=>{const d=Math.hypot(e.x-b.x,e.y-b.y);if(d<bd){bd=d;tg=e}});if(tg){const s=Math.hypot(b.vx,b.vy),a=Math.atan2(b.vy,b.vx),ta=Math.atan2(tg.y-b.y,tg.x-b.x);let da=ta-a;while(da>Math.PI)da-=6.283;while(da<-Math.PI)da+=6.283;const na=a+da*.12;b.vx=Math.cos(na)*s;b.vy=Math.sin(na)*s}}
   if(b.sty==='leaf'){const s=Math.hypot(b.vx,b.vy)||1,w=Math.cos(age/70)*1.6*k;b.x+=-b.vy/s*w;b.y+=b.vx/s*w}
   const nx=b.x+b.vx*k,ny=b.y+b.vy*k;
   if(b.from==='p'){for(const e of E){if(b.hit.has(e))continue;if(Math.hypot(e.x-nx,e.y-ny)<e.r+b.r+2){
     if(b.sty==='bat'&&b.own){b.own.hp=Math.min(b.own.max,b.own.hp+3);FX.push({x:b.own.x,y:b.own.y-28,r:0,max:0,t:0,c:'#ff6b81',l:22,tx:'+3'})}
     if(b.sty==='poison'){e.psn=t+2500}
     if(b.sty==='star'&&b.own)P.forEach(q=>{if(q.alive&&Math.hypot(q.x-b.own.x,q.y-b.own.y)<160)q.hp=Math.min(q.max,q.hp+1.5)});
     if(b.sty==='leaf')e.fr=Math.max(e.fr||0,t+350);
     break}}}
  });
  E.slice().forEach(e=>{if(e.psn&&t<e.psn){e.hp-=.35*k*cm();if(Math.random()<.08)FX.push({x:e.x+rnd(-8,8),y:e.y-e.r,r:2,max:8,t:0,c:'#7dff6a',l:14});if(e.hp<=0&&E.includes(e))killE(e)}});
 }
 const originalUpdate=update;update=function(dt){tick(dt);originalUpdate(dt)};
 function star(x,y,n,r1,r2,rot){g.beginPath();for(let i=0;i<n*2;i++){const r=i%2?r2:r1,a=rot+i*Math.PI/n;g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}g.closePath();g.fill()}
 function drawB(b,t){const a=Math.atan2(b.vy,b.vx),age=t-b.t0,x=b.x,y=b.y;g.save();
  switch(b.sty){
   case'orb':{const q=g.createRadialGradient(x,y,1,x,y,b.r+6);q.addColorStop(0,'#fff');q.addColorStop(.4,'#c77dff');q.addColorStop(1,'rgba(120,40,220,0)');g.fillStyle=q;g.beginPath();g.arc(x,y,b.r+6,0,7);g.fill();g.fillStyle='#e9d5ff';for(let i=0;i<3;i++){const s=age/90+i*2.1;g.fillRect(x+Math.cos(s)*9-1,y+Math.sin(s)*9-1,2,2)}break}
   case'blade':g.translate(x,y);g.rotate(age/40);g.fillStyle='#d9e2ec';g.fillRect(-14,-3,28,6);g.fillStyle='#8a5a2b';g.fillRect(-4,-6,8,12);g.fillStyle='#fff';g.fillRect(-12,-1,24,2);break;
   case'arrow':g.translate(x,y);g.rotate(a);g.strokeStyle='#8b5a2b';g.lineWidth=3;g.beginPath();g.moveTo(-16,0);g.lineTo(8,0);g.stroke();g.fillStyle='#cfd6dd';g.beginPath();g.moveTo(14,0);g.lineTo(6,-5);g.lineTo(6,5);g.fill();g.fillStyle='#e94b4b';g.fillRect(-18,-4,5,3);g.fillRect(-18,1,5,3);break;
   case'shuriken':g.fillStyle='#b8c2cc';star(x,y,4,9,3,age/35);g.fillStyle='#333';g.beginPath();g.arc(x,y,2,0,7);g.fill();break;
   case'star':g.shadowColor='#ff9ad5';g.shadowBlur=14;g.fillStyle='#ffc8ec';star(x,y,5,9,4,age/120);break;
   case'leaf':g.translate(x,y);g.rotate(a+Math.sin(age/70));g.fillStyle='#5fc95a';g.beginPath();g.ellipse(0,0,9,4,0,0,7);g.fill();g.strokeStyle='#2f7a2c';g.lineWidth=1;g.beginPath();g.moveTo(-9,0);g.lineTo(9,0);g.stroke();break;
   case'rainbow':for(let i=0;i<6;i++){g.fillStyle='hsl('+((age/3+i*60)%360)+',95%,62%)';g.globalAlpha=1-i*.15;g.beginPath();g.arc(x-b.vx*i*2.2,y-b.vy*i*2.2,b.r+2-i*.7,0,7);g.fill()}break;
   case'bat':g.translate(x,y);g.rotate(a);em('🦇',0,0,20);break;
   case'dust':g.shadowColor='#9ff3ff';g.shadowBlur=12;g.fillStyle='#e6fdff';star(x,y,4,8,2,age/60);for(let i=1;i<4;i++){g.globalAlpha=.5/i;g.fillRect(x-b.vx*i*3,y-b.vy*i*3,2,2)}break;
   case'poison':g.fillStyle='rgba(110,230,80,.85)';g.beginPath();g.arc(x,y,b.r+2,0,7);g.fill();g.fillStyle='#d6ffc8';g.beginPath();g.arc(x-2,y-2,2,0,7);g.fill();g.strokeStyle='#2c7a1e';g.lineWidth=2;g.beginPath();g.arc(x,y,b.r+2,0,7);g.stroke();break;
   case'web':g.strokeStyle='#f2f2ff';g.lineWidth=1.5;for(let r=3;r<=b.r+3;r+=4){g.beginPath();g.arc(x,y,r,0,7);g.stroke()}for(let i=0;i<6;i++){const s=i*Math.PI/3;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(s)*(b.r+4),y+Math.sin(s)*(b.r+4));g.stroke()}break;
   case'sting':g.translate(x,y);g.rotate(a);g.fillStyle='#b6ff5a';g.beginPath();g.moveTo(10,0);g.lineTo(-6,-4);g.lineTo(-6,4);g.fill();break;
   case'ice':g.translate(x,y);g.rotate(a);g.fillStyle='#cdefff';g.beginPath();g.moveTo(12,0);g.lineTo(0,-5);g.lineTo(-10,0);g.lineTo(0,5);g.fill();g.strokeStyle='#6fb8e8';g.stroke();break;
   case'fire':{const q=g.createRadialGradient(x,y,1,x,y,b.r+5);q.addColorStop(0,'#fff3a0');q.addColorStop(.5,'#ff8a1a');q.addColorStop(1,'rgba(200,30,0,0)');g.fillStyle=q;g.beginPath();g.arc(x,y,b.r+5,0,7);g.fill();break}
   case'wiz':g.shadowColor='#b05cff';g.shadowBlur=18;g.fillStyle='#2a0c45';g.beginPath();g.arc(x,y,b.r,0,7);g.fill();g.strokeStyle='#d9a8ff';g.lineWidth=2;g.beginPath();g.arc(x,y,b.r-2,age/100,age/100+4);g.stroke();break;
  }g.restore()}
 const originalWorld=storyWorld;storyWorld=function(t){originalWorld(t);ALLB.forEach(b=>{if(b.sty)drawB(b,t)})};
 const originalDraw=draw;draw=function(){ALLB=B;B=B.filter(b=>!b.sty);try{originalDraw()}finally{B=ALLB}};
})();
