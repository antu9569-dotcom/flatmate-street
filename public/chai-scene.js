/* Gharwali waitlist chai-stall scene. Built from previews/chai-cart (kit.js, building.js, lady.js, stall_pic.html) by scene/build.py. */
(function(){
let c;
const S=7.6,VW=190,WH=114,INK='#2A1630',GR=104,CX=95,K=.56,PK=1.4;
const VENDOR={skin:'#8D5524',skinS:'#70401A',hair:'#120C0A',style:'bun',top:'kurta',top1:'#E8562A',top2:'#FFB08A',trim:'#FFD23F',dup:'#FFD23F',dupS:'#E0B020',bottom:'churidar',pant:'#2A1630',pantS:'#1A0E20',shoe:'jutti',shoeC:'#2A1630',bindi:1,earring:1,bangle:1};
const FONT={A:['010','101','111','101','101'],B:['110','101','110','101','110'],C:['111','100','100','100','111'],D:['110','101','101','101','110'],E:['111','100','110','100','111'],F:['111','100','110','100','100'],G:['111','100','101','101','111'],H:['101','101','111','101','101'],I:['111','010','010','010','111'],J:['001','001','001','101','111'],K:['101','101','110','101','101'],L:['100','100','100','100','111'],M:['101','111','111','101','101'],N:['101','111','111','111','101'],O:['111','101','101','101','111'],P:['110','101','110','100','100'],Q:['111','101','101','111','001'],R:['110','101','110','101','101'],S:['111','100','111','001','111'],T:['111','010','010','010','010'],U:['101','101','101','101','111'],V:['101','101','101','101','010'],W:['101','101','111','111','101'],X:['101','101','010','101','101'],Y:['101','101','010','010','010'],Z:['111','001','010','100','111'],'-':['000','000','111','000','000'],'1':['010','110','010','010','111'],'8':['111','101','111','101','111']};
const BODY={woman:["..hhhh..",".hhhhhh.",".hssssh.",".hssssh.","..ssss..",".ddkkdd.","skkddkks","skkkkkks","skkkkkks",".kkkkkk.",".kkkkkk.",".kkkkkk."],
 worker:["..hhhh..",".hhhhhh.",".hssssh.","..ssss..","..ssss..",".kkwwkk.","skkwkkbb","skkwkkbb","skkkkkbb",".kkkkkk.",".llllll.",".ll..ll."],
 sari:["..hhhh..",".hhhhhh.",".hssssh.","hhssss..","h.ssss..",".kkbbkk.","skkkbkks","skkkkbks","s.kkkkbs",".kkkkkb.",".kkkkkb.",".kkkkkk."],
 man:["..hhhh..",".hhhhhh.",".hssss..",".ssssss.","..ssss..",".kkkkkk.","skkkkkks","skkkkkks","skkkkkks",".kkkkkk.",".llllll.",".ll..ll."]};
const LEGS={pants:[[".ll..ll.",".ll..ll.",".ll..ll.",".ff..ff."],[".ll...ll",".l....l.","ll....ll","f.....ff"],[".ll..ll.",".ll..ll.",".ll..ll.",".ff..ff."],["ll...ll.",".l....l.","ll....ll","ff.....f"]],
 skirt:[[".kkkkkk.",".kkkkkk.",".bbbbbb.","..ff.ff."],[".kkkkkk.",".kkkkkk.",".bbbbbb.",".ff...ff"],[".kkkkkk.",".kkkkkk.",".bbbbbb.","..ff.ff."],[".kkkkkk.",".kkkkkk.",".bbbbbb.","ff...ff."]]};
const SIT=["..hhhh..",".hhhhhh.",".hssssh.",".hssssh.","..ssss..",".ddkkdd.","skkddkks","skkkkkks",".kkkkkk.",".kkkkkkll","......ll","......ff"];
const AUTO=["...yyyyyyyyyyyyyyy......","..yyyyyyyyyyyyyyyyy.....","..p.............ccp.....","..p.hh...hh.....ccp.....","..p.ss..hss.....ccp.....","..p.kk..sss.....ccpp....","..ggggggggggggggggggg...",".gggggggggggggggggggggw.",".ggggggggggggggggggggggw",".gggggggggggggggggggggg."];
const WHEEL=["..ppp.............ppp...",".ppmpp...........ppmpp..","..ppp.............ppp..."];

FONT['6']=['111','100','111','101','111'];FONT['?']=['111','001','010','000','010'];FONT['!']=['010','010','010','000','010'];FONT['.']=['000','000','000','000','010'];
/* The Block Party building, drawn in street-engine world units (ground at y=88). */
const BW=46, GRD=88;
const KF=['111','001','010','000','010'];
FONT['?']=KF;FONT['!']=['010','010','010','000','010'];FONT["'"]=['010','010','000','000','000'];FONT['.']=['000','000','000','000','010'];
const kR=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x*4)/4,Math.round(y*4)/4,w,h)};
const kSpr=(c,x,y,rows,pal,flip)=>{x=Math.round(x*4)/4;y=Math.round(y*4)/4;rows.forEach((row,j)=>{const r=flip?[...row].reverse():[...row];let i=0;while(i<r.length){const ch=r[i];if(ch==='.'||!pal[ch]){i++;continue}let k=i;while(k<r.length&&r[k]===ch)k++;c.fillStyle=pal[ch];c.fillRect(x+i,y+j,k-i,1);i=k}})};
const kTxt=(c,x,y,s,col)=>{c.fillStyle=col;for(const ch of s){if(ch===' '){x+=2;continue}const g=FONT[ch];if(g)g.forEach((row,j)=>[...row].forEach((v,i)=>{if(v==='1')c.fillRect(Math.round(x)+i,Math.round(y)+j,1,1)}));x+=4}};
const kTw=s=>[...s].reduce((a,ch)=>a+(ch===' '?2:4),0)-1;

const U={
 long:["..hhhh..",".hhhhhh.",".hesseh.",".hssssh.",".hssssh.",".hkkkkh.","skkddkks","skkkkkks"],
 bun:["...hh...","..hhhh..",".hhhhhh.",".hesseh.","..ssss..",".ddkkdd.","skkddkks","skkkkkks"],
 short:["..hhhh..",".hhhhhh.",".hesseh.",".hssss..","..ssss..",".kkkkkk.","skkkkkks","skkkkkks"],
 braid:["..hhhh..",".hhhhhh.",".hesseh.","hhssss..","h.ssss..",".kkbbkk.","skkkbkks","skkkkbks"],
 arms:["s.hhhh.s","shhhhhhs","shessehs","s.ssss.s",".skkkks.","..kkkk..","..kkkk..","..kkkk.."],
 wave:["..hhhh.s",".hhhhhhs",".hessehs",".hssssss",".hssss..",".kkkkkk.","skkkkkk.","skkkkkk."]
};
const SKN=['#8D5524','#C68642','#A86B3C','#6F4524','#E0AC69'];
const DANCE2=["...hhhh...","s.hhhhhh.s","s.hssssh.s","s.hssssh.s",".s.ssss.s.",".sddkkdds.","..kkddkk..","..kkkkkk..","..kkkkkk..","..kkkkkk..","..kkkkkk..","..kkkkkk.."];
const DANCE1=["...hhhh...","s.hhhhhh..","s.hssssh..","s.hssssh..",".s.ssss...",".sddkkdd..","..kkddkks.","..kkkkkks.","..kkkkkks.","..kkkkkk..","..kkkkkk..","..kkkkkk.."];
const NOTE=["..11","..1.","..1.","111.","11.."];
const WP=(h,s,k,o)=>Object.assign({h,s,k,e:'#1A1210',d:'#fff',b:'#F4A300',l:'#2E3B55',f:'#1E1E1E',w:'#fff'},o);
// nine flats; index 4 is the empty one
const FLATS=[
 {u:'bun',pal:WP('#1A1210',SKN[1],'#C8175D',{d:'#F4A300'}),prop:'cook',bg:'#FFE3A3'},
 {u:'long',pal:WP('#2A1A10',SKN[2],'#3BB273',{d:'#FFD23F'}),prop:'plant',bg:'#D8F5D0'},
 {u:'short',pal:WP('#1A1210',SKN[0],'#2E86DE',{}),prop:'laptop',bg:'#D6ECFF'},
 {u:'braid',pal:WP('#1A1210',SKN[3],'#F4A300',{b:'#C8175D'}),prop:'guitar',bg:'#FFD6E4'},
 {empty:true},
 {u:'arms',pal:WP('#3A2214',SKN[4],'#9B5DE5',{}),prop:'yoga',bg:'#EBDDFF'},
 {u:'long',pal:WP('#1A1210',SKN[1],'#0B5D5E',{d:'#fff'}),prop:'book',bg:'#FFF1C9'},
 {u:'bun',pal:WP('#5A2E1A',SKN[2],'#E8562A',{d:'#2E86DE'}),prop:'chai',bg:'#FFE0C9'},
 {u:'short',pal:WP('#1A1210',SKN[3],'#FFD23F',{}),prop:'cat',bg:'#DDF7F4'}
];
const winXY=(x0,i)=>[x0+4+(i%3)*14,22+Math.floor(i/3)*12+2];

function drawWindow(c,x,y,f,open,T,night){
  kR(c,x-1,y-1,12,10,'#FFF6E4');kR(c,x,y,10,8,'#2A1630');
  if(f.empty)return;
  const ib=night?'#FFD98A':f.bg;
  if(open>0){
    kR(c,x,y,10,8,ib);
    kR(c,x,y+7,10,1,night?'#E8B860':'#00000014');
    kSpr(c,x+1,y,U[f.u],f.pal);
    const t=T;
    switch(f.prop){
      case 'cook':kR(c,x+6,y+6,4,1,'#2A2A2A');kR(c,x+5,y+5,1,1,'#2A2A2A');for(let j=0;j<3;j++){const u=(t*.9+j/3)%1;kR(c,x+7+Math.sin(u*6+j),y+5-u*5,.75,.75,`rgba(255,255,255,${.9*(1-u)})`)}break;
      case 'plant':kR(c,x+7,y+6,3,2,'#C2573A');kR(c,x+7,y+4,1,2,'#3BB273');kR(c,x+8,y+3,1,3,'#2E9E5B');kR(c,x+9,y+4,1,2,'#3BB273');kR(c,x+8+Math.sin(t*2)*.3,y+2,1,1,'#FF4F8B');break;
      case 'laptop':kR(c,x+2,y+5,6,2,'#C9CFD6');kR(c,x+3,y+5,4,1,Math.sin(t*3)>0?'#9FE0FF':'#7CF29A');kR(c,x+1,y+7,8,1,'#8A9098');break;
      case 'guitar':kR(c,x+2,y+5,4,3,'#A0522D');kR(c,x+3,y+6,1,1,'#3A1A0A');kR(c,x+6,y+4,1,1,'#6A3A1A');kR(c,x+7,y+3,1,1,'#6A3A1A');kR(c,x+8,y+2,1,1,'#2A1630');break;
      case 'yoga':break;
      case 'book':kR(c,x+2,y+5,5,3,'#C8175D');kR(c,x+4,y+5,1,3,'#fff');break;
      case 'chai':kR(c,x+7,y+5,2,3,'#C8813A');kR(c,x+7,y+5,2,1,'#F2E0C0');for(let j=0;j<2;j++){const u=(t*.7+j/2)%1;kR(c,x+7.5+Math.sin(u*5)*.6,y+4-u*4,.75,.75,`rgba(255,255,255,${.85*(1-u)})`)}break;
      case 'cat':break;
    }
    if(open<1){const h=8*(1-open);kR(c,x,y,10,h,'#E8D6A8');for(let k=1;k<h;k+=2)kR(c,x,y+k,10,.5,'#CDB98A')}
  } else {kR(c,x,y,10,8,'#E8D6A8');for(let k=1;k<8;k+=2)kR(c,x,y+k,10,.5,'#CDB98A')}
  kR(c,x-2,y+9,14,1,'#C8175D');
  if(f.prop==='cat'&&open>.5){const tail=Math.sin(T*2)>0?1:0;kR(c,x+6,y+7,4,2,'#2A2A2A');kR(c,x+6,y+6,1,1,'#2A2A2A');kR(c,x+8,y+6,1,1,'#2A2A2A');kR(c,x+10,y+7-tail,1,2,'#2A2A2A');kR(c,x+6.5,y+7.2,.5,.5,'#FFD23F')}
  if(f.prop==='guitar'&&open>.5&&!RMQ){const u=(T*.5)%1;kSpr(c,x+10+u*4,y-u*8,NOTE,{1:`rgba(200,23,93,${1-u})`})}
}
const RMQ=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* st: {tarp, flip, open[9], glow, roof, night, mine:{shut:0..1,name,in}} */
function drawBuilding(c,x0,st,T){
  const night=st.night;
  const fa=night?'#E8A93A':'#FFC93C', fs=night?'#C48A26':'#E3A92A';
  // terrace crowd behind the parapet
  if(st.roof>0)terrace(c,x0,st.roof,T);
  // tank
  kR(c,x0+34,8,10,11,'#1E1E22');for(let y=10;y<19;y+=3)kR(c,x0+34,y,10,.5,'#34343C');kR(c,x0+37,7,4,1,'#2C2C33');
  // body
  kR(c,x0,19,BW,GRD-19,fa);kR(c,x0+BW-2,19,2,GRD-19,fs);
  kR(c,x0-1,19,BW+2,3,'#C8175D');for(let x=x0+1;x<x0+BW;x+=3)kR(c,x,20,1,1,'#FFD6E4');
  [34,46,58].forEach(y=>{kR(c,x0-1,y,BW+2,1,'#C8175D')});
  for(let i=0;i<9;i++){const [x,y]=winXY(x0,i),f=FLATS[i];
    if(f.empty){drawMine(c,x,y,st,T);continue}
    drawWindow(c,x,y,f,st.open[i],T,night)}
  // sign band
  if(st.flip>0){const h=8*st.flip,y=62-h/2;kR(c,x0+1,y,BW-2,h,'#2A1630');kR(c,x0+2,y+1,BW-4,Math.max(0,h-2),'#C8175D');if(st.flip>.8)kTxt(c,x0+1+(BW-2-kTw('BLOCK PARTY'))/2,60,'BLOCK PARTY','#FFD23F')}
  // ground floor
  kR(c,x0,66,BW,1,fs);
  kR(c,x0+16,71,14,17,'#2A1630');
  if(st.tarp<1&&st.flip>0){kR(c,x0+17,72,12,16,night?'#FFD98A':'#FFE6A8');kR(c,x0+17,72,2,16,'#0B5D5E');kR(c,x0+27,72,2,16,'#0B5D5E');kR(c,x0+20,86,6,2,'#C8175D')}
  else{kR(c,x0+17,72,12,16,'#0B5D5E');for(let y=73;y<88;y+=2)kR(c,x0+17,y,12,.5,'#0A4A4B')}
  kR(c,x0+3,71,10,9,'#FFF6E4');kR(c,x0+4,72,8,7,'#2A1630');
  for(let k=0;k<4;k++){kR(c,x0+4+(k%2)*4,72+Math.floor(k/2)*4,3,2,['#F4A300','#C8175D','#2E86DE','#3BB273'][k])}
  kR(c,x0+33,72,9,8,'#2E86DE');kR(c,x0+34,73,7,6,'#BFE3EC');kR(c,x0+37,73,1,6,'#2E86DE');
  // tulsi pots by the door
  [x0+11,x0+31].forEach(x=>{kR(c,x,83,4,5,'#C2573A');kR(c,x,83,4,1,'#D8765A');kR(c,x+1,79,2,4,'#3E9A48');kR(c,x,80,4,2,'#4EB055')});
}
function drawMine(c,x,y,st,T){
  const m=st.mine||{};
  kR(c,x-1,y-1,12,10,'#FFF6E4');
  const pulse=.5+.5*Math.sin(T*3);
  kR(c,x,y,10,8,`rgb(255,${Math.round(214+30*pulse)},${Math.round(90+60*pulse)})`);
  if(st.glow>0){c.globalAlpha=st.glow*(.25+.2*pulse);kR(c,x-3,y-3,16,14,'#FFE07A');c.globalAlpha=1;kR(c,x,y,10,8,`rgb(255,${Math.round(214+30*pulse)},${Math.round(90+60*pulse)})`)}
  if(m.in){kSpr(c,x+1,y,U.wave.map((r,j)=>j<2&&Math.floor(T*3)%2?r:r),m.pal||WP('#1A1210',SKN[1],'#C8175D',{}))}
  else if(!m.shut){kTxt(c,x+3.5,y+1.5,'?','#C8175D')}
  // shutters
  const s=m.shut===undefined?0:m.shut;
  if(s>0){const w=5*s;kR(c,x,y,w,8,'#0B5D5E');kR(c,x+10-w,y,w,8,'#0B5D5E');for(let k=1;k<8;k+=2){kR(c,x,y+k,w,.5,'#0A4A4B');kR(c,x+10-w,y+k,w,.5,'#0A4A4B')}if(s>.95){kR(c,x+4.5,y+3,1,2,'#FFD23F')}}
  if(s<1&&s>0){kR(c,x-1-(1-s)*2,y,1,8,'#0B5D5E');kR(c,x+10+(1-s)*2,y,1,8,'#0B5D5E')}
  kR(c,x-2,y+9,14,1,'#C8175D');
  if(m.name){const n=m.name,w=kTw(n)+4,bx=x+5-w/2;kR(c,bx,y+10.5,w,7,'#2A1630');kR(c,bx+.5,y+11,w-1,6,'#FFD23F');kTxt(c,bx+2,y+11.5,n,'#2A1630')}
}
function terrace(c,x0,r,T){
  // bunting from a bamboo pole to the tank
  kR(c,x0+2,2,1,17,'#B08850');
  for(let i=0;i<8;i++){const t=i/8,x=x0+3+t*31,y=3+t*5+Math.sin(t*3.14)*2;kR(c,x,y,1,.5,'#2A1630');const col=['#C8175D','#FFD23F','#2E86DE','#3BB273'][i%4];kR(c,x,y+.5,2,1,col);kR(c,x+.5,y+1.5,1,1,col)}
  const ppl=[
    {x:5,t:'worker',pal:WP('#1A1210',SKN[0],'#2E86DE',{w:'#fff',b:'#5B4636'}),pose:'chai'},
    {x:14,t:'woman',pal:WP('#1A1210',SKN[2],'#FF4F8B',{d:'#FFD23F',l:'#2A1630'}),pose:'dance'},
    {x:23,t:'sari',pal:WP('#1A1210',SKN[3],'#0B5D5E',{b:'#F4A300'}),pose:'clap'}
  ];
  ppl.forEach((p,k)=>{const a=Math.min(1,Math.max(0,r*3-k)),rise=(1-a)*8;if(a<=0)return;const bob=RMQ?0:Math.round(Math.abs(Math.sin(T*5+k))*.8);const y=3+rise-(p.pose==='dance'?bob:0);
    if(p.pose==='dance'){const fr=Math.floor(T*3)%3;kSpr(c,x0+p.x-1,y,fr===0?DANCE1:fr===1?DANCE2:DANCE1,p.pal,fr===2)}
    else kSpr(c,x0+p.x,y,BODY[p.t],p.pal,p.pose==='clap'&&Math.floor(T*2)%2);
    kSpr(c,x0+p.x,y+12,LEGS[p.t==='sari'?'skirt':'pants'][0],p.pal);
    if(p.pose==='chai'){kR(c,x0+p.x+8,y+6,2,2,'#C8813A');kR(c,x0+p.x+8,y+6,2,.5,'#F2E0C0')}
  });
  if(r>.6){kR(c,x0+29,13,4,6,'#1E1E24');kR(c,x0+30,15,2,2,'#55555F');kR(c,x0+31.5,13.5,.5,.5,'#5BE3A0');
    if(!RMQ)for(let j=0;j<2;j++){const u=(T*.45+j/2)%1;kSpr(c,x0+31+j*3+Math.sin(u*6)*2,11-u*12,NOTE,{1:`rgba(${j?'255,79,139':'46,134,222'},${1-u})`})}}
}
/* tarp, scaffolding, worker and the pressure cooker on the roof */
function drawTarp(c,x0,tarp,T){
  if(tarp<=0)return;
  const dy=(1-tarp)*74;
  c.save();c.beginPath();c.rect(x0-4,-20,BW+8,GRD+20);c.clip();
  const top=14+dy;
  kR(c,x0-2,top,BW+4,GRD-top,'#2F9E64');
  for(let y=Math.ceil(top);y<GRD;y+=2)for(let x=x0-2+((y/2)%2);x<x0+BW+2;x+=2)kR(c,x,y,.5,.5,'#5CC98A');
  for(let x=x0-2;x<x0+BW+2;x+=2){const w=Math.sin(T*2+x*.4)*.8;kR(c,x,top-1+w,2,1.5,'#2F9E64')}
  // TO-LET board on the tarp
  const by=40+dy;kR(c,x0+9,by,28,15,'#2A1630');kR(c,x0+10,by+1,26,13,'#fff');kR(c,x0+10,by+1,26,3,'#C8175D');kTxt(c,x0+11+(26-kTw('TO-LET'))/2,by+6,'TO-LET','#2A1630');
  // bamboo scaffolding
  [x0-3,x0+15,x0+31,x0+48].forEach(x=>kR(c,x,8+dy,1.5,GRD-8,'#B08850'));
  [28,50,72].forEach(y=>{kR(c,x0-3,y+dy,BW+7,1.2,'#B08850');for(let x=x0;x<x0+BW;x+=9)kR(c,x,y+dy-.5,1,2,'#8A6A3A')});
  // worker in a hard hat walking the plank
  const wx=x0+4+(Math.sin(T*.5)*.5+.5)*30, dir=Math.cos(T*.5)>0, leg=RMQ?0:Math.floor(wx*1.2)%4;
  const pal=WP('#FFD23F','#8D5524','#E8562A',{l:'#2E3B55',w:'#FFD23F',b:'#FFD23F'});
  kSpr(c,wx,34+dy,BODY.worker,pal,!dir);kSpr(c,wx,46+dy,LEGS.pants[leg],pal,!dir);
  // pressure cooker on the roof: whistles every few seconds
  const cx=x0+18,cy=4+dy,cyc=RMQ?0:(T%3.2)/3.2,blow=cyc>.75;
  kR(c,cx,cy+3,9,6,'#C9CFD6');kR(c,cx,cy+3,9,1,'#E8ECF0');kR(c,cx-1,cy+2,11,1.5,'#2A2A2A');kR(c,cx+9,cy+2.5,4,1,'#2A2A2A');kR(c,cx+4,cy+(blow?-1:0),1.5,2,'#2A2A2A');
  if(blow){const k=(cyc-.75)/.25;for(let j=0;j<6;j++)kR(c,cx+4+Math.sin(j*2+k*3)*2*k,cy-1-k*8-j*.8,1.5,1.5,`rgba(255,255,255,${.9*(1-k)})`);
    const s='SEETI!',w=kTw(s)+4;kR(c,cx+12,cy-9,w,7,'#2A1630');kR(c,cx+12.5,cy-8.5,w-1,6,'#fff');kTxt(c,cx+14,cy-8,s,'#C8175D')}
  c.restore();
}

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
    f(8,15,10,13,'#F7C6D9');
    f(7,15,4,14,o.top1);f(15,15,4,14,o.top1);f(10,15,1,6,o.top2);f(15,15,1,6,o.top2);f(7,28,12,1,o.top2);
    f(10,15,6,1,'#F4C430');f(12,16,2,1,'#F4C430'); // gold chain
  }
  if(o.top==='tee'){
    f(7,15,12,12,o.top1);f(10,15,6,1,o.top2);f(11,19,4,4,o.trim);f(12,18,2,6,o.trim);f(10,20,6,2,o.trim); // star print
  }
  // arms: left arm down, right arm holds glass at chest
  const sl=o.top==='office'?o.top1:o.top==='sari'?o.blouse:o.top1;
  f(4,16,3,(o.top==='tee'?5:o.top==='sari'?4:9),sl);f(4,(o.top==='tee'?21:o.top==='sari'?20:25),3,(o.top==='tee'?8:o.top==='sari'?9:4),sk);f(4,29,3,2,skS);
  if(o.bangle)f(4,27,3,1,'#F4C430');
  if(o.glass!==false&&!o.sip){
    f(19,16,3,(o.top==='tee'?5:o.top==='sari'?4:7),sl);f(19,(o.top==='tee'?21:o.top==='sari'?20:23),3,(o.top==='tee'?3:o.top==='sari'?4:1),sk);
    f(15,23,7,2,sk);f(13,22,4,3,sk); // forearm + hand
    f(12,15,7,9,'#2A1630');f(13,16,5,7,'#E4F4F8');f(13,18,5,5,'#C8813A');f(13,18,5,1,'#F6E7C8');f(13,16,1,6,'#FFFFFF');f(16,19,1,3,'#E8A860'); // cutting-chai glass
  } else if(!o.sip){f(19,16,3,9,sl);f(19,25,3,4,sk);f(19,29,3,2,skS);if(o.bangle)f(19,27,3,1,'#F4C430')}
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
  if(o.sip){f(19,16,3,4,sl);f(17,13,3,8,sk);f(14,12,5,3,sk);f(12,6,6,8,'#2A1630');f(13,7,4,6,'#E4F4F8');f(13,8,4,5,'#C8813A');f(13,8,4,1,'#F6E7C8');f(13,7,1,5,'#FFFFFF');f(14,13,4,2,sk)} // sipping chai
  if(o.bag==='tote'){f(2,16,1,10,'#7A4A2A');f(0,25,5,8,o.bagC);f(1,27,3,1,'#FFF6E4')}
  if(o.bag==='sling'){for(let i=0;i<11;i++)f(17-i,16+i,1,1,'#2A1630');f(4,26,4,4,o.bagC)}
  // ink outline pass
  const d=g.getImageData(0,0,LW,LH),a=d.data,A=(x,y)=>x>=0&&y>=0&&x<LW&&y<LH&&a[(y*LW+x)*4+3]>40;
  const edge=[];for(let y=0;y<LH;y++)for(let x=0;x<LW;x++)if(!A(x,y)&&(A(x-1,y)||A(x+1,y)||A(x,y-1)||A(x,y+1)))edge.push([x,y]);
  g.setTransform(1,0,0,1,0,0);g.fillStyle=ink;edge.forEach(([x,y])=>g.fillRect(x,y,1,1));
  return cv;
}
// place: feet at ground, size in world units per grid pixel
function lady(x,o,flip,u,base){u=u||.62;base=base===undefined?GR:base;const cv=ladyCanvas(o);c.save();c.imageSmoothingEnabled=false;
  if(flip){c.translate(x+LW*u,0);c.scale(-1,1);c.drawImage(cv,0,base-54*u,LW*u,LH*u)}else c.drawImage(cv,x,base-54*u,LW*u,LH*u);c.restore()}

function drawStatic(){




const R=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
const O=(x,y,w,h,col)=>{R(x-.5,y-.5,w+1,h+1,INK);R(x,y,w,h,col)}; // outlined box
const circ=(cx,cy,r,col)=>{for(let y=-r;y<=r;y+=.5){const w=Math.sqrt(Math.max(0,r*r-y*y));R(cx-w,cy+y,w*2,.5,col)}};
const disc=(cx,cy,r,col)=>{circ(cx,cy,r+.6,INK);circ(cx,cy,r,col)};

// ---------- ground: a short stretch of footpath, then white ----------
R(0,GR,VW,1,INK);R(0,GR+1,VW,5,'#E6DCCB');for(let x=0;x<VW;x+=10)R(x,GR+1,.5,5,'#CFC3AE');
for(let x=0;x<VW;x+=6)R(x,GR+6,3,2,'#F4C430'),R(x+3,GR+6,3,2,INK);
// fade footpath out at both ends into white space
const g=c.createLinearGradient(0,0,VW,0);g.addColorStop(0,'#FFFDF7');g.addColorStop(.14,'rgba(255,253,247,0)');g.addColorStop(.86,'rgba(255,253,247,0)');g.addColorStop(1,'#FFFDF7');c.fillStyle=g;c.fillRect(0,GR-1,VW,12);

// ---------- trees ----------
function tree(x,flowers){
  O(x-1.5,GR-30,3,30,'#7A4A2A');R(x-1,GR-30,1,30,'#9A6238');R(x-4,GR-14,3,1.5,'#7A4A2A');R(x+1.5,GR-20,3,1.5,'#7A4A2A');
  const blobs=[[0,-38,11],[-9,-33,8],[9,-33,8],[-5,-44,7],[6,-44,7],[0,-28,8]];
  blobs.forEach(([dx,dy,r])=>circ(x+dx,GR+dy,r+.7,INK));
  blobs.forEach(([dx,dy,r])=>circ(x+dx,GR+dy,r,'#2E8B57'));
  blobs.forEach(([dx,dy,r])=>circ(x+dx-1.5,GR+dy-1.5,r*.6,'#3BB273'));
  for(let i=0;i<18;i++){const a=i*2.4,rr=4+(i*7)%9;R(x+Math.cos(a)*rr,GR-37+Math.sin(a)*rr*.8,1.2,1.2,flowers&&i%2?'#E8402D':'#5ED18A')}
  // tree guard (the brick ring Indian footpath trees get)
  O(x-5,GR-5,10,5,'#C2573A');for(let k=0;k<10;k+=2.5)R(x-5+k,GR-3,1.5,.5,'#E8E0D0');
}
// ---------- heritage street lamps ----------
function lamp(x,flip){
  const d=flip?-1:1;
  O(x-1,GR-46,2,46,'#1F4D3A');O(x-2.5,GR-4,5,4,'#1F4D3A');O(x-2,GR-26,4,1.5,'#2E6B52');
  for(let i=0;i<9;i++)R(x+d*i,GR-46-Math.sin(i/8*Math.PI)*3,1,1.5,INK);
  const hx=x+d*9;R(hx-.5,GR-46,1,2,INK);
  O(hx-3,GR-44,6,1.5,'#1F4D3A');O(hx-2.5,GR-42.5,5,6,'#FFE7A8');R(hx-.5,GR-42.5,1,6,'#FFF6D8');O(hx-1.5,GR-36.5,3,1,'#1F4D3A');
  c.fillStyle='rgba(255,226,140,.18)';c.beginPath();c.moveTo(hx-2.5,GR-36);c.lineTo(hx+2.5,GR-36);c.lineTo(hx+12,GR);c.lineTo(hx-12,GR);c.fill();
}
// ---------- the chai stall, every object outlined ----------
function stall(x0,hook){
  const W=84, top=GR-74;
  // poles + canopy
  O(x0+2,top+8,2,58,'#8A5A2A');O(x0+W-4,top+8,2,58,'#8A5A2A');
  R(x0-2.5,top+5.5,W+5,7,INK);for(let i=0;i<W+4;i+=4)R(x0-2+i,top+6,4,6,(i/4)%2?'#FFF6E4':'#C8175D');
  for(let i=0;i<W+4;i+=4){circ(x0+i,top+12.5,2.2,INK);circ(x0+i,top+12.3,1.7,(i/4)%2?'#FFF6E4':'#C8175D')}
  // CHAI board
  O(x0+W/2-16,top-6,32,11,'#C8175D');R(x0+W/2-15,top-5,30,1,'#E8407A');kTxt(c,x0+W/2-kTw('CHAI')/2-.5,top-3.5,'CHAI','#FFF6C8');
  R(x0+4,top+17,W-8,39,'#FBEFD5');if(hook){c.save();c.setTransform(S,0,0,S,0,0);hook();c.restore()}
  // marigold garland under canopy
  for(let i=0;i<W-6;i+=2.2)circ(x0+4+i,top+16+Math.sin(i*.25)*1.2,1,i%4.4<2.2?'#F4A300':'#FF7A1A');
  // hanging snack packets and a bunch of bananas
  for(let k=0;k<6;k++){const px=x0+44+k*5;R(px+1.5,top+17,.5,3,INK);O(px,top+20,4,6,['#E8402D','#F4C430','#2E86DE','#3BB273','#E8402D','#9B5DE5'][k]);R(px+1,top+21,2,1,'#fff')}
  R(x0+77,top+17,.5,3,INK);for(let k=0;k<4;k++)O(x0+74.5+k*1.6,top+20+Math.abs(k-1.5)*.6,1.4,6,'#F7D547');R(x0+75,top+19.5,6,1,'#6B8E23');O(x0-9,top+22,11,20,'#1F3A2E');R(x0-8,top+23,9,.6,'#F4A300');[['#C8813A','#F6E7C8'],['#B5651D','#F4C430'],['#8FBF5A','#E6F2C8']].forEach(([a,b],i)=>{O(x0-6.5,top+26+i*5.5,2.5,3,a);R(x0-6.5,top+26+i*5.5,2.5,.7,b);for(let j=0;j<3;j++)R(x0-3+j*1.4,top+27+i*5.5,1,.6,'#FFF6E4')});R(x0-4,top+18,.5,4,INK);
  // back panel
  // counter
  O(x0-3,GR-34,W+6,2.5,'#C9CFD6');R(x0-3,GR-34,W+6,.6,'#FFFFFF');
  // --- objects on the counter ---
  const cy=GR-34;
  // stove with blue flame
  O(x0+3,cy-4,18,4,'#3A3A40');R(x0+4,cy-3,16,.6,'#55555F');for(let k=0;k<4;k++){O(x0+5+k*4,cy-5.5,2,1.2,'#5BB8FF');R(x0+5.5+k*4,cy-6.2,1,.8,'#BFE6FF')}
  // big kettle: round body, lid knob, handle arc, long spout
  circ(x0+12,cy-12,7.6,INK);circ(x0+12,cy-12,7,'#E0A93A');R(x0+5,cy-12,14,6.5,'#E0A93A');R(x0+5,cy-9,14,1,'#B9822A');R(x0+4.5,cy-6,15,1,INK);
  circ(x0+9,cy-15,2.5,'#F7D27A');O(x0+9,cy-20.5,6,1.5,'#B9822A');O(x0+11,cy-22,2,1.5,INK);
  for(let i=0;i<10;i++){const a=Math.PI*(1+i/9);R(x0+12+Math.cos(a)*8,cy-15+Math.sin(a)*6,1,1,INK)}
  for(let i=0;i<7;i++)O(x0+19+i*1.1,cy-9-i*1.1,1.4,1.4,'#E0A93A');
  // steam from the spout
  [[27,-19],[28,-22],[27,-25],[29,-28]].forEach(([dx,dy],i)=>circ(x0+dx,cy+dy,1.2-i*.15,'rgba(150,150,170,.35)'));
  // steel patila of chai with ladle
  O(x0+24,cy-7,11,7,'#AEB5BE');R(x0+24,cy-7,11,1.2,'#B9722E');R(x0+25,cy-6,2,.6,'#E0A060');O(x0+33,cy-13,1,7,'#8A9098');O(x0+32,cy-14,3,1.5,'#8A9098');
  // three glass jars with coloured lids: rusk, biscuits, toffee
  const jar=(x,lid,fill)=>{O(x,cy-13,9,13,'#DFF1F6');O(x-.5,cy-15,10,2,lid);R(x+1,cy-12,1,11,'#FFFFFF');fill(x)};
  jar(x0+38,'#0B5D5E',x=>{for(let j=0;j<4;j++)O(x+2.5,cy-11+j*2.8,5,1.8,'#D9A55B')});
  jar(x0+50,'#C8175D',x=>{for(let j=0;j<5;j++)O(x+2,cy-11.5+j*2.2,5.5,1.4,'#F4C430')});
  jar(x0+62,'#2E86DE',x=>{const cs=['#E8402D','#3BB273','#F4A300','#9B5DE5'];for(let j=0;j<8;j++)disc(x+3+(j%2)*3,cy-10.5+Math.floor(j/2)*2.6,.8,cs[j%4])});
  // tray of cutting-chai glasses, two rows
  O(x0+72,cy-1.5,11,1.5,'#AEB5BE');for(let k=0;k<4;k++){const gx=x0+72.5+k*2.6;O(gx,cy-5.5,2,4,'#C8813A');R(gx,cy-5.5,2,.8,'#F2E0C0');R(gx+.4,cy-4.6,.4,3,'#E0A060')}
  // cart body with truck-art panel
  O(x0,GR-31.5,W,19,'#0B5D5E');R(x0,GR-31.5,W,2,'#F4A300');R(x0,GR-14.5,W,2,'#F4A300');
  for(let k=0;k<12;k++){const px=x0+5+k*6.5;O(px,GR-26,3,3,k%2?'#C8175D':'#F4A300');R(px+1,GR-25,1,1,'#FFF6E4')}
  for(let k=0;k<W;k+=3)R(x0+k,GR-20,1.5,.8,k%6?'#FFF6E4':'#C8175D');
  O(x0+32,GR-12,8,12,'#D63A2E');O(x0+34,GR-14,4,2,'#AEB5BE');R(x0+33,GR-10,1,8,'#F06A5A');R(x0+32,GR-6,8,.6,'#8A1E16');
  O(x0+44,GR-7,7,7,'#2E86DE');R(x0+44,GR-7,7,1,'#5BB0F5');for(let k=0;k<7;k+=1)R(x0+44+k,GR-3+Math.sin(k)*.3,1,.4,'#1F5FA0');
  // wheels
  [x0+16,x0+W-16].forEach(wx=>{disc(wx,GR-7,7,'#8A5A2A');circ(wx,GR-7,5.5,'#C98A4A');for(let a=0;a<8;a++){const t=a*Math.PI/4;for(let r=1;r<5.5;r+=.5)R(wx+Math.cos(t)*r-.25,GR-7+Math.sin(t)*r-.25,.6,.6,'#6E4422')}disc(wx,GR-7,1.2,'#F4A300')});
  O(x0+W,GR-27,9,1.5,'#8A5A2A');O(x0+W+8,GR-29,1.5,5,'#8A5A2A');
}
// ---------- people ----------
const WPx=(h,s,k,o)=>Object.assign({h,s,k,f:'#1E1E1E',l:'#2E3B55',d:'#fff',w:'#fff',b:'#2A1630'},o);
function woman(x,t,pal,flip,cup,k){k=k||PK;c.save();c.translate(x,GR);c.scale(k,k);const y=-16;kSpr(c,0,y,BODY[t],pal,flip);kSpr(c,0,y+12,LEGS[t==='sari'?'skirt':'pants'][0],pal,flip);if(cup){const gx=flip?-2:8;O(gx,y+6.5,2,3,'#C8813A');R(gx,y+6.5,2,.7,'#F2E0C0');circ(gx+1,y+4.5,.6,'rgba(150,150,170,.4)');circ(gx+1.5,y+2.8,.5,'rgba(150,150,170,.3)')}c.restore()}
function bubble(cx,y,s,col){c.save();c.translate(cx,y);c.scale(.7,.7);c.translate(-cx,-y);const w=kTw(s)+6;O(cx-w/2,y,w,8,'#FFFFFF');kTxt(c,cx-w/2+3,y+1.5,s,col||INK);R(cx-1,y+8.5,2,1,INK);R(cx-.5,y+9.5,1,1,INK);c.restore()}

tree(CX-75,false);lamp(CX-56,false);
tree(CX+75,true);lamp(CX+56,true);
const SX=CX-4;
c.save();c.translate(SX,GR);c.scale(K,K);c.translate(-SX,-GR);
stall(SX-42,()=>lady(SX-12*K-6.5,{skin:'#8D5524',skinS:'#70401A',hair:'#120C0A',style:'bun',top:'kurta',top1:'#E8562A',top2:'#FFB08A',trim:'#FFD23F',dup:'#FFD23F',dupS:'#E0B020',bottom:'churidar',pant:'#2A1630',pantS:'#1A0E20',shoe:'jutti',shoeC:'#2A1630',bindi:1,earring:1,bangle:1,glass:false},false,.5,GR-6));
c.restore();





}
const G1={skin:'#C68642',skinS:'#A86B35',hair:'#1A1210',style:'braid',top:'kurta',top1:'#C8175D',top2:'#F7A1C4',trim:'#F4C430',dup:'#F4A300',dupS:'#D98A00',bottom:'churidar',pant:'#FFF6E4',pantS:'#E8D8B8',shoe:'jutti',shoeC:'#7A2A3A',bindi:1,earring:1,bangle:1},G2={skin:'#8D5524',skinS:'#70401A',hair:'#120C0A',style:'bun',flower:1,top:'sari',top1:'#0B8A7A',top2:'#087064',trim:'#F4C430',blouse:'#F4A300',shoe:'heel',shoeC:'#2A1630',bindi:1,earring:1,bangle:1},G4={skin:'#E0AC69',skinS:'#C08C4A',hair:'#3A2214',hairH:'#5A3A24',style:'pony',top:'tee',top1:'#9B5DE5',top2:'#7A3FC4',trim:'#FFE500',bottom:'jeans',pant:'#3D6BB3',pantS:'#2C4F8A',shoe:'sneaker',specs:1,bag:'sling',bagC:'#C8175D'};
const OFFICE={skin:'#A86B3C',skinS:'#8A522A',hair:'#1A1210',style:'long',top:'office',top1:'#E3A72F',top2:'#B9822A',bottom:'trousers',pant:'#1E2761',pantS:'#141A45',shoe:'heel',shoeC:'#2A1630',bag:'tote',bagC:'#0B5D5E',earring:1,bindi:1};
window.drawChaiScene=function(cv,ov){
  /* On a phone, crop to a near-square viewport around the stall + its two customers
     (trees, lamps and empty sky trimmed) so it fills the screen with no big white gaps. */
  const narrow=matchMedia('(max-width:700px)').matches;
  const VX=narrow?48.5:0, VY=narrow?53:0, PW=narrow?93:VW, PH=narrow?59:WH;
  cv.width=PW*S;cv.height=PH*S;c=cv.getContext('2d');c.setTransform(S,0,0,S,-VX*S,-VY*S);c.imageSmoothingEnabled=false;
  drawStatic();
  const DR=Math.min(2,window.devicePixelRatio||1);ov.width=PW*S*DR;ov.height=PH*S*DR;const o=ov.getContext('2d');o.setTransform(S*DR,0,0,S*DR,-VX*S*DR,-VY*S*DR);o.imageSmoothingEnabled=false;
  const oR=(x,y,w,h,col)=>{o.fillStyle=col;o.fillRect(x,y,w,h)};
  const oO=(x,y,w,h,col)=>{oR(x-.5,y-.5,w+1,h+1,INK);oR(x,y,w,h,col)};
  const BK=()=>matchMedia('(max-width:700px)').matches?.8:.8;
  function banner(cx,y,s,col,k){o.save();o.translate(cx,y);o.scale(k,k);o.translate(-cx,-y);o.font='700 5.4px "Anek Latin", "Arial Black", Arial, sans-serif';o.textBaseline='middle';o.textAlign='center';const w=Math.ceil(o.measureText(s).width)+6;oO(cx-w/2,y,w,8,'#FFFFFF');o.fillStyle=col;o.fillText(s,cx,y+4.4);oR(cx-1,y+8.5,2,1,INK);oR(cx-.5,y+9.5,1,1,INK);o.restore()}
  const U=.62;
  // the four customers: [x, look, flipped, sip offset in seconds]
  const GIRLS=[[CX-63,G1,false,0],[CX-48,G2,false,2.6],[CX+29,OFFICE,true,1.3],[CX+46,G4,true,3.9]].map(([x,op,fl,off])=>({x,fl,off,hold:ladyCanvas(op),sip:ladyCanvas({...op,sip:1})}));
  function girl(g,sipping){const img=sipping?g.sip:g.hold;o.save();if(g.fl){o.translate(g.x+LW*U,0);o.scale(-1,1);o.drawImage(img,0,GR-54*U,LW*U,LH*U)}else o.drawImage(img,g.x,GR-54*U,LW*U,LH*U);o.restore()}
  const gY=GR-32.5*U, gx=(x,flip)=>flip?x+(LW-15.5)*U:x+15.5*U;
  const SX=CX-4,x0=SX-42,cy=GR-34,T=(x,y)=>[SX+(x-SX)*K,GR+(y-GR)*K];
  const KETTLE=[[...T(x0+28,cy-26),1,.10],[...T(x0+30,cy-15),.7,.05]];
  const ASK=[80,50,'NEW IN TOWN?',INK], A1=[44,61,'NOT ANYMORE...','#C8175D'], A2=[148,61,'...FOUND MY PEOPLE.','#C8175D'];
  const NARROW=()=>matchMedia('(max-width:700px)').matches, A1N=[60,58,'NOT ANYMORE...','#C8175D'], A2N=[123,58,'...FOUND MY PEOPLE.','#C8175D'];
  if(NARROW()){GIRLS.splice(0,GIRLS.length,GIRLS[1],GIRLS[2]);GIRLS[0].x=CX-38;GIRLS[1].x=CX+20}
  const bns=()=>NARROW()?[]:[ASK,A1,A2];
  const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
  
  // the conversation follows the scroll: vendor asks, then "both...", then "...like us."
  const docEl=document.documentElement;
  function stage(sec){if(typeof window.chaiStep==='number')return window.chaiStep;
    const M=docEl.scrollHeight-innerHeight;if(M<30)return sec<.6?0:sec<1.6?1:sec<2.4?2:3;
    const y=scrollY,t1=Math.min(90,M*.4),t2=Math.min(180,M*.75);return y>=t2?3:y>=t1?2:y>=8?1:0}
  const shown=[-1,-1,-1];
  const popK=d=>RM?BK():BK()*(d<.08?.86:d<.16?1.1:1);
  let puffs=[],raf=0;const t0=performance.now(),SIP=5.2;
  function frame(now){
    const sec=(now-t0)/1000;
    o.clearRect(0,0,VW,WH);
    const src=KETTLE.slice();
    for(const g of GIRLS){const ph=((sec+g.off)%SIP),sipping=ph>3.9;girl(g,sipping);if(!sipping)src.push([gx(g.x,g.fl),gY-1.6,.4,.035])}
    for(const s of src)if(Math.random()<s[3]&&puffs.length<70)puffs.push({x:s[0]+(Math.random()-.5)*.6,y:s[1],r0:s[2],life:0,max:40+Math.random()*25,ph:Math.random()*6.28,sp:.14+Math.random()*.1});
    for(const p of puffs){p.life++;p.y-=p.sp}
    puffs=puffs.filter(p=>p.life<p.max);
    for(const p of puffs){const q=p.life/p.max,a=(q<.25?q/.25:1-(q-.25)/.75)*.32;o.fillStyle='rgba(150,150,165,'+a.toFixed(3)+')';o.beginPath();o.arc(p.x+Math.sin(p.ph+q*5)*(.6+q*1.2),p.y,p.r0+q*2,0,6.283);o.fill()}
    const st=stage(sec);
    bns().forEach((bn,i)=>{if(st>i){if(shown[i]<0)shown[i]=sec;banner(...bn,popK(sec-shown[i]))}else shown[i]=-1});
    raf=requestAnimationFrame(frame);
  }
  raf=requestAnimationFrame(frame);
  return()=>cancelAnimationFrame(raf);
};
})();
