/* Story settings and original illustrations; no gameplay progression changes. */
(function(){
const WORLD_SOURCES={"1": "./assets/illustration-213ff89b7d75.webp", "2": "./assets/illustration-f2a8ad5c8baa.webp", "3": "./assets/illustration-94eaee16f1cb.webp", "4": "./assets/illustration-d9a19e086ee6.webp"};
const ENEMY_SOURCES={"slime": "./assets/illustration-5f1537b1c60e.png", "bat": "./assets/illustration-d39acc1c16cc.png", "mage": "./assets/illustration-b978801c8fc9.png", "brute": "./assets/illustration-0e787e97576d.png", "skeleton": "./assets/illustration-2470c208fdf2.png", "ghost": "./assets/illustration-7d0f57474c18.png", "zombie": "./assets/illustration-ff14b1511687.png", "gargoyle": "./assets/illustration-2812cdde5251.png", "knight": "./assets/illustration-764efd92cc77.png", "spider": "./assets/illustration-ea9e1bbad7ad.png", "bandit": "./assets/illustration-95f550e2a90c.png", "scorpion": "./assets/illustration-c0114c8fad5b.png", "wolf": "./assets/illustration-100d075586a9.png", "icegolem": "./assets/illustration-d516b3653167.png", "fireimp": "./assets/illustration-14e9970af686.png", "ashbrute": "./assets/illustration-2de00238e57c.png"};
const CITIZEN_SOURCES=[["./assets/illustration-a8c60f054d74.png", 58], ["./assets/illustration-1de0a184d1a9.png", 55], ["./assets/illustration-fd1e173501fd.png", 55], ["./assets/illustration-bc85c8303632.png", 50]];
const worlds=[];
Object.entries(WORLD_SOURCES).forEach(([key,src])=>{const im=new Image();im.src=src;worlds[Number(key)]=im});
window.WORLD_BG=worlds;
const names={knight:'dark-knight',mage:'mage_e'};
Object.entries(ENEMY_SOURCES).forEach(([name,src])=>{const im=new Image();im.addEventListener('load',()=>{PIXEL_SPRITES[names[name]||name]=im});im.src=src});
const originalKind=pixelEnemyKind;
const kinds={slime:'slime',bat:'bat',mage:'mage_e',brute:'brute',skel:'skeleton',ghost:'ghost',zombi:'zombie',garg:'gargoyle',knight:'dark-knight',spiderling:'spider',bandit:'bandit',scorpionling:'scorpion',wolf:'wolf',icegolem:'icegolem',fireimp:'fireimp',ashbrute:'ashbrute'};
pixelEnemyKind=function(e){return !e.vil&&!e.wiz&&kinds[e.t]?kinds[e.t]:originalKind(e)};
const citizens=CITIZEN_SOURCES.map(([src])=>{const im=new Image();im.src=src;return im});
function figure(im,x,y,h,t,flip){
 if(!im||!im.complete||!im.naturalWidth)return;
 const w=h*im.naturalWidth/im.naturalHeight;
 g.save();g.imageSmoothingEnabled=true;g.translate(x,y+Math.sin(t/320+x)*1.5);if(flip)g.scale(-1,1);
 g.fillStyle='rgba(0,0,0,.32)';g.beginPath();g.ellipse(0,2,w*.4,6,0,0,Math.PI*2);g.fill();g.drawImage(im,-w/2,-h,w,h);g.restore();
}
window.drawStoryFigure=figure;
window.drawCitizen=function(i,x,y,h,t,flip){figure(citizens[i%citizens.length],x,y,h,t,flip)};
function cover(im,t){if(!im||!im.complete||!im.naturalWidth)return false;
 const zoom=1.025,scale=Math.max(W/im.naturalWidth,H/im.naturalHeight)*zoom;
 const w=im.naturalWidth*scale,h=im.naturalHeight*scale;
 g.imageSmoothingEnabled=true;g.drawImage(im,(W-w)/2+Math.sin(t/5200)*3,(H-h)/2,w,h);return true;
}
const SETTING_SOURCES={"kingdom": "./assets/kingdom.webp", "library": "./assets/castle-room-01.png", "dungeon": "./assets/castle-room-11.png", "throne": "./assets/castle-room-00.png"};
const CASTLE_ROOM_SOURCES={
  4:'./assets/castle-room-00.png',
  5:'./assets/castle-room-01.png',
  6:'./assets/castle-room-09.png',
  7:'./assets/castle-room-11.png',
  8:'./assets/castle-room-08.png',
  9:'./assets/castle-room-13.png'
};
const settings={};
Object.entries(SETTING_SOURCES).forEach(([name,src])=>{const im=new Image();im.src=src;settings[name]=im});
const castleRooms={};
Object.entries(CASTLE_ROOM_SOURCES).forEach(([stage,src])=>{const im=new Image();im.src=src;castleRooms[stage]=im});
window.ALDORIA_SETTINGS=settings;
window.drawAldoriaTerrain=function(t){
 const bi=S.cur.th;
 const interior=bi===4?(castleRooms[S.i]|| (S.cur.n.includes('Biblioteca')?settings.library:S.cur.cit?settings.dungeon:S.cur.wiz===1?settings.throne:null)):null;
 return cover(interior|| (bi===0?FOR:worlds[bi]),t);
};
window.drawAldoriaSetting=function(scene,bi,t){
 const setting=scene&&scene.setting||'terrain';
 const name=setting==='refuge'?'kingdom':setting;
 if(settings[name])return cover(settings[name],t);
 if(bi===0){
  if(!cover(FOR,t))return false;
  const shade=g.createLinearGradient(0,0,0,H);shade.addColorStop(0,'rgba(6,18,24,.26)');shade.addColorStop(.65,'rgba(7,23,21,.08)');shade.addColorStop(1,'rgba(4,12,16,.42)');g.fillStyle=shade;g.fillRect(0,0,W,H);return true;
 }
 return cover(worlds[bi],t);
};
// Explicit setting for every story beat prevents desert backdrops in the royal court.
const intro=CINE.intro;
intro[0].setting='kingdom';intro[0].biome=0;
intro[1].setting='throne';intro[1].biome=4;
intro[2].setting='library';intro[2].biome=4;
intro[3].setting='castle-exterior';intro[3].biome=4;
intro[4].setting='throne';intro[4].biome=4;
const guardianIndex=intro.findIndex(s=>s.art.some(a=>a.pixel==='v_spider'));
const guardians=[
 ['v_spider',0,'Entre los árboles del Bosque Umbrío, la Araña Reina extendió sus redes y cerró los caminos.'],
 ['v_scorpion',1,'En la Aldea de las Dunas, el Rey Escorpión se adueñó del desierto y asedió a sus habitantes.'],
 ['v_wolf',2,'En el Pueblo de la Ventisca, el Lobo Alfa reunió a su manada bajo la nieve.'],
 ['v_dragon',3,'En la Aldea del Volcán, el Dragón de Ceniza guardó el paso al castillo entre ríos de lava.']
].map(([pixel,biome,text])=>({setting:'terrain',biome,bg:TH[biome].sky,fl:'#181c21',art:[{pixel,x:.5,y:.70,s:180,a:'zoom'}],who:'Narrador',text}));
if(guardianIndex>=0)intro.splice(guardianIndex,1,...guardians);
intro.forEach(s=>{
 if(s.art.some(a=>a.pixel==='slime')){s.setting='terrain';s.biome=0}
 if(s.text.includes('Los pueblos ardieron')){s.setting='dungeon';s.biome=4;s.fire=0;s.text='Los pueblos ardieron. Quienes no lograron huir fueron llevados al castillo y encerrados tras los barrotes de sus mazmorras.'}
 if(s.who==='El Rey'){s.setting='refuge';s.biome=0}
 if(s.text.includes('Así comienza')){s.setting='terrain';s.biome=0}
});
CINE.castle.forEach(s=>{s.setting='castle-exterior';s.biome=4});
CINE.dungeon.forEach(s=>{s.setting='dungeon';s.biome=4});
CINE.wiz.forEach(s=>{s.setting='throne';s.biome=4});
CINE.fire.forEach((s,i)=>{s.setting=i===0?'castle-exterior':'throne';s.biome=4});
CINE.duel.forEach(s=>{s.setting='castle-exterior';s.biome=4});
CINE.end.forEach((s,i)=>{s.setting=i<2?'castle-exterior':'kingdom';s.biome=i<2?4:0});
const originalTravel=CINE.travel;
CINE.travel=function(c){const scenes=originalTravel(c);scenes.forEach(s=>{s.setting=c.th===4?(c.n.includes('Biblioteca')?'library':'throne'):'terrain';s.biome=c.th});return scenes};
})();
