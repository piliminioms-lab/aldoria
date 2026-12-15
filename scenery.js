/* Illustrated scenery only: obstacle coordinates and gameplay stay unchanged. */
(function(){
 const SOURCES={"house-forest": "./assets/house-forest.png", "house-desert": "./assets/house-desert.png", "house-snow": "./assets/house-snow.png", "house-volcano": "./assets/house-volcano.png", "tree-forest": "./assets/tree-forest.png", "tree-desert": "./assets/tree-desert.png", "tree-snow": "./assets/tree-snow.png", "tree-volcano": "./assets/tree-volcano.png"};
 const images={};
 Object.entries(SOURCES).forEach(([key,src])=>{const im=new Image();im.src=src;images[key]=im});
 window.ALDORIA_SCENERY=images;
 function biome(th){return th.ob==='cactus'?'desert':th.ob==='ice'?'snow':th.ob==='lava'?'volcano':'forest'}
 function render(kind,r,th){
  const im=images[kind+'-'+biome(th)];
  if(!im||!im.complete||!im.naturalWidth)return;
  const scale=Math.min(r.w/im.naturalWidth,r.h/im.naturalHeight),w=im.naturalWidth*scale,h=im.naturalHeight*scale;
  g.save();g.imageSmoothingEnabled=true;g.drawImage(im,r.x+(r.w-w)/2,r.y+r.h-h,w,h);g.restore();
 }
 drawPixelHouse=function(r,th){render('house',r,th)};
 drawPixelTree=function(r,th){render('tree',r,th)};
})();
