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
