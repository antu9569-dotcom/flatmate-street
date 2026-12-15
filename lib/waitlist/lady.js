// Fine-pixel ladies: drawn on a small offscreen grid, given a 1px ink outline, then placed.
const LW=26,LH=56;
function ladyCanvas(o){
  const cv=document.createElement('canvas');cv.width=LW;cv.height=LH;const g=cv.getContext('2d');
  g.translate(0,2);const f=(x,y,w,h,col)=>{if(col==='clear'){g.clearRect(x,y,w,h);return}g.fillStyle=col;g.fillRect(x,y,w,h)};
  const sk=o.skin,skS=o.skinS,hr=o.hair,hrH=o.hairH||'#3A2A2A',ink='#2A1630';
  // hair behind (long / braid / ponytail)
  if(o.style==='long'){f(7,5,12,20,hr);f(6,9,14,14,hr);f(8,24,10,2,hr)}
  if(o.style==='pony'){f(18,4,3,4,hr);f(19,7,3,10,hr);f(20,16,2,3,hr)}
  // legs / bottoms
  if(o.bottom==='churidar'){f(9,36,3,13,o.pant);f(14,36,3,13,o.pant);for(let y=37;y<48;y+=2){f(9,y,3,1,o.pantS);f(14,y,3,1,o.pantS)}}
  if(o.bottom==='trousers'){f(8,28,10,6,o.pant);f(8,34,4,15,o.pant);f(14,34,4,15,o.pant);f(12,34,2,15,'clear');f(10,34,1,15,o.pantS);f(16,34,1,15,o.pantS)}
  if(o.bottom==='jeans'){f(8,27,10,7,o.pant);f(8,34,4,15,o.pant);f(14,34,4,15,o.pant);f(9,29,1,19,o.pantS);f(15,29,1,19,o.pantS);f(8,27,10,1,o.pantS);f(10,41,2,1,'#8FB3E0');f(14,43,2,1,'#8FB3E0')}
  // shoes
  if(o.shoe==='jutti'){f(8,49,5,2,o.shoeC);f(13,49,5,2,o.shoeC);f(9,49,2,1,'#F4C430');f(14,49,2,1,'#F4C430')}
  if(o.shoe==='sneaker'){f(7,48,6,3,'#FFFFFF');f(13,48,6,3,'#FFFFFF');f(7,50,6,1,'#C8175D');f(13,50,6,1,'#C8175D')}
  if(o.shoe==='heel'){f(8,49,4,2,o.shoeC);f(14,49,4,2,o.shoeC);f(11,51,1,1,o.shoeC);f(17,51,1,1,o.shoeC)}
  // torso
  if(o.top==='kurta'){
    f(7,15,12,21,o.top1);f(6,30,14,6,o.top1);f(12,30,1,6,o.top2);f(6,35,14,1,o.trim);f(10,15,6,1,o.trim);f(12,16,2,6,o.trim);
    for(let y=18;y<34;y+=4)for(let x=8;x<18;x+=4)f(x,y,1,1,o.top2); // buti print
    // dupatta over both shoulders, hanging down
    f(6,15,3,20,o.dup);f(17,15,3,20,o.dup);f(6,34,3,2,o.trim);f(17,34,3,2,o.trim);f(7,17,1,16,o.dupS);f(18,17,1,16,o.dupS);
  }
  if(o.top==='sari'){
    f(7,15,12,6,o.blouse);f(8,21,10,3,sk);f(12,22,2,1,skS); // blouse + midriff
    f(7,24,12,10,o.top1);f(6,34,14,8,o.top1);f(5,42,16,8,o.top1);
    for(let x=9;x<17;x+=2)f(x,36,1,13,o.top2); // pleats
    f(5,48,16,2,o.trim); // border at hem
    // pallu: diagonal from left shoulder to right hip, with border
    for(let i=0;i<14;i++){f(7+Math.floor(i*.5),15+i,5,1,o.top1);f(11+Math.floor(i*.5),15+i,1,1,o.trim)}
    f(6,15,3,22,o.top1);f(6,15,1,22,o.trim);f(6,36,3,2,o.trim);
  }
  if(o.top==='office'){
    f(8,15,10,13,'#FFFFFF');f(12,15,2,4,'#E6E6EE');f(12,19,1,8,'#D0D0DA');
    f(7,15,4,14,o.top1);f(15,15,4,14,o.top1);f(10,15,1,6,o.top2);f(15,15,1,6,o.top2);f(7,28,12,1,o.top2);
    f(12,15,1,9,'#C8175D');f(11,24,3,3,'#FFFFFF');f(11,24,3,1,'#2E86DE'); // lanyard + id card
  }
  if(o.top==='tee'){
    f(7,15,12,12,o.top1);f(10,15,6,1,o.top2);f(11,19,4,4,o.trim);f(12,18,2,6,o.trim);f(10,20,6,2,o.trim); // star print
  }
  // arms: left arm down, right arm holds glass at chest
  const sl=o.top==='office'?o.top1:o.top==='sari'?o.blouse:o.top1;
  f(4,16,3,(o.top==='tee'?5:o.top==='sari'?4:9),sl);f(4,(o.top==='tee'?21:o.top==='sari'?20:25),3,(o.top==='tee'?8:o.top==='sari'?9:4),sk);f(4,29,3,2,skS);
  if(o.bangle)f(4,27,3,1,'#F4C430');
  if(o.glass!==false){
    f(19,16,3,(o.top==='tee'?5:o.top==='sari'?4:7),sl);f(19,(o.top==='tee'?21:o.top==='sari'?20:23),3,(o.top==='tee'?3:o.top==='sari'?4:1),sk);
    f(15,23,7,2,sk);f(14,22,3,3,sk); // forearm + hand
    f(14,17,4,6,'#C8813A');f(14,17,4,1,'#F6E7C8');f(15,18,1,4,'#E8A860');f(14,22,4,1,'#B06A2A'); // cutting-chai glass
  } else {f(19,16,3,9,sl);f(19,25,3,4,sk);f(19,29,3,2,skS);if(o.bangle)f(19,27,3,1,'#F4C430')}
  // neck + head
  f(11,13,4,2,skS);f(8,3,10,10,sk);f(7,5,1,6,sk);f(18,5,1,6,sk);
  f(9,12,8,1,sk);f(9,11,1,2,skS);f(16,11,1,2,skS);
  // face
  f(10,7,2,1,ink);f(14,7,2,1,ink);f(10,6,2,1,hrH);f(14,6,2,1,hrH);f(12,10,2,1,'#B33A4A');f(9,9,1,1,o.blush||'#E8908A');f(16,9,1,1,o.blush||'#E8908A');
  if(o.bindi)f(12,5,2,1,'#C8175D');
  
  if(o.specs){[9,14].forEach(x=>{f(x-1,6,4,1,ink);f(x-1,9,4,1,ink);f(x-1,6,1,4,ink);f(x+2,6,1,4,ink);f(x,7,2,2,'#DDF3FA');f(x+.0,8,1,1,ink)});f(12,7,2,1,ink)}
  // hair on top
  f(8,1,10,3,hr);f(7,2,12,3,hr);f(7,4,2,4,hr);f(17,4,2,4,hr);f(9,1,4,1,hrH);
  if(o.style==='bun'){f(10,-1,6,3,hr);f(9,0,8,2,hr);f(11,-1,3,1,hrH);f(16,1,1,1,'#F4C430')}
  if(o.style==='braid'){for(let y=13;y<30;y+=3){f(17,y,3,2,hr);f(18,y+2,2,1,hrH)}f(17,30,3,2,'#C8175D')}
  if(o.style==='bob'){f(6,4,2,8,hr);f(18,4,2,8,hr)}
  if(o.earring){f(7,10,1,2,'#F4C430');f(18,10,1,2,'#F4C430');f(7,12,1,1,'#C8175D');f(18,12,1,1,'#C8175D')}
  if(o.flower){f(17,3,2,2,'#FFFFFF');f(19,4,1,1,'#FFFFFF')}
  if(o.bag==='tote'){f(2,16,1,10,'#7A4A2A');f(0,25,5,8,o.bagC);f(1,27,3,1,'#FFF6E4')}
  if(o.bag==='sling'){for(let i=0;i<11;i++)f(17-i,16+i,1,1,'#2A1630');f(4,26,4,4,o.bagC)}
  // ink outline pass
  const d=g.getImageData(0,0,LW,LH),a=d.data,A=(x,y)=>x>=0&&y>=0&&x<LW&&y<LH&&a[(y*LW+x)*4+3]>40;
  const edge=[];for(let y=0;y<LH;y++)for(let x=0;x<LW;x++)if(!A(x,y)&&(A(x-1,y)||A(x+1,y)||A(x,y-1)||A(x,y+1)))edge.push([x,y]);
  g.setTransform(1,0,0,1,0,0);g.fillStyle=ink;edge.forEach(([x,y])=>g.fillRect(x,y,1,1));
  return cv;
}
// place: feet at ground, size in world units per grid pixel
function lady(x,o,flip,u,base){u=u||.5;base=base===undefined?GR:base;const cv=ladyCanvas(o);c.save();c.imageSmoothingEnabled=false;
  if(flip){c.translate(x+LW*u,0);c.scale(-1,1);c.drawImage(cv,0,base-54*u,LW*u,LH*u)}else c.drawImage(cv,x,base-54*u,LW*u,LH*u);c.restore()}
