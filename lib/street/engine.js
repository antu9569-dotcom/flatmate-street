// The pixel street: draws a side-scrolling Indian street per city on a canvas.
// mountStreet(root, opts) wires it to the markup inside `root` and returns a cleanup function.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function mountStreet(root, opts = {}) {
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches, G=gsap, ST=ScrollTrigger;
G.registerPlugin(ST);
ST.normalizeScroll(true);
ST.config({ignoreMobileResize:true});
const $=s=>root.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ================= pixel kit ================= */
const FONT={A:['010','101','111','101','101'],B:['110','101','110','101','110'],C:['111','100','100','100','111'],D:['110','101','101','101','110'],E:['111','100','110','100','111'],F:['111','100','110','100','100'],G:['111','100','101','101','111'],H:['101','101','111','101','101'],I:['111','010','010','010','111'],J:['001','001','001','101','111'],K:['101','101','110','101','101'],L:['100','100','100','100','111'],M:['101','111','111','101','101'],N:['101','111','111','111','101'],O:['111','101','101','101','111'],P:['110','101','110','100','100'],Q:['111','101','101','111','001'],R:['110','101','110','101','101'],S:['111','100','111','001','111'],T:['111','010','010','010','010'],U:['101','101','101','101','111'],V:['101','101','101','101','010'],W:['101','101','111','111','101'],X:['101','101','010','101','101'],Y:['101','101','010','010','010'],Z:['111','001','010','100','111'],'-':['000','000','111','000','000'],'1':['010','110','010','010','111'],'8':['111','101','111','101','111']};
const WW=720, WH=120, GROUND=88;
const Rb=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
const q=v=>Math.round(v*4)/4;
const R=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(q(x),q(y),w,h)};
const TXT=(c,x,y,s,col)=>{for(const ch of s){if(ch===' '){x+=2;continue}const g=FONT[ch];if(g)g.forEach((row,j)=>[...row].forEach((v,i)=>{if(v==='1')Rb(c,x+i,y+j,1,1,col)}));x+=4}};
const tw=s=>[...s].reduce((a,ch)=>a+(ch===' '?2:4),0)-1;
const spr=(c,x,y,rows,pal,flip)=>{x=q(x);y=q(y);rows.forEach((row,j)=>{const r=flip?[...row].reverse():[...row];let i=0;while(i<r.length){const ch=r[i];if(ch==='.'||!pal[ch]){i++;continue}let k=i;while(k<r.length&&r[k]===ch)k++;c.fillStyle=pal[ch];c.fillRect(x+i,y+j,k-i,1);i=k}})};
const sign=(b,cx,y,text,bgc,fg)=>{const L=tw(text);Rb(b,cx-L/2-2,y,L+4,7,bgc);TXT(b,Math.round(cx-L/2),y+1,text,fg)};
const ridge=(x,base,a,f1,f2)=>base+Math.round(a*Math.sin(x/f1)+a*.6*Math.sin(x/f2));

/* ================= cities ================= */
const SLOTS=[[0,36,24],[36,42,14],[78,30,28],[108,48,8],[156,38,20],[194,36,30],[230,40,16],[270,52,30],[322,34,12],[356,40,22],[396,44,10],[440,36,26],[476,40,18],[516,38,24],[554,46,12],[600,40,28],[640,42,18],[682,38,26]];
const base={pal:['#9ED6C3','#F2C14E','#F7F1E3','#7FB3D5','#C9A3D6','#E89B8E'],signCols:[['#2E3B55','#fff'],['#F4A300','#2A1630'],['#C8175D','#fff'],['#0B5D5E','#fff']],top:0,trees:[],palms:[],auto:['#2E9E5B','#FFD23F'],vehicles:[],people:'street'};
const CITIES={
 mumbai:{...base,name:'Mumbai',sky:['#F6B27A','#F8C08C','#FACFA0','#FCDDB6','#FDE9CF'],sun:[600,46,'#FF7A3D','#FFB36B'],
  pal:['#F3E3C3','#CFE3DA','#F2C6B4','#E9D2A6','#DCD3E8'],signs:['KIRANA','TO-LET','IRANI CAFE','CHEMIST',null,'BAKERY','MOBILES'],sea:260,tarp:true,palms:[300,370,450,530,610,690],
  stall:{x:264,text:'VADA PAV'},auto:['#1E1E1E','#FFD23F'],vehicles:['taxi','best','taxi','dabba'],promenade:true,chawl:true,
  areas:['Andheri','Bandra','Powai'],commute:'Western, Central or Harbour line? See who rides yours.',food:'Vada pav and cutting chai, on whoever loses the rent split.',end:'Sunsets at Marine Drive, now with a flatmate.'},
 delhi:{...base,name:'Delhi',sky:['#D9D0BE','#DED6C6','#E3DCCE','#E8E2D6','#EDE8DE'],sun:[90,24,'#F08A4B','#F6B07A'],haze:'rgba(214,204,186,.25)',top:22,
  pal:['#E8D9B5','#D9A97C','#C9C2B5','#F2C14E','#B8C4CC','#E2B8A0'],signs:['KIRANA','TO-LET','MOMOS','CHEMIST',null,'SWEETS','PARANTHE','METRO',null,'TO-LET','LASSI',null,null,'TAILOR',null,null,'JUICE'],metro:'#2E5AAC',
  landmarks:[['gate',176,44],['qutub',412,20]],trees:[470,650],kites:[120,330,520],stall:{x:556,text:'CHOLE BHATURE'},vehicles:['bus','rick','rick'],tangle:true,
  areas:['Saket','Lajpat Nagar','Hauz Khas'],commute:'Blue line, yellow line or a long cab? See who works near you.',food:'Chole bhature on Sundays, split two ways.',end:'Delhi winters are better with a flatmate who makes chai.'},
 gurugram:{...base,name:'Gurugram',sky:['#101634','#161D44','#1F2556','#2E2C66','#4A3572'],sun:[640,18,'#F2EBD3','#FFFFFF'],night:true,glass:true,top:4,
  pal:['#24344F','#2B3D5C','#203049','#304566'],signCols:[['#120F24','#FF4FD8'],['#120F24','#3DF2FF'],['#120F24','#FFE14F'],['#120F24','#7CFF6B']],signs:['COWORK','TO-LET','SALON','PHARMACY',null,'CAFE','GYM','METRO',null,'TO-LET','ROLLS',null,'BAKERY',null,null,'CYBER HUB'],metro:'#1C6FB8',
  towers:true,rapid:true,trainCol:'#1C6FB8',stall:{x:556,text:'MOMOS'},vehicles:['cab','cab','cab'],
  areas:['Sector 43','Golf Course Road','DLF Phase 3'],commute:'Rapid Metro to Cyber City? Find someone on the same route.',food:'Late-night momos after work, someone has to share the extra plate.',end:'Long work days, easier when someone is home with the lights on.'},
 noida:{...base,name:'Noida',sky:['#A8D8EE','#B6DEF0','#C4E4F2','#D2EAF4','#E0F0F6'],sun:[120,18,'#F6C060','#F8D890'],societies:true,top:12,viaduct:true,trainCol:'#1FA5A8',gap:[356,440],
  pal:['#E9D8C2','#D6E2D0','#E8C9B0','#CFD8E6'],signs:['KIRANA','TO-LET','STATIONERY','CHEMIST',null,'SWEETS','MALL','METRO',null,'TO-LET','SALON',null,'GYM',null,null,'SECTOR 18'],metro:'#1FA5A8',
  trees:[150],kites:[200,480],stall:{x:556,text:'GOLGAPPA'},vehicles:['erick','erick','cab'],
  areas:['Sector 62','Sector 137','Sector 50'],commute:'Aqua line or Blue line? Live near the right station.',food:'Golgappe at the market, then a walk around the society park.',end:'Society gates, lifts that work, a flatmate who gets it.'},
 ghaziabad:{...base,name:'Ghaziabad',sky:['#F2C98A','#F4D29C','#F6DBAE','#F8E4C0','#FAEDD2'],sun:[520,22,'#F0985A','#F5B888'],haze:'rgba(230,190,130,.15)',societies:true,build:true,cranes:[236,410],top:12,viaduct:true,trainCol:'#D23B3B',gap:[440,554],haat:true,
  pal:['#E5CFA8','#D8B89A','#C9D3BF','#E8D2C4'],signs:['KIRANA','TO-LET','SAREES','CHEMIST',null,'SWEETS','MOBILES','METRO',null,'TO-LET','DAIRY',null,'TAILOR',null,null,'JUICE'],metro:'#D23B3B',
  trees:[150],stall:{x:556,text:'JALEBI'},vehicles:['erick','cow','bus'],
  areas:['Indirapuram','Vaishali','Raj Nagar Extension'],commute:'Red line, Blue line or the expressway? Share the commute.',food:'Hot jalebi at the weekly bazaar, competitive eating optional.',end:'Bigger flats, smaller rent, better with company.'},
 bengaluru:{...base,name:'Bengaluru',sky:['#9ED3EA','#AEDBEE','#BFE3F1','#CFEAF3','#DFF1F5'],sun:[680,16,'#FFD25E','#FFE48F'],clouds:true,top:14,
  signs:['KIRANA','TO-LET','TAILOR','DARSHINI',null,'MEDICAL','IYENGARS','METRO',null,'TO-LET','FLOWERS',null,null,'BAKERY',null,null,'JUICE'],metro:'#7B3FA0',
  vidhana:true,viaduct:true,greens:true,trees:[160,338,494,660],stall:{x:556,text:'DOSA'},
  areas:['Koramangala','HSR Layout','Indiranagar'],commute:'Namma Metro or Silk Board traffic? Live close to work.',food:'Masala dosa and filter coffee, on whoever loses the rent split.',end:'Swalpa adjust maadi. Just not on the AC temperature.'},
 jaipur:{...base,name:'Jaipur',sky:['#7EC3E6','#8FCBE9','#A2D4EC','#B6DDEF','#CBE6F2'],sun:[640,14,'#FFD25E','#FFE48F'],top:40,
  pal:['#A8432F','#B5523B','#9C3B2A','#C0644A'],haveli:true,signs:['LASSI','TO-LET','PRINTS','BANGLES',null,'JUTTIS','SWEETS',null,null,'TO-LET','GEMS',null,'SILVER',null,null,'MOJARI'],metro:'#C8175D',
  fort:true,gap:[262,344],trees:[470],kites:[90,240,430,620],stall:{x:556,text:'KACHORI'},auto:['#1E1E1E','#FFD23F'],vehicles:['camel'],
  areas:['Malviya Nagar','Vaishali Nagar','C-Scheme'],commute:'See who works near you, so the commute works for both of you.',food:'Pyaaz kachori and masala chai, on whoever loses the rent split.',end:'Sunset from the fort walls, better with company.'}
};
const TOP=['mumbai','ncr','bengaluru','jaipur'], NCR=['delhi','gurugram','noida','ghaziabad'];
Object.keys(CITIES).forEach(k=>CITIES[k].key=k);

/* ================= shop goods and food ================= */
let fx=[], wires=[];
const GOODS={FLOWERS:'flowers',CHEMIST:'meds',MEDICAL:'meds',PHARMACY:'meds',BAKERY:'bakery',IYENGARS:'bakery',SWEETS:'sweets',KIRANA:'kirana',MOBILES:'phones',TAILOR:'tailor',JUICE:'juice',LASSI:'lassi',DAIRY:'lassi',BANGLES:'bangles',PRINTS:'cloth',SAREES:'cloth',JUTTIS:'shoes',MOJARI:'shoes',GEMS:'gems',SILVER:'gems',MOMOS:'momos',CAFE:'cafe','IRANI CAFE':'cafe',COWORK:'cowork',SALON:'salon',GYM:'gym',STATIONERY:'books',MALL:'mall','SECTOR 18':'mall','CYBER HUB':'mall',DARSHINI:'dosa',PARANTHE:'paratha',ROLLS:'paratha'};
const FL=['#FF4F8B','#FFD23F','#FF7A1A','#FFFFFF','#E8172D','#B25BE0'];
const BRIGHT=['#E8172D','#F4A300','#2E86DE','#3BB273','#C8175D','#9B5DE5','#FFD23F','#1FA5A8'];
function shop(b,x,w,sg,bi){
  const kind=GOODS[sg], x0=x+2, w0=w-4, top=GROUND-16;
  if(!kind){
    Rb(b,x0,top,w0,16,C.glass?'#5E7F96':'#8A8F98'); if(!C.glass)for(let ly=top+1;ly<GROUND;ly+=2)Rb(b,x0,ly,w0,1,'#A7ACB4');
    if(sg==='TO-LET'){const m=Math.round(x0+w0/2);Rb(b,m-7,top+3,14,9,'#2A1630');Rb(b,m-6,top+4,12,7,'#fff');Rb(b,m-6,top+4,12,2,'#C8175D');Rb(b,m-4,top+7,8,1,'#2A1630');Rb(b,m-4,top+9,5,1,'#2A1630')}
    return}
  // open shop: dark frame, lit interior, tube light, shelf, counter, striped awning
  Rb(b,x0,top,w0,16,'#2A1A16'); Rb(b,x0+1,top+1,w0-2,15,'#6A4B3A'); Rb(b,x0+3,top+2,w0-6,1,'#FFF6C8');
  const aw=[['#C8175D','#FFFFFF'],['#0B5D5E','#F2E6C9'],['#F4A300','#FFFFFF'],['#2E86DE','#FFFFFF']][bi%4];
  Rb(b,x0-2,top-3,w0+4,1,'#2A1630');for(let k=0;k<w0+4;k++)Rb(b,x0-2+k,top-2,1,2,aw[(k>>1)%2]);for(let k=0;k<w0+4;k+=2)Rb(b,x0-2+k,top,1,1,aw[0]);
  Rb(b,x0+1,top+8,w0-2,1,'#3E2A20');
  Rb(b,x0,GROUND-5,w0,5,'#A87B4F');Rb(b,x0,GROUND-5,w0,1,'#E0B482');Rb(b,x0,GROUND-1,w0,1,'#6E4A2E');
  const SH=top+4, CT=GROUND-9, L=x0+2, Rr=x0+w0-2;
  const each=(y,step,f,from=L,to=Rr)=>{let i=0;for(let k=from;k+step-1<=to;k+=step)f(k,y,i++)};
  const add=o=>fx.push(o);
  switch(kind){
   case 'flowers':
    add({k:'garland',x:x0,w:w0,y:top+1});
    each(CT,6,(k,y,i)=>{Rb(b,k,y+2,5,3,'#5B6E7A');Rb(b,k,y+2,5,1,'#8AA0AE');for(let s=0;s<4;s++)Rb(b,k+1+s,y,1,2,'#3E8E41');add({k:'bloom',x:k,y:y-2,c:i})});
    each(SH-1,4,(k,y,i)=>{Rb(b,k+1,y+2,2,2,'#C77A4A');Rb(b,k,y,2,2,FL[(i+2)%6]);Rb(b,k+2,y+1,2,2,FL[(i+4)%6])});break;
   case 'meds':
    each(SH,3,(k,y,i)=>{Rb(b,k,y+1,2,3,['#F2F2F2','#9A4E26','#6FB6E0','#F2F2F2'][i%4]);Rb(b,k,y,2,1,['#E8172D','#3BB273','#2E86DE','#F4A300'][i%4])});
    each(CT+1,4,(k,y,i)=>{Rb(b,k,y,3,3,'#FFFFFF');Rb(b,k,y+1,3,1,['#3BB273','#2E86DE','#E8172D'][i%3])});
    add({k:'cross',x:x+w-8,y:GROUND-34});break;
   case 'bakery':
    each(SH,4,(k,y)=>{Rb(b,k,y+1,3,2,'#B9752F');Rb(b,k,y+1,3,1,'#E3A35C')});
    Rb(b,L,CT,7,4,'#F7E1EA');Rb(b,L,CT,7,1,'#FF7EB0');Rb(b,L+3,CT-1,1,1,'#E8172D');Rb(b,L,CT+2,7,1,'#B9752F');
    each(CT,4,(k,y,i)=>{Rb(b,k,y+1,3,3,'#CFE3EA');Rb(b,k+1,y+2,1,1,'#C9853F')},L+9);break;
   case 'sweets':
    for(let r=0;r<3;r++)for(let j=0;j<4-r;j++)Rb(b,L+r+j*2,CT+3-r,2,1,'#F4A300'),Rb(b,L+r+j*2,CT+3-r,1,1,'#FFC94D');
    each(CT+1,5,(k,y,i)=>{Rb(b,k,y+1,4,1,'#FF8A1A');Rb(b,k+1,y,1,1,'#FF8A1A');Rb(b,k+3,y+2,1,1,'#FF8A1A');Rb(b,k,y+2,2,1,'#E36A00')},L+10);
    each(SH+1,3,(k,y,i)=>Rb(b,k,y,2,2,['#F7F1E3','#7CC46A','#FF9EC4','#F2C14E'][i%4]));
    add({k:'sparkle',x:L,y:CT,w:9,h:4});break;
   case 'kirana':
    each(SH,3,(k,y,i)=>{Rb(b,k,y,2,3,BRIGHT[i%8]);Rb(b,k,y,2,1,'#fff')});
    each(CT,5,(k,y,i)=>{Rb(b,k,y+1,4,3,'#D9C49A');Rb(b,k,y,4,1,['#F2C14E','#F7F1E3','#D23B3B','#7A4A2A'][i%4])});
    add({k:'chips',x:x0+1,w:w0-2,y:top+1});break;
   case 'phones':
    each(SH,3,(k,y,i)=>{Rb(b,k,y,2,4,'#1E1E1E');add({k:'screen',x:k,y:y+1,i})});
    Rb(b,x0+1,CT+1,w0-2,3,'#9FD3E6');Rb(b,x0+1,CT+1,w0-2,1,'#DFF3FA');
    each(CT+2,5,(k,y,i)=>Rb(b,k,y,3,1,'#2A2A2A'));break;
   case 'tailor':
    Rb(b,L+1,CT-6,5,8,'#C8175D');Rb(b,L+2,CT-8,3,2,'#E3B48A');Rb(b,L+3,CT+2,1,3,'#5B4636');Rb(b,L+1,CT-3,5,1,'#F4A300');
    each(SH-1,3,(k,y,i)=>Rb(b,k,y,2,4,BRIGHT[(i+3)%8]),L+8);
    Rb(b,Rr-8,CT+1,7,2,'#2A2A2A');Rb(b,Rr-8,CT-1,2,2,'#2A2A2A');Rb(b,Rr-3,CT,1,1,'#FFD23F');break;
   case 'juice':
    for(let r=0;r<3;r++)for(let j=0;j<4-r;j++)Rb(b,L+r+j*2,CT+3-r,2,1,['#FF8A1A','#7CC46A','#E8172D'][r]);
    each(CT,4,(k,y,i)=>{Rb(b,k,y+1,2,3,['#FF8A1A','#F2C14E','#E8172D','#7CC46A'][i%4]);Rb(b,k,y,2,1,'#DFF3FA')},L+10);
    each(SH,4,(k,y,i)=>{Rb(b,k,y+1,3,2,['#FFB347','#7CC46A','#FF5A5A'][i%3])});
    add({k:'blender',x:Rr-3,y:CT-2});break;
   case 'lassi':
    each(SH,3,(k,y)=>{Rb(b,k,y+1,2,2,'#B5562E');Rb(b,k,y+1,2,1,'#D9876A')});
    Rb(b,L,CT-1,7,5,'#C9CED6');Rb(b,L,CT-1,7,1,'#F2F2F2');Rb(b,L+1,CT,2,3,'#E8ECF0');
    each(CT+1,3,(k,y)=>{Rb(b,k,y,2,3,'#B5562E');Rb(b,k,y,2,1,'#FFF6E0')},L+9);break;
   case 'bangles':
    each(SH-1,3,(k,y,i)=>{Rb(b,k,y,1,9,'#C9A06A');for(let s=0;s<8;s++)Rb(b,k-1,y+s,3,1,BRIGHT[(i+s)%8])});
    add({k:'sparkle',x:L,y:SH-1,w:w0-4,h:9});break;
   case 'cloth':
    each(top+3,5,(k,y,i)=>{const c=BRIGHT[(i*3)%8];Rb(b,k,y,4,10,c);for(let s=1;s<10;s+=3)Rb(b,k+1,y+s,1,1,'#fff'),Rb(b,k+2,y+s+1,1,1,'#FFD23F');Rb(b,k,y+9,4,1,'#F4A300')});break;
   case 'shoes':
    each(SH+1,4,(k,y,i)=>{Rb(b,k,y,3,2,BRIGHT[i%8]);Rb(b,k+2,y-1,1,1,BRIGHT[i%8]);Rb(b,k,y,1,1,'#FFD23F')});
    each(CT+2,4,(k,y,i)=>{Rb(b,k,y,3,2,BRIGHT[(i+4)%8]);Rb(b,k+2,y-1,1,1,BRIGHT[(i+4)%8])});break;
   case 'gems':
    Rb(b,x0+1,CT+1,w0-2,3,'#9FD3E6');Rb(b,x0+1,CT+1,w0-2,1,'#E6F6FB');
    each(CT+2,4,(k,y,i)=>Rb(b,k,y,2,1,['#E8172D','#3BB273','#2E86DE','#E6E6E6'][i%4]));
    each(SH+1,5,(k,y,i)=>{Rb(b,k,y,3,1,'#E6E6E6');Rb(b,k+1,y+1,1,1,'#E6E6E6')});
    add({k:'sparkle',x:L,y:SH,w:w0-4,h:9});break;
   case 'momos':
    for(let s=0;s<3;s++){Rb(b,L,CT+2-s*3,8,3,'#C9CED6');Rb(b,L,CT+2-s*3,8,1,'#F2F2F2')}
    add({k:'steam',x:L+3,y:CT-5});
    each(CT+1,3,(k,y)=>{Rb(b,k,y+1,2,2,'#F4EEE2');Rb(b,k,y,1,1,'#F4EEE2')},L+11);break;
   case 'cafe':
    each(SH+1,3,(k,y,i)=>{Rb(b,k,y,2,2,i%2?'#FFFFFF':'#C8175D')});
    Rb(b,L,CT-2,6,6,'#3A3A3A');Rb(b,L+1,CT-1,4,1,'#9A9A9A');Rb(b,L+2,CT+2,2,1,'#7A4A2A');add({k:'steam',x:L+2,y:CT-4});
    each(CT+2,4,(k,y)=>{Rb(b,k,y,2,2,'#F7F1E3');Rb(b,k,y,2,1,'#7A4A2A')},L+8);break;
   case 'cowork':
    each(CT+1,8,(k,y,i)=>{Rb(b,k,y,6,1,'#2A2A2A');Rb(b,k+1,y-3,4,3,'#2A2A2A');add({k:'screen',x:k+2,y:y-2,i:i+2,w:2})});
    each(SH,4,(k,y)=>{Rb(b,k,y+1,2,3,'#3E8E41');Rb(b,k,y+3,2,1,'#B5562E')});break;
   case 'salon':
    each(SH-1,8,(k,y,i)=>{Rb(b,k,y,6,7,'#E6E6E6');Rb(b,k+1,y+1,4,5,'#BFE3EC');add({k:'bulbs',x:k,y:y-1,w:6})});
    each(CT+1,8,(k,y)=>{Rb(b,k+1,y,4,2,'#2A1630');Rb(b,k+2,y+2,2,2,'#6B6B6B')});break;
   case 'gym':
    each(SH+1,6,(k,y,i)=>{Rb(b,k,y,1,3,'#1E1E1E');Rb(b,k+1,y+1,3,1,'#9A9A9A');Rb(b,k+4,y,1,3,'#1E1E1E')});
    each(CT+1,6,(k,y)=>{Rb(b,k+1,y,3,3,'#1E1E1E');Rb(b,k+2,y-1,1,1,'#1E1E1E')});
    add({k:'lifter',x:Math.round(x0+w0/2)-2,y:CT-4});break;
   case 'books':
    each(SH-1,2,(k,y,i)=>Rb(b,k,y+(i%3===0?1:0),1,4-(i%3===0?1:0),BRIGHT[(i*5)%8]));
    each(CT+1,5,(k,y,i)=>{Rb(b,k,y+1,4,2,BRIGHT[(i+2)%8]);Rb(b,k,y,4,1,'#fff')});break;
   case 'mall':
    Rb(b,x0+1,top+1,w0-2,15,'#9FD3E6');for(let k=x0+4;k<x0+w0-2;k+=6)Rb(b,k,top+1,1,15,'#6E93AC');
    each(CT,5,(k,y,i)=>{Rb(b,k,y+1,4,4,BRIGHT[i%8]);Rb(b,k+1,y,2,1,'#2A2A2A')});
    add({k:'bulbs',x:x0,y:top-4,w:w0});break;
   case 'dosa':
    Rb(b,L,CT+1,10,2,'#1E1E1E');add({k:'tawa',x:L+1,y:CT});
    spr(b,Rr-10,CT-5,ICON.dosa.r,ICON.dosa.p);add({k:'steam',x:L+4,y:CT-2});break;
   case 'paratha':
    Rb(b,L,CT+1,10,2,'#1E1E1E');Rb(b,L+1,CT,8,1,'#E3B060');add({k:'steam',x:L+4,y:CT-2});
    for(let s=0;s<4;s++)Rb(b,Rr-9,CT+3-s,8,1,s%2?'#E3B060':'#C98A3A');break;
  }
}
/* ================= shop icons: one clear shape per kind of shop ================= */
const ICON={
 flowers:{r:["...p.p...","..ppppp..",".pppyppp.","..ppppp..","...p.p...","....g.l..","..llg.ll.","...lgl...","....g...."],p:{p:'#FF4F8B',y:'#FFD23F',g:'#2F7D3A',l:'#5CB85C'}},
 meds:{r:[".....rrr.","....rrrrr","...rrrrrr","..wwrrrr.",".wwwwrr..","wwwwww...","wwwwww...",".wwww....","..ww....."],p:{r:'#E8172D',w:'#F7F7F7'}},
 bakery:{r:[".........","..bbbbb..",".bbhbhbbb","bbhbhbhbb","bbbbbbbbb","bbbbbbbbb",".bbbbbbb."],p:{b:'#B9752F',h:'#F0C27A'}},
 sweets:{r:["...ooo...","..ohooo..","..ooooo..","...ooo...",".ooo.ooo.","ohooohooo","ooooooooo",".ooo.ooo.","sssssssss"],p:{o:'#F4A300',h:'#FFD77A',s:'#AEB4BD'}},
 kirana:{r:["..k...k..","..kkkkk..",".yyyyyyy.",".sssssss.","sssssssss","ssskkksss","sssssssss","sssssssss",".sssssss."],p:{k:'#7A4A2A',y:'#F2C14E',s:'#D9C49A'}},
 phones:{r:["..kkkkk..","..kcccck.","..kcccck.","..kcccck.","..kcccck.","..kcccck.","..kkkkkk.","..kkwkk..","..kkkkk.."],p:{k:'#1E1E1E',c:'#6FD3FF',w:'#FFFFFF'}},
 tailor:{r:["kkkkkkkkk",".rrrrrrr.",".rwrrrrr.",".rrrrrrr.",".rwrrrrr.",".rrrrrrr.","kkkkkkkkk","....s....","....s...."],p:{k:'#8B5A2B',r:'#C8175D',w:'#FF8FB8',s:'#9A9A9A'}},
 juice:{r:["......kk.",".....k...",".ccccccc.",".cyyyyyc.",".cyyyyyc.",".cyyyyyc.","..cyyyc..","..cyyyc..","...ccc..."],p:{c:'#BFE3EC',y:'#FF8A1A',k:'#E8172D'}},
 lassi:{r:[".wwwwwww.","wwwwwwwww",".ttttttt.",".ttttttt.","..ttttt..","..ttttt..","...ttt...","...ttt..."],p:{w:'#FFF6E0',t:'#B5562E'}},
 bangles:{r:[".rrrrrrr.","r.......r",".ggggggg.","g.......g",".bbbbbbb.","b.......b",".yyyyyyy.","y.......y",".yyyyyyy."],p:{r:'#E8172D',g:'#3BB273',b:'#2E86DE',y:'#F4A300'}},
 cloth:{r:["....k....","...k.k...","kkkkkkkkk","pp.ppp.pp","ppppppppp",".ppypypp.",".ppppppp.",".ppypypp.",".ppppppp."],p:{k:'#5A5A5A',p:'#C8175D',y:'#FFD23F'}},
 shoes:{r:[".........",".........","........r",".......rr","rrrrrrrr.","ryryryrr.","rrrrrrr..","kkkkkkk.."],p:{r:'#C8175D',y:'#FFD23F',k:'#5B4636'}},
 gems:{r:["..wwwww..",".wbbbbbw.","wbbwbbbbw",".bbbbbbb.","..bbbbb..","...bbb...","....b...."],p:{w:'#FFFFFF',b:'#2FB8E8'}},
 momos:{r:["....w....","...www...","..wwhww..",".wwwwwww.",".wwwwwww.","sssssssss",".r......."],p:{w:'#F4EEE2',h:'#FFFFFF',s:'#AEB4BD',r:'#D23B3B'}},
 cafe:{r:["..w.w....",".w.w.....",".........","ccccccc..","cbbbbbcc.","cccccc.c.","ccccccc..",".ccccc...","sssssssss"],p:{w:'#BFBFBF',c:'#FFFFFF',b:'#7A4A2A',s:'#C8175D'}},
 cowork:{r:[".kkkkkkk.",".kccccck.",".kccccck.",".kccccck.",".kkkkkkk.","sssssssss",".sssssss."],p:{k:'#2A2A2A',c:'#6FD3FF',s:'#9A9A9A'}},
 salon:{r:["s.......s",".s.....s.","..s...s..","...s.s...","....s....","...h.h...","..h...h..",".hh...hh.",".hh...hh."],p:{s:'#9A9A9A',h:'#C8175D'}},
 gym:{r:[".........","kk.....kk","kkk...kkk","kkkssskkk","kkk...kkk","kk.....kk"],p:{k:'#1E1E1E',s:'#9A9A9A'}},
 books:{r:[".rrrrrrr.",".rwwwwwr.",".rrrrrrr.",".bbbbbbb.",".bwwwwwb.",".bbbbbbb.",".ggggggg.",".gwwwwwg.",".ggggggg."],p:{r:'#E8172D',b:'#2E86DE',g:'#3BB273',w:'#FFFFFF'}},
 mall:{r:["...k.k...","..k...k..",".ppppppp.",".ppppppp.",".ppwwwpp.",".ppppppp.",".ppppppp.",".ppppppp."],p:{k:'#2A2A2A',p:'#9B5DE5',w:'#FFFFFF'}},
 dosa:{r:["....d....","...dyd...","...yyy...","..yyyyd..","..yyyyy..",".yyyyyyd.",".yyyyyyy.","ggggggggg",".ggggggg."],p:{d:'#A85A1C',y:'#F0B24A',g:'#3E9E4F'}},
 paratha:{r:[".........","..ooooo..",".ooohooo.","oooooyyoo","ooooowyoo",".ooooooo.","..ooooo..","sssssssss"],p:{o:'#D9A04A',h:'#F2CC80',y:'#FFE14F',w:'#FFFFFF',s:'#AEB4BD'}}
};
function badge(b,cx,y,kind){const ic=ICON[kind];if(!ic)return;const x=Math.round(cx-6);Rb(b,x+1,y,11,13,'#2A1630');Rb(b,x,y+1,13,11,'#2A1630');Rb(b,x+1,y+1,11,11,'#FFF6E0');Rb(b,x+6,y+13,1,2,'#2A1630');spr(b,x+2,y+2+Math.floor((9-ic.r.length)/2),ic.r,ic.p)}

/* ================= pixel helpers for food ================= */
const PE=(b,cx,cy,rx,ry,c)=>{for(let y=-ry;y<=ry;y++){const hw=Math.round(rx*Math.sqrt(Math.max(0,1-(y*y)/(ry*ry))));if(hw>0)Rb(b,cx-hw,cy+y,hw*2,1,c)}};
const CART={
 dosa:{body:'#2E7D4F',trim:'#F4D35E',can:['#2E7D4F','#F7F1E3'],sb:'#2E7D4F',sf:'#FFF6C8',panel:'#F3E3C3'},
 bhature:{body:'#B9C0C9',trim:'#E8172D',can:['#E8172D','#FFD23F'],sb:'#E8172D',sf:'#FFF6C8',panel:'#5B2A1C'},
 kachori:{body:'#D9446E',trim:'#F4A300',can:['#D9446E','#F4A300'],sb:'#F4A300',sf:'#2A1630',panel:'#2E3B55'},
 vadapav:{body:'#E8A33A',trim:'#2E86DE',can:['#2E86DE','#2E86DE'],sb:'#2E86DE',sf:'#FFFFFF',panel:'#F7F1E3'},
 momos:{body:'#2A2A2A',trim:'#FFD23F',can:['#2A2A2A','#FFD23F'],sb:'#FFD23F',sf:'#2A2A2A',panel:'#8A2C2C'},
 golgappa:{body:'#F4A300',trim:'#C8175D',can:['#C8175D','#FFFFFF'],sb:'#C8175D',sf:'#FFFFFF',panel:'#0B5D5E'},
 jalebi:{body:'#B5562E',trim:'#FFD23F',can:['#FF8A1A','#FFFFFF'],sb:'#FF8A1A',sf:'#2A1630',panel:'#3B2A5C'}
};
const FOODKEY={'DOSA':'dosa','KACHORI':'kachori','VADA PAV':'vadapav','CHOLE BHATURE':'bhature','MOMOS':'momos','GOLGAPPA':'golgappa','JALEBI':'jalebi'};
function heroFood(b,fk,hx,y0){
  if(fk==='dosa'){ // a tall golden cone on a banana leaf, with three chutneys
    Rb(b,hx,y0-2,28,2,'#C9CED6');Rb(b,hx+1,y0-3,26,1,'#3E9E4F');
    const cx=hx+7;for(let r=0;r<20;r++){const hw=1+Math.round(r*.3),y=y0-23+r;Rb(b,cx-hw,y,hw*2,1,'#EBAE45');Rb(b,cx+hw-1,y,1,1,'#A85A1C');if(r%3===1)Rb(b,cx-hw+1+(r%2),y,1,1,'#C9782A')}
    [['#F7F1E3',15],['#D2452B',20],['#D9822B',25]].forEach(([c,kx])=>{Rb(b,hx+kx-2,y0-7,5,1,'#AEB4BD');Rb(b,hx+kx-2,y0-6,5,3,'#AEB4BD');Rb(b,hx+kx-1,y0-7,3,2,c)});
  }
  if(fk==='bhature'){ // one huge puffed bhatura and a dark bowl of chole
    Rb(b,hx,y0-2,28,2,'#AEB4BD');PE(b,hx+9,y0-9,9,7,'#E9C27A');PE(b,hx+9,y0-10,8,6,'#F2D79A');PE(b,hx+6,y0-12,4,2,'#FFF1C9');[[3,-7],[12,-12],[14,-6],[7,-5]].forEach(([dx,dy])=>Rb(b,hx+dx,y0+dy,2,1,'#C98A3A'));
    Rb(b,hx+19,y0-8,9,6,'#C9CED6');Rb(b,hx+20,y0-8,7,3,'#6B2E12');Rb(b,hx+21,y0-9,2,1,'#D2456E');Rb(b,hx+24,y0-9,2,1,'#F7F1E3');Rb(b,hx+22,y0-11,4,1,'#3E9E4F');Rb(b,hx+25,y0-12,1,1,'#3E9E4F');Rb(b,hx+18,y0-4,2,2,'#FFE14F');
  }
  if(fk==='kachori'){ // a brass thaal with a pyramid of round kachoris
    Rb(b,hx,y0-2,28,2,'#D4A017');Rb(b,hx,y0-2,28,1,'#F2C94C');
    [[4,-5],[11,-5],[18,-5],[7.5,-10],[14.5,-10],[11,-15]].forEach(([dx,dy])=>{const x=Math.round(hx+dx),y=y0+dy;PE(b,x,y,3,2,'#B06A26');PE(b,x,y-1,3,2,'#D8963E');Rb(b,x-1,y-2,2,1,'#F2C46B');Rb(b,x,y,1,1,'#7A4416')});
    Rb(b,hx+23,y0-6,5,4,'#AEB4BD');Rb(b,hx+24,y0-6,3,2,'#4CAF50');
  }
  if(fk==='vadapav'){ // two vada pavs on paper, fried green chillies, red chutney
    Rb(b,hx,y0-2,28,2,'#F7F1E3');
    [hx+1,hx+12].forEach(x=>{Rb(b,x,y0-5,10,2,'#D99A4E');Rb(b,x,y0-7,10,2,'#B5701E');Rb(b,x+1,y0-7,2,1,'#4CAF50');Rb(b,x+7,y0-7,2,1,'#C0442B');PE(b,x+5,y0-9,5,2,'#E7B36A');Rb(b,x+3,y0-11,1,1,'#FFF6E0');Rb(b,x+6,y0-10,1,1,'#FFF6E0')});
    [0,2,4].forEach(k=>{Rb(b,hx+23+k%3,y0-4-k,1,3,'#3E8E41');Rb(b,hx+23+k%3,y0-5-k,1,1,'#2A6E2A')});Rb(b,hx+22,y0-3,5,1,'#C0442B');
  }
  if(fk==='momos'){ // a plate of pleated white momos with red chutney
    Rb(b,hx,y0-2,28,2,'#C9CED6');
    [[2,-6],[8,-6],[14,-6],[5,-9],[11,-9]].forEach(([dx,dy])=>{const x=hx+dx,y=y0+dy;Rb(b,x,y,5,3,'#F4EEE2');Rb(b,x+1,y-1,3,1,'#F4EEE2');Rb(b,x+2,y-2,1,1,'#E0D6C4');Rb(b,x+1,y,1,2,'#E0D6C4');Rb(b,x+3,y,1,2,'#E0D6C4')});
    Rb(b,hx+21,y0-6,6,4,'#C9CED6');Rb(b,hx+22,y0-6,4,2,'#D23B3B');
  }
  if(fk==='golgappa'){ // pyramid of hollow puris and a clay matka of green pani
    Rb(b,hx,y0-2,28,2,'#C9CED6');
    for(let r=0;r<4;r++)for(let j=0;j<4-r;j++){const x=hx+1+r*2+j*4,y=y0-5-r*3;Rb(b,x,y,4,3,'#E3B866');Rb(b,x+1,y,2,1,'#F4D58E');Rb(b,x+1,y+1,2,1,'#8A5A1E')}
    PE(b,hx+22,y0-8,5,6,'#B5562E');PE(b,hx+21,y0-9,3,3,'#C96A40');Rb(b,hx+19,y0-15,7,2,'#9A4422');Rb(b,hx+20,y0-15,5,1,'#7CC46A');Rb(b,hx+18,y0-8,9,1,'#F7F1E3');
  }
  if(fk==='jalebi'){ // a stack of bright orange jalebi spirals
    Rb(b,hx,y0-2,28,2,'#C9CED6');
    const SP=[".oooo.","o....o","o.oo.o","o.o..o",".oooo."];
    [[1,-7],[8,-7],[15,-7],[4.5,-12],[11.5,-12]].forEach(([dx,dy])=>SP.forEach((row,j)=>[...row].forEach((ch,i)=>{if(ch==='o')Rb(b,Math.round(hx+dx)+i,y0+dy+j,1,1,(i+j)%3?'#F28C00':'#FFB43D')})));
    Rb(b,hx+23,y0-6,4,4,'#F7F1E3');Rb(b,hx+23,y0-6,4,1,'#C9CED6');
  }
}
const stallW=()=>Math.max(64,tw(C.stall.text)+10);
function stall(b){
  const s=C.stall, sw=stallW(), x=s.x, fk=FOODKEY[s.text]||'golgappa', K=CART[fk];
  // back panel in the cart's own colour, so the cart stands apart from the shops behind it
  Rb(b,x+1,GROUND-36,sw-2,22,K.panel);
  // the cart: dark outline, body, trim pattern, wheels
  Rb(b,x-1,GROUND-15,sw+2,14,'#2A1630');Rb(b,x,GROUND-14,sw,12,K.body);Rb(b,x,GROUND-14,sw,2,K.trim);
  for(let k=x+3;k<x+sw-3;k+=6){Rb(b,k,GROUND-10,3,3,K.trim);Rb(b,k+1,GROUND-9,1,1,'#FFFFFF')}
  [x+5,x+sw-11].forEach(wx=>{Rb(b,wx,GROUND-4,7,7,'#2A1630');Rb(b,wx+1,GROUND-3,5,5,'#8B5A2B');Rb(b,wx+3,GROUND-1,1,1,'#2A1630')});
  // canopy on posts
  Rb(b,x+1,GROUND-36,1,22,'#2A1630');Rb(b,x+sw-2,GROUND-36,1,22,'#2A1630');
  Rb(b,x-3,GROUND-39,sw+6,5,'#2A1630');for(let k=0;k<sw+4;k++)Rb(b,x-2+k,GROUND-38,1,3,(k>>1)%2?K.can[1]:K.can[0]);
  if(K.can[0]===K.can[1]){for(let k=x-2;k<x+sw+2;k+=5)Rb(b,k,GROUND-38,1,3,'#5AA3E8');for(let k=x-2;k<x+sw+2;k+=3)Rb(b,k,GROUND-35,2,1+(k%2),'#2E86DE')}
  else for(let k=x-2;k<x+sw+2;k+=4){Rb(b,k,GROUND-35,3,1,K.can[0]);Rb(b,k+1,GROUND-34,1,1,K.can[0])}
  const L=tw(s.text);Rb(b,x+sw/2-L/2-4,GROUND-49,L+8,10,'#2A1630');sign(b,x+sw/2,GROUND-47,s.text,K.sb,K.sf);
  fx.push({k:'lights',x:x-2,y:GROUND-34,w:sw+4});
  // cooking on the left
  const cx=x+3, cy=GROUND-14;
  if(fk==='dosa'){Rb(b,cx,cy-3,16,2,'#1E1E1E');Rb(b,cx+1,cy-1,2,1,'#1E1E1E');Rb(b,cx+13,cy-1,2,1,'#1E1E1E');fx.push({k:'tawa',x:cx+1,y:cy-4,big:1})}
  else if(fk==='momos'){for(let k=0;k<4;k++){Rb(b,cx,cy-4-k*4,14,4,'#C9CED6');Rb(b,cx,cy-4-k*4,14,1,'#F2F2F2');Rb(b,cx,cy-1-k*4,14,1,'#9A9A9A')}Rb(b,cx+5,cy-18,4,2,'#C9CED6');fx.push({k:'steam',x:cx+6,y:cy-19,big:1})}
  else if(fk==='golgappa'){Rb(b,cx,cy-12,14,12,'#2A1630');Rb(b,cx+1,cy-11,12,10,'#DFF3FA');for(let r=0;r<3;r++)for(let j=0;j<3;j++)Rb(b,cx+2+j*4,cy-4-r*3,3,2,'#E3B866');fx.push({k:'sparkle',x:cx+1,y:cy-11,w:12,h:10})}
  else{Rb(b,cx,cy-4,16,3,'#2A2A2A');Rb(b,cx+1,cy-1,14,1,'#2A2A2A');Rb(b,cx+1,cy-5,14,1,'#6B6B6B');Rb(b,cx+3,cy,10,1,'#E8562A');fx.push({k:'kadai',x:cx+1,y:cy-5,mode:fk==='bhature'?'puff':fk==='jalebi'?'jalebi':'balls'})}
  if(fk!=='momos')fx.push({k:'steam',x:cx+7,y:cy-8,big:1});
  heroFood(b,fk,x+sw-30,GROUND-14);
  C._stallW=sw;
}
/* ================= city set pieces ================= */
function crane(b,x){const y=8,c='#F2B705',d='#B88A00';Rb(b,x,y,4,GROUND-y,c);for(let k=y;k<GROUND;k+=4){Rb(b,x+1,k,1,1,d);Rb(b,x+2,k+2,1,1,d)}Rb(b,x-22,y,72,2,c);for(let k=x-22;k<x+50;k+=3)Rb(b,k,y+2,1,1,d);Rb(b,x-22,y+2,8,5,'#7A7A7A');Rb(b,x+4,y+2,5,4,'#E8E8E8');Rb(b,x+5,y+3,3,2,'#6FB6E0');Rb(b,x+1,y-6,2,6,c);b.strokeStyle=d;b.lineWidth=.5;b.beginPath();b.moveTo(x+2,y-6);b.lineTo(x+48,y);b.moveTo(x+2,y-6);b.lineTo(x-20,y);b.stroke();b.lineWidth=1;fx.push({k:'crane',x,y:y+2})}
function construction(b,x,y){Rb(b,x,y,28,GROUND-y,'#B9B4AA');for(let gy=y;gy<GROUND;gy+=6)Rb(b,x,gy,28,1,'#8E897F');for(let gx=x;gx<x+28;gx+=7)Rb(b,gx,y,2,GROUND-y,'#9E998F');Rb(b,x,y,28,Math.min(30,GROUND-y),'rgba(46,125,79,.75)');for(let gy=y+1;gy<y+30;gy+=2)for(let gx=x+((gy/2)%2);gx<x+28;gx+=2)Rb(b,gx,gy,1,1,'rgba(30,90,55,.6)');for(let gx=x+2;gx<x+28;gx+=7)Rb(b,gx,y-5,1,5,'#8E897F')}
function societyGate(b,a,z){
  Rb(b,a,GROUND-6,z-a,6,'#4E8F4A');for(let k=a;k<z;k+=3)Rb(b,k,GROUND-7,2,1,'#4E8F4A');
  [a+6,z-14].forEach(px=>{Rb(b,px,GROUND-34,8,34,'#2A1630');Rb(b,px+1,GROUND-33,6,33,'#EDE6D6');for(let k=GROUND-30;k<GROUND;k+=4)Rb(b,px+1,k,6,1,'#D6CDB8');Rb(b,px+2,GROUND-38,4,4,'#2A1630');Rb(b,px+3,GROUND-37,2,2,'#FFE07A')});
  const bw=z-a-28;Rb(b,a+13,GROUND-36,bw+2,10,'#2A1630');Rb(b,a+14,GROUND-35,bw,8,'#0B5D5E');const t='GREEN VALLEY';TXT(b,Math.round(a+14+bw/2-tw(t)/2),GROUND-33,t,'#FFE07A');
  Rb(b,a+16,GROUND-18,12,18,'#2A1630');Rb(b,a+17,GROUND-17,10,17,'#F2E6C9');Rb(b,a+18,GROUND-15,8,5,'#9FD3E6');Rb(b,a+16,GROUND-20,12,2,'#C8175D');
  Rb(b,a+30,GROUND-10,3,10,'#2A1630');fx.push({k:'boom',x:a+31,y:GROUND-9,len:z-a-48});
}
function haat(b,a,z){
  const n=Math.floor((z-a)/37),cols=[['#E8172D','#FFFFFF'],['#2E86DE','#FFD23F'],['#3BB273','#FFFFFF']];
  for(let i=0;i<n;i++){const x=a+3+i*37,[c1,c2]=cols[i%3];
    Rb(b,x+1,GROUND-28,1,28,'#5B4636');Rb(b,x+32,GROUND-28,1,28,'#5B4636');
    for(let r=0;r<6;r++){const w=34-r*2;for(let k=0;k<w;k++)Rb(b,x+r+k,GROUND-29-r,1,1,(k>>2)%2?c2:c1)}
    Rb(b,x-1,GROUND-29,36,2,'#2A1630');Rb(b,x,GROUND-29,34,1,c1);
    Rb(b,x+3,GROUND-9,28,2,'#8B5A2B');Rb(b,x+4,GROUND-7,2,7,'#5B4636');Rb(b,x+28,GROUND-7,2,7,'#5B4636');
    const veg=[['#E8172D',3],['#F7F1E3',3],['#3E8E41',2],['#9B3B7A',2],['#FFD23F',2]];
    for(let k=0;k<4;k++){const [vc]=veg[(i*2+k)%5],vx=x+4+k*7;PE(b,vx+3,GROUND-12,3,2,vc);Rb(b,vx+1,GROUND-14,1,1,'rgba(255,255,255,.6)')}
    fx.push({k:'bulbs',x:x+12,y:GROUND-23,w:10})}
}

function drawFx(){
  const vis=x=>x-cam>-30&&x-cam<VW+10;
  fx.forEach(f=>{
    if(!vis(f.x))return; const X=f.x-cam;
    switch(f.k){
     case 'garland':for(let i=1;i<f.w-1;i+=3){const sw=Math.sin(T*2+i*.7)*.5;for(let d=0;d<5;d++)R(ctx,X+i+sw*d/4,f.y+d,1,1,d%2?'#FFD23F':'#FF7A1A')}break;
     case 'bloom':for(let j=0;j<3;j++){const c=FL[(f.c*2+j)%6],dx=Math.sin(T*1.6+f.x*.3+j)*.4;R(ctx,X+j*1.5+dx,f.y+(j%2),2,2,c);R(ctx,X+j*1.5+dx+.5,f.y+(j%2)+.5,1,1,'#FFE45E')}break;
     case 'cross':{const on=Math.sin(T*3)>-.3,c=on?'#2FD86A':'#1F8F48';R(ctx,X-1,f.y-1,7,7,'#2A1630');R(ctx,X+2,f.y,1,5,c);R(ctx,X,f.y+2,5,1,c);R(ctx,X+1,f.y+1,3,3,c);R(ctx,X+2,f.y+2,1,1,on?'#E6FFEE':c)}break;
     case 'screen':{const c=['#6FD3FF','#FFD23F','#FF7EB0','#7CF29A'][Math.floor(T*1.5+f.i)%4];R(ctx,X,f.y,f.w||2,2,c)}break;
     case 'sparkle':for(let j=0;j<3;j++){const t=Math.floor(T*5)+j*31,px=X+((t*37)%Math.max(1,f.w)),py=f.y+((t*53)%Math.max(1,f.h));R(ctx,px,py,1,1,'#FFFFFF');R(ctx,px-1,py,3,1,'rgba(255,255,255,.5)')}break;
     case 'chips':for(let i=1;i<f.w-1;i+=3){const sw=Math.sin(T*2.4+i)*.4;R(ctx,X+i+sw,f.y,2,3,BRIGHT[(i*3)%8]);R(ctx,X+i+sw,f.y,2,1,'#FFFFFF')}break;
     case 'blender':{const k=Math.floor(T*12)%3;R(ctx,X,f.y,3,5,'#DFF3FA');R(ctx,X,f.y+2+k%2,3,2,['#FF8A1A','#F2C14E','#E8172D'][k]);R(ctx,X,f.y+5,3,1,'#2A2A2A')}break;
     case 'bulbs':for(let i=0;i<f.w;i+=2)R(ctx,X+i,f.y,1,1,(Math.floor(T*4)+i/2)%2<1?'#FFE07A':'#8A6A2A');break;
     case 'lights':for(let i=0;i<f.w;i+=3)R(ctx,X+i,f.y+((i/3)%2),1,1,['#FFE07A','#FF7EB0','#7CF2FF','#9BFF8A'][(Math.floor(T*3)+i/3)%4|0]);break;
     case 'lifter':{const up=Math.sin(T*3)>0;R(ctx,X+1,f.y-3,3,3,'#8D5524');R(ctx,X,f.y,5,4,'#E8172D');R(ctx,X-2,f.y+(up?-4:0),9,1,'#2A2A2A');R(ctx,X-3,f.y+(up?-5:-1),2,3,'#1E1E1E');R(ctx,X+6,f.y+(up?-5:-1),2,3,'#1E1E1E')}break;
     case 'tawa':{const big=f.big?1.4:1,c=(T*.35+f.x*.01)%1,w=Math.min(1,c/.5)*8*big;R(ctx,X+(8*big-w)/2,f.y,w,1,c<.6?'#F7E6B8':'#E8A63A');if(c>.75){R(ctx,X+1,f.y-1,6*big,1,'#C97A24')}}break;
     case 'kadai':{for(let j=0;j<5;j++){const t=(T*1.8+j*.37)%1;R(ctx,X+1+((j*5)%13),f.y+1-t*1.5,1,1,`rgba(255,236,170,${1-t})`)}
      if(f.mode==='puff'){const p=.5+.5*Math.abs(Math.sin(T*1.1));for(let y=-4;y<=0;y++){const hw=6*p*Math.sqrt(1-(y*y)/16);R(ctx,X+7-hw,f.y+y*p*1.2,hw*2,1.2,y<-2?'#F8E4B0':'#E9C27A')}}
      else if(f.mode==='jalebi'){const pr=(T*.4)%1,n=Math.floor(pr*22);for(let i=0;i<n;i++){const a=i*.55,r=.4+i*.17;R(ctx,X+7+Math.cos(a)*r,f.y-1+Math.sin(a)*r*.6,1,1,'#F28C00')}}
      else[2,7,12].forEach((dx,j)=>{const bob=Math.sin(T*3+j)*.4;R(ctx,X+dx,f.y-1+bob,3,2,'#C98236');R(ctx,X+dx,f.y-1+bob,2,1,'#E8B060')})}break;
     case 'crane':{const tx=f.x+8+(Math.sin(T*.35)*.5+.5)*36,hy=f.y+14+(Math.sin(T*.5+1)*.5+.5)*30;R(ctx,tx-cam,f.y,4,2,'#5A5A5A');R(ctx,tx+1.5-cam,f.y+2,.5,hy-f.y-2,'#3A3A3A');R(ctx,tx-cam,hy,4,1,'#3A3A3A');R(ctx,tx-2-cam,hy+1,8,4,'#7A7A7A');R(ctx,tx-2-cam,hy+1,8,1,'#9A9A9A')}break;
     case 'boom':{const up=(Math.sin(T*.5)*.5+.5);const ang=-up*1.2;for(let i=0;i<f.len;i++){const bx=X+Math.cos(ang)*i,by=f.y+Math.sin(ang)*i;R(ctx,bx,by,1,2,(i>>2)%2?'#E8172D':'#FFFFFF')}}break;
     case 'clothes':{R(ctx,X,f.y,f.w,.25,'#5B4636');for(let i=1;i<f.w-2;i+=4){const c=BRIGHT[(i+f.s)%8],sw=Math.sin(T*2.5+i+f.s)*.4;R(ctx,X+i+sw,f.y,3,3,c);R(ctx,X+i+sw,f.y+3,1,1,c);R(ctx,X+i+2+sw,f.y+3,1,1,c)}}break;
     case 'neon':{const on=Math.sin(T*6+f.x)>-.85;if(on){ctx.fillStyle=f.c;ctx.globalAlpha=.55+.25*Math.sin(T*3+f.x);ctx.fillRect(q(X-1),q(f.y-1),f.w+2,.5);ctx.fillRect(q(X-1),q(f.y+9.5),f.w+2,.5);ctx.fillRect(q(X-1),q(f.y-1),.5,11);ctx.fillRect(q(X+f.w+.5),q(f.y-1),.5,11);ctx.globalAlpha=1}}break;
     case 'lamp':{ctx.fillStyle='rgba(255,236,160,.18)';ctx.beginPath();ctx.moveTo(X-1,f.y);ctx.lineTo(X+1,f.y);ctx.lineTo(X+9,GROUND+6);ctx.lineTo(X-9,GROUND+6);ctx.fill()}break;
     case 'steam':if(!RM&&Math.random()<(f.big?.35:.12))steam.push({x:f.x+Math.random()*2,y:f.y,a:f.big?1:.8});break;
    }
  });
}

/* ================= background ================= */
const bg=document.createElement('canvas'); bg.width=WW; bg.height=WH;
let lit=[], C=null;
function qutub(b,x){const s='#B8664A',d='#8E4A35',l='#D89A7A',band='#EBCB9E';Rb(b,x-8,GROUND-4,36,4,'#C9B79C');Rb(b,x-8,GROUND-4,36,1,'#E3D6BE');let y=GROUND-4;[[20,22],[17,17],[14,14],[11,11],[8,9]].forEach(([w,h],k)=>{const x0=x+(20-w)/2;Rb(b,x0,y-h,w,h,k%2?l:s);for(let f=x0+1;f<x0+w-1;f+=3)Rb(b,f,y-h+3,1,h-3,d);Rb(b,x0-2,y-h,w+4,2,band);Rb(b,x0-2,y-h+2,w+4,1,d);y-=h});Rb(b,x+7,y-4,6,4,s);Rb(b,x+8,y-7,4,3,l);Rb(b,x+9,y-9,2,2,d)}
function gate(b,x){const s='#D8C7A6',d='#A8957A',sh='#C4B08C',hole='#EDE8DE';Rb(b,x-6,GROUND-3,56,3,'#BFB39A');Rb(b,x-6,GROUND-3,56,1,'#DCD2BE');Rb(b,x,GROUND-42,44,39,s);Rb(b,x+41,GROUND-42,3,39,sh);Rb(b,x+14,GROUND-27,16,24,hole);b.fillStyle=hole;b.beginPath();b.arc(x+22,GROUND-27,8,Math.PI,0);b.fill();[x+4,x+34].forEach(ax=>{Rb(b,ax,GROUND-18,6,15,'#BCAA88');Rb(b,ax+1,GROUND-21,4,3,'#BCAA88')});Rb(b,x-2,GROUND-45,48,3,d);Rb(b,x+3,GROUND-53,38,8,s);for(let k=x+8;k<x+36;k+=3)Rb(b,k,GROUND-50,2,1,d);Rb(b,x+1,GROUND-55,42,2,d);Rb(b,x+15,GROUND-59,14,4,sh);Rb(b,x+13,GROUND-60,18,1,d);Rb(b,x+20,GROUND-62,4,2,'#F08A4B')}
function vidhana(b,x){const s='#D9D4C8',d='#B9B2A4';Rb(b,x,GROUND-52,110,24,s);for(let k=x+4;k<x+106;k+=6)Rb(b,k,GROUND-48,2,18,d);Rb(b,x-4,GROUND-54,118,3,d);Rb(b,x+35,GROUND-62,40,8,s);b.fillStyle=s;b.beginPath();b.arc(x+55,GROUND-62,12,Math.PI,0);b.fill();Rb(b,x+54,GROUND-78,2,4,d);[x+6,x+98].forEach(cx=>{b.beginPath();b.arc(cx+3,GROUND-55,5,Math.PI,0);b.fill()})}
function buildBG(){
  const b=bg.getContext('2d'); lit=[]; fx=[]; wires=[]; b.clearRect(0,0,WW,WH);
  C.sky.forEach((c,i)=>Rb(b,0,i*9,WW,9,c)); Rb(b,0,45,WW,GROUND-45,C.sky[4]);
  const [sx,sy,sc,sh]=C.sun; b.fillStyle=sc;b.beginPath();b.arc(sx,sy,9,0,7);b.fill();b.fillStyle=sh;b.beginPath();b.arc(sx,sy,6,0,7);b.fill();
  if(C.clouds)[[40,14],[210,8],[380,18],[520,6],[650,12]].forEach(([x,y])=>{Rb(b,x,y,22,4,'#fff');Rb(b,x+4,y-3,12,3,'#fff')});
  if(C.fort){
    // two layers of Aravalli hills
    b.fillStyle='#B9A47F';b.beginPath();b.moveTo(0,70);for(let x=0;x<=WW;x+=6)b.lineTo(x,ridge(x,30,7,41,17));b.lineTo(WW,70);b.fill();
    b.fillStyle='#9E8A62';b.beginPath();b.moveTo(0,70);for(let x=0;x<=WW;x+=6)b.lineTo(x,ridge(x+300,42,6,29,13));b.lineTo(WW,70);b.fill();
    // snaking fort wall along the far ridge
    for(let x=0;x<WW;x++){const y=ridge(x,30,7,41,17);Rb(b,x,y-3,1,3,'#C9A06A');if(x%4<2)Rb(b,x,y-5,1,2,'#C9A06A')}
    [60,250,470,660].forEach(x=>{const y=ridge(x,30,7,41,17);Rb(b,x-4,y-10,8,8,'#C9A06A');for(let k=0;k<8;k+=3)Rb(b,x-4+k,y-12,2,2,'#C9A06A')});
    // the big fort on the near hill
    const fx=300, fy=ridge(fx+300,42,6,29,13);
    Rb(b,fx-50,fy-6,100,10,'#D9A55B'); for(let k=fx-50;k<fx+50;k+=4)Rb(b,k,fy-8,2,2,'#D9A55B');
    Rb(b,fx-38,fy-20,76,14,'#E2B46C'); for(let k=fx-34;k<fx+34;k+=6){Rb(b,k,fy-17,3,5,'#7A4A2A')}
    Rb(b,fx-26,fy-31,52,11,'#D9A55B'); for(let k=fx-22;k<fx+22;k+=5)Rb(b,k,fy-28,2,4,'#7A4A2A');
    [[fx-30,fy-20],[fx+30,fy-20],[fx-18,fy-31],[fx+18,fy-31],[fx,fy-31]].forEach(([cx,cy])=>{b.fillStyle='#EBC27E';b.beginPath();b.arc(cx,cy-3,4,Math.PI,0);b.fill();Rb(b,cx-4,cy-3,8,3,'#EBC27E');Rb(b,cx,cy-9,1,2,'#7A4A2A')});
    Rb(b,fx-56,fy-14,10,18,'#D9A55B');Rb(b,fx+46,fy-14,10,18,'#D9A55B');
  }
  if(C.towers)[[10,2,20],[70,8,16],[180,0,22],[260,6,18],[420,2,20],[520,8,16],[600,0,22],[690,6,18]].forEach(([x,y,w],ti)=>{if(C.night){Rb(b,x,y,w,62,'#1B2740');Rb(b,x+w-3,y,3,62,'#141D31');for(let gy=y+3;gy<y+60;gy+=4)for(let gx=x+2;gx<x+w-4;gx+=3){const h=(gx*31+gy*17+ti*7)%11;Rb(b,gx,gy,2,2,h<3?'#FFD98A':h<5?'#7FE0FF':'#26365A')}Rb(b,x+w/2-1,y-4,2,4,'#3A4A6A');Rb(b,x+w/2-1,y-5,2,1,'#FF4F5A');return}Rb(b,x,y,w,60,'#6FA5C8');for(let gy=y+2;gy<y+58;gy+=4)Rb(b,x+1,gy,w-2,1,'#8DBEDC');Rb(b,x+w-3,y,3,60,'#5B92B8')});
  if(C.societies)[[20,10],[110,4],[200,12],[300,6],[410,8],[520,4],[620,10]].forEach(([x,y],i)=>{if(C.build&&i%2===0){construction(b,x,y+6);return}Rb(b,x,y,26,70,'#E6E0D4');Rb(b,x+26,y+4,4,66,'#CFC8BA');for(let gy=y+3;gy<y+66;gy+=5)for(let gx=x+3;gx<x+24;gx+=5)Rb(b,gx,gy,3,2,'#9FB4C4');Rb(b,x+8,y-6,1,6,'#6B6B6B');Rb(b,x+8,y-6,16,1,'#E8A33A')});
  if(C.cranes)C.cranes.forEach(x=>crane(b,x));
  if(C.vidhana)vidhana(b,250);
  if(C.haze)Rb(b,0,0,WW,GROUND,C.haze);
  (C.landmarks||[]).forEach(([k,x])=>k==='gate'?gate(b,x):qutub(b,x));
  // buildings; a shop that would sit behind the food cart moves its sign along the street
  const SG=C.signs.slice(), SW=stallW(); SLOTS.forEach(([x,w],i)=>{if(x<C.stall.x+SW&&x+w>C.stall.x){if(SG[i]){let j=i+1;while(j<SLOTS.length&&(SLOTS[j][0]<C.stall.x+SW||SG[j]))j++;if(j<SLOTS.length)SG[j]=SG[i]}SG[i]=null}});
  SLOTS.forEach(([x,w,t],bi)=>{
    if(C.sea!==undefined&&x>=C.sea)return;
    if(C.landmarks&&C.landmarks.some(([k,lx,lw])=>x<lx+lw+6&&x+w>lx-6)){Rb(b,x,GROUND-6,w,6,'#4E8F4A');for(let k=x;k<x+w;k+=3)Rb(b,k,GROUND-7,2,1,'#4E8F4A');Rb(b,x,GROUND-3,w,1,'#3B7038');return} // lawn around landmarks
    if(C.vidhana&&x+w>240&&x<370){Rb(b,x,GROUND-6,w,6,'#4E8F4A');for(let k=x;k<x+w;k+=3)Rb(b,k,GROUND-7,2,1,'#4E8F4A');Rb(b,x,GROUND-3,w,1,'#3B7038');return}
    if(C.gap&&x+w>C.gap[0]&&x<C.gap[1])return;
    t+=C.top; const sg=SG[bi]||null, c=C.pal[bi%C.pal.length];
    const metro=sg==='METRO';
    if(C.glass){Rb(b,x,t,w,GROUND-t,c);for(let gy=t+2;gy<GROUND-14;gy+=4)Rb(b,x+1,gy,w-2,1,C.night?'#3A5582':'#C9DCE8');if(C.night)for(let gy=t+3;gy<GROUND-30;gy+=4)for(let gx=x+2;gx<x+w-3;gx+=4)if((gx*13+gy*7+bi)%5<2)Rb(b,gx,gy,3,2,'#FFE7A8');Rb(b,x+w-2,t,2,GROUND-t,C.night?'#1E2C46':'#6E93AC')}
    else{
      Rb(b,x,t,w,GROUND-t,c); Rb(b,x,t,w,2,C.haveli?'#6E2A1C':'#5B4636'); Rb(b,x+w-2,t+2,2,GROUND-t-2,'rgba(0,0,0,.1)');
      if(C.haveli){[x+5,x+w-10].forEach(cx=>{b.fillStyle='#F3E3C3';b.beginPath();b.arc(cx+2.5,t-2,3,Math.PI,0);b.fill();Rb(b,cx,t-2,6,2,'#F3E3C3')})}
      else if(bi%2===0){Rb(b,x+4,t-6,7,6,'#2A2A2A');Rb(b,x+5,t-7,5,1,'#2A2A2A')}
      if(C.tarp&&bi%3===1){Rb(b,x+2,t-3,w-6,3,'#2E86DE');Rb(b,x+4,t-4,w-12,1,'#5AA3E8')}
    }
    if(metro){Rb(b,x+6,GROUND-30,w-12,30,'#2A2A2A');Rb(b,x+8,GROUND-28,w-16,28,'#45474F');for(let s2=0;s2<6;s2++)Rb(b,x+8,GROUND-4-s2*4,w-16,1,'#6B6E78');Rb(b,x+6,GROUND-40,w-12,8,C.metro);sign(b,x+w/2,GROUND-39,'METRO',C.metro,'#fff')}
    const lim=metro?GROUND-44:GOODS[sg]?GROUND-46:GROUND-29;
    for(let fy=t+4;fy+10<lim;fy+=12){
      for(let wx=x+3;wx<x+w-6;wx+=9){
        if(C.glass){}
        else if(C.haveli){Rb(b,wx-1,fy-1,7,9,'#F3E3C3');Rb(b,wx,fy+1,5,6,'#4A1E14');Rb(b,wx+1,fy,3,1,'#4A1E14');Rb(b,wx-2,fy+7,9,1,'#F3E3C3')}
        else{Rb(b,wx,fy,5,6,'#2E3B55');Rb(b,wx,fy,5,1,'#5B4636')}
        if(!C.glass)lit.push([wx+1,fy+2])}
      if(C.chawl&&((fy/12|0)+bi)%2===1)fx.push({k:'clothes',x:x+2,y:fy+7,w:w-4,s:bi+fy});
      if(!C.glass&&!C.haveli){Rb(b,x+1,fy+8,w-2,1,'#5B4636');for(let rx=x+1;rx<x+w-1;rx+=2)Rb(b,rx,fy+9,1,1,'#5B4636')}
      if(!C.glass&&!C.haveli&&((fy/12|0)+bi)%2===0){Rb(b,x+w-6,fy+2,4,3,'#E8E8E8')}
      if(!C.glass&&((fy/12|0)+bi)%3===1){Rb(b,x+2,fy+5,3,2,'#3E8E41');Rb(b,x+2,fy+7,3,1,'#A0522D')}
    }
    if(!metro){
      shop(b,x,w,sg,bi); if(GOODS[sg])badge(b,x+w/2,GROUND-45,GOODS[sg]);
      if(C.night&&sg&&tw(sg)<=w-2)fx.push({k:'neon',x:Math.round(x+w/2-tw(sg)/2)-3,y:GROUND-28,w:tw(sg)+6,c:C.signCols[bi%C.signCols.length][1]});
      if(sg&&tw(sg)<=w-2){const [sb,sf]=C.signCols[bi%C.signCols.length],L=tw(sg);Rb(b,Math.round(x+w/2-L/2)-3,GROUND-28,L+6,9,'#2A1630');sign(b,x+w/2,GROUND-27,sg,sb,sf)}
    }
  });
  // Jaipur: an old city wall with a gate in the gap below the fort
  if(C.gap&&!C.fort){if(C.haat)haat(b,C.gap[0],C.gap[1]);else societyGate(b,C.gap[0],C.gap[1])}
  if(C.gap&&C.fort){const [a,z]=C.gap,wy=GROUND-22;Rb(b,a,wy,z-a,22,'#C9714F');for(let k=a;k<z;k+=5)Rb(b,k,wy-3,3,3,'#C9714F');Rb(b,a,wy,z-a,1,'#E3A07E');
    const m=(a+z)/2;Rb(b,m-12,wy-10,24,32,'#D9876A');for(let k=m-12;k<m+12;k+=4)Rb(b,k,wy-13,2,3,'#D9876A');b.fillStyle='#5B2A1C';b.beginPath();b.arc(m,GROUND-12,7,Math.PI,0);b.fill();Rb(b,m-7,GROUND-12,14,12,'#5B2A1C');
    [m-9,m+3].forEach(cx=>{b.fillStyle='#F3E3C3';b.beginPath();b.arc(cx+3,wy-13,3,Math.PI,0);b.fill()});for(let k=a+4;k<z-4;k+=10)if(Math.abs(k-m)>14)Rb(b,k,wy+6,3,5,'#7A3A26')}
  // Mumbai: the sea, Marine Drive
  if(C.sea!==undefined){
    const x0=C.sea; [['#E9A47E',2],['#9C8FA8',2],['#5F8FB0',4],['#4A84AB',6],['#3D79A2',7],['#336E98',8],['#2A628C',9]].reduce((y,[c,h])=>{Rb(b,x0,y,WW-x0,h,c);return y+h},50);
    // distant skyline across the bay and the sea link
    for(let x=x0+10;x<WW;x+=9){const h=4+((x*13)%9);Rb(b,x,50-h,7,h,'#C98A8A')}
    const px=560;Rb(b,px-1,22,3,28,'#7E6A78');for(let k=1;k<10;k++){b.strokeStyle='rgba(126,106,120,.8)';b.beginPath();b.moveTo(px,24+k);b.lineTo(px-12-k*6,49);b.moveTo(px+1,24+k);b.lineTo(px+13+k*6,49);b.stroke()}Rb(b,x0+20,48,WW-x0-20,1,'#7E6A78');
    Rb(b,x0,GROUND-6,WW-x0,6,'#B5B0A6');Rb(b,x0,GROUND-6,WW-x0,1,'#D6D1C6');
    for(let x=x0;x<WW;x+=7){Rb(b,x,GROUND-9,4,3,'#8E897F');Rb(b,x+1,GROUND-10,2,1,'#8E897F')}
    for(let x=x0+20;x<WW;x+=60){Rb(b,x,30,1,GROUND-36,'#5B5B5B');Rb(b,x-3,30,7,2,'#5B5B5B');Rb(b,x+3,31,2,2,'#FFE07A')}
  }
  // trees and palms
  const EDGES=SLOTS.map(([x])=>x).concat([WW]), snap=v=>EDGES.reduce((a,e)=>Math.abs(e-v)<Math.abs(a-v)?e:a,EDGES[0])-1;
  (C.trees||[]).forEach(t0=>{const tx=snap(t0);Rb(b,tx,40,3,GROUND-40,'#5B3A20');Rb(b,tx+1,40,1,GROUND-40,'#7A5230');[[-6,-4,8],[6,-6,9],[0,-12,8],[11,0,6],[-11,1,6]].forEach(([dx,dy,r],j)=>{b.fillStyle=j%2?(C.greens?'#2A6E33':'#357C38'):(C.greens?'#2F7D3A':'#3E8E41');b.beginPath();b.arc(tx+dx,42+dy,r,0,7);b.fill()});if(!C.greens)[[-8,-8],[4,-14],[10,-4],[-2,0],[-13,0],[13,-10]].forEach(([dx,dy])=>Rb(b,tx+dx,42+dy,2,2,C.fort?'#F4A300':'#E8562A'))});
  (C.palms||[]).forEach(px=>{for(let y=48;y<GROUND;y++)Rb(b,px+Math.round((GROUND-y)/14),y,2,1,'#7A5230');const tx=px+3,ty=48;b.lineWidth=2;b.strokeStyle='#2F7D3A';[[-10,3],[10,3],[-8,-2],[8,-2],[0,-4]].forEach(([dx,dy])=>{b.beginPath();b.moveTo(tx,ty);b.quadraticCurveTo(tx+dx/2,ty+dy-4,tx+dx,ty+dy+4);b.stroke()});b.lineWidth=1});
  const blocked=(a,c)=>(C.landmarks||[]).some(([k,lx,lw])=>lx+lw>a&&lx<c)||(C.gap&&C.gap[1]>a&&C.gap[0]<c);
  if(!C.viaduct&&!C.rapid){const poles=[78,194,322,440,554,682].filter(p=>(C.sea===undefined||p<C.sea)&&!blocked(p-3,p+3));const py=Math.min(40,18+C.top);poles.forEach(p=>{Rb(b,p-1,py,2,GROUND-py,'#5A5A5A');Rb(b,p-4,py,8,1,'#5A5A5A')});for(let k=0;k<poles.length-1;k++){const a=poles[k],c=poles[k+1];if(blocked(a,c))continue;wires.push([a,c,py+1,8]);for(let x=a;x<c;x++){const t2=(x-a)/(c-a);Rb(b,x,py+1+8*4*t2*(1-t2)/2,1,1,'#3A3A3A');if(C.tangle)[[3,14],[5,20],[8,11],[2,26],[6,17]].forEach(([o,sg],j)=>Rb(b,x,py+o+sg*4*t2*(1-t2)/2,1,1,j%2?'#2A2A2A':'#4A4A4A'))}if(C.tangle){const m=Math.round((a+c)/2);PE(b,m,py+12,4,3,'#2A2A2A');PE(b,m,py+12,2,1,'#4A4A4A');Rb(b,m-1,py+15,2,3,'#7A7A7A')}}}
  if(C.viaduct||C.rapid){const pil=[34,154,228,394,474,598,700].filter(p=>!blocked(p-4,p+4));for(let k=0;k<pil.length-1;k++)if(!blocked(pil[k],pil[k+1]))wires.push([pil[k],pil[k+1],37,5]);pil.forEach(p=>{Rb(b,p-2,36,4,GROUND-36,'#C9C4BA');Rb(b,p-5,36,10,3,'#B5AFA3')});Rb(b,0,30,WW,6,'#D8D3C9');Rb(b,0,35,WW,1,'#A8A296')}
  // sidewalk, kerb, road
  Rb(b,0,GROUND,WW,6,'#CFC7B8'); for(let x=0;x<WW;x+=8)Rb(b,x,GROUND,1,6,'#B8AF9E');
  for(let x=0;x<WW;x+=8){Rb(b,x,GROUND+6,4,2,'#2A2A2A');Rb(b,x+4,GROUND+6,4,2,'#F4C430')}
  Rb(b,0,GROUND+8,WW,WH-GROUND-8,'#5E5F6B'); for(let x=2;x<WW;x+=16)Rb(b,x,106,8,1,'#E9E9E9');
  stall(b);
  if(C.night){Rb(b,0,GROUND,WW,WH-GROUND,'rgba(10,12,40,.38)');[60,190,330,470,610].forEach(lx=>{Rb(b,lx,GROUND-48,2,48,'#3A4A6A');Rb(b,lx,GROUND-48,7,1,'#3A4A6A');Rb(b,lx+5,GROUND-47,3,2,'#FFF2B0');fx.push({k:'lamp',x:lx+6,y:GROUND-45})})}
  // only light windows that are still visible after trees, carts and signs are drawn
  const id=b.getImageData(0,0,WW,WH).data; lit=lit.filter(([x,y])=>{const i=((y+1)*WW+x+1)*4,r=id[i],g=id[i+1],c=id[i+2];return (r===46&&g===59&&c===85)||(r===74&&g===30&&c===20)});
}

/* ================= sprites ================= */
const BODY={woman:["..hhhh..",".hhhhhh.",".hssssh.",".hssssh.","..ssss..",".ddkkdd.","skkddkks","skkkkkks","skkkkkks",".kkkkkk.",".kkkkkk.",".kkkkkk."],
 worker:["..hhhh..",".hhhhhh.",".hssssh.","..ssss..","..ssss..",".kkwwkk.","skkwkkbb","skkwkkbb","skkkkkbb",".kkkkkk.",".llllll.",".ll..ll."],
 sari:["..hhhh..",".hhhhhh.",".hssssh.","hhssss..","h.ssss..",".kkbbkk.","skkkbkks","skkkkbks","s.kkkkbs",".kkkkkb.",".kkkkkb.",".kkkkkk."],
 man:["..hhhh..",".hhhhhh.",".hssss..",".ssssss.","..ssss..",".kkkkkk.","skkkkkks","skkkkkks","skkkkkks",".kkkkkk.",".llllll.",".ll..ll."]};
const LEGS={pants:[[".ll..ll.",".ll..ll.",".ll..ll.",".ff..ff."],[".ll...ll",".l....l.","ll....ll","f.....ff"],[".ll..ll.",".ll..ll.",".ll..ll.",".ff..ff."],["ll...ll.",".l....l.","ll....ll","ff.....f"]],
 skirt:[[".kkkkkk.",".kkkkkk.",".bbbbbb.","..ff.ff."],[".kkkkkk.",".kkkkkk.",".bbbbbb.",".ff...ff"],[".kkkkkk.",".kkkkkk.",".bbbbbb.","..ff.ff."],[".kkkkkk.",".kkkkkk.",".bbbbbb.","ff...ff."]]};
const SIT=["..hhhh..",".hhhhhh.",".hssssh.",".hssssh.","..ssss..",".ddkkdd.","skkddkks","skkkkkks",".kkkkkk.",".kkkkkkll","......ll","......ff"];
const AUTO=["...yyyyyyyyyyyyyyy......","..yyyyyyyyyyyyyyyyy.....","..p.............ccp.....","..p.hh...hh.....ccp.....","..p.ss..hss.....ccp.....","..p.kk..sss.....ccpp....","..ggggggggggggggggggg...",".gggggggggggggggggggggw.",".ggggggggggggggggggggggw",".gggggggggggggggggggggg."];
const WHEEL=["..ppp.............ppp...",".ppmpp...........ppmpp..","..ppp.............ppp..."];
const TAXI=[".....yyyyyyyyyy.......","....yccccyccccyy......","...yycccyyccccyyy.....",".kkkkkkkkkkkkkkkkkkkk.","kkkkkkkkkkkkkkkkkkkkkw","kkkkkkkkkkkkkkkkkkkkkk",".kppk..........kppk...","..pp............pp...."];
const CAB=[".....kkkkkkkkkk.......","....kccccckcccckk.....","...kkcccccckccccckk...",".wwwwwwwwwwwwwwwwwwwww","wwwwwwwwwwwwwwwwwwwwwy","wwwwwwwwwwwwwwwwwwwwww",".wppw..........wppw...","..pp............pp...."];
const BUS=["gggggggggggggggggggggggggggggggggggggg..","gccccgccccgccccgccccgccccgccccgcccccg..","gccccgccccgccccgccccgccccgccccgccccccg.","gccccgccccgccccgccccgccccgccccgccccccgg","ggggggggggggggggggggggggggggggggggggggw","rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr","ggggggggggggggggggggggggggggggggggggggg","gggppppggggggggggggggggggggggppppgggggg","...pmmp......................pmmp......","....pp........................pp......."];
const ERICK=["..bbbbbbbbbbbbbb....","..b............b....","..b..hh...hh...b....","..b..ss...ss..cb....","..b..kk...kk..cb....",".gggggggggggggggg...","gggggggggggggggggw..",".ppp.........ppp....",".pmp.........pmp...."];
const CAMEL=["........................hh..","..................hh...hhhh.","..ttttttttttt.....hh...hh....","..t.........t....hhhh..hh....","..ttttttttttt..hhhhhhhhhh....","....ww.........hhhhhhhhhhh...","...wwww.........hhhhhhhhh....","...w..w.........h.h...h.h....","...wwww.........h.h...h.h....","....ww..........h.h...h.h...."];
const BEST=["rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr.","rccccrccccrccccrccccrccccrccccrcccr.","rccccrccccrccccrccccrccccrccccrcccr.","rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr","yyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyy","rccccrccccrccccrccccrccccrccrrrcccrr","rccccrccccrccccrccccrccccrccrkrcccrw","rrrrrrrrrrrrrrrrrrrrrrrrrrrrrkrrrrrr","rrrrpppprrrrrrrrrrrrrrrrrppppprrrrrr","....pmmp.................pmmp.......",".....pp...................pp........"];
const DABBA=["....ww........","....ww........","....ss........","...wwww.......","...wwwwww.....","..ttwww..h....","tttttww..h....","ttttt.ll.h....","ttttt..l.hh...","..ppp...ppp...",".p.k.p.p.k.p..",".p.kkkkkk..p..","..ppp...ppp..."];
const RICK=["..cccccccc............",".c........c...........",".c..hh....c.....hh....",".c..ss....c.....ss....",".c..kk....c....wkkw...",".cccccccccc......k....","..kkkkkkkk.......l....","..k......kkkkkkkkl....",".ppp.....ppp....ppp...","p.k.p...p.k.p..p.k.p..",".ppp.....ppp....ppp..."];
const COW=["hh..............","hhhh............",".hhwwwwwwwwwww..","..wwwbbwwwwwbwt.","..wwbbbwwwwwwwt.","..wwwwwwwwwwww..","..ww.ww..ww.ww..","..ww.ww..ww.ww..","..kk.kk..kk.kk.."];
const P=(h,s,k,o)=>Object.assign({h,s,k,f:'#1E1E1E',l:'#2E3B55',d:'#fff',w:'#fff',b:'#2A1630'},o);
const SKIN=['#8D5524','#C68642','#A86B3C','#6F4524'];
const KURTA=['#9B5DE5','#0B5D5E','#F4A300','#C8175D','#2E86DE','#F2C14E','#3BB273','#E8562A','#fff'];
let people=[], vehicles=[], gang=null, train={x:-100};
function cast(){
  const turban=C.fort, n=C.sea!==undefined?C.sea:WW, sx=C.stall.x;
  people=[];
  // street walkers
  const kinds=['worker','woman','sari','man','worker','woman','man','worker','sari','woman','worker','man'];
  kinds.forEach((t,i)=>{const x=(i*61+30)%n;people.push({t,x,v:(i%2?-1:1)*(8+((i*7)%6)),pal:P(t==='man'&&turban?['#E8562A','#F4A300'][i%2]:'#1A1210',SKIN[i%4],KURTA[(i*3)%9],{d:KURTA[(i*5+2)%9],w:KURTA[(i+4)%9],b:i%2?'#2A1630':'#5B4636',l:i%3?'#2E3B55':'#fff'}),dist:i*3})});
  // vendor at the stall
  people.push({t:'man',x:sx+C._stallW+1,v:0,face:-1,vendor:true,pal:P(turban?'#E8562A':'#1A1210','#8D5524','#F7F1E3',{l:'#0B5D5E'}),dist:0});
  // promenade crowd for Mumbai
  if(C.promenade){
    for(let k=0;k<6;k++)people.push({sit:true,x:C.sea+62+k*64+((k*13)%20),v:0,pal:P('#1A1210',SKIN[k%4],KURTA[(k*2+1)%9],{d:KURTA[(k+3)%9]}),dist:0});
    for(let k=0;k<4;k++)people.push({t:k%2?'worker':'woman',x:C.sea+40+k*110,v:(k%2?-1:1)*(10+k*2),prom:true,pal:P('#1A1210',SKIN[(k+1)%4],KURTA[(k*4+2)%9],{d:'#fff',l:'#fff'}),dist:k*4});
  }
  if(C.gap&&!C.fort){const [a,z]=C.gap;
    if(C.haat){for(let i=0;i<Math.floor((z-a)/37);i++)people.push({t:i%2?'sari':'man',x:a+20+i*37,v:0,pal:P('#1A1210',SKIN[(i+1)%4],KURTA[(i*3+1)%9],{d:KURTA[(i+5)%9]}),dist:0})}
    else{people.push({t:'man',x:a+18,v:0,pal:P('#2A1630','#8D5524','#2E3B55',{l:'#2A1630'}),dist:0});for(let k=0;k<2;k++)people.push({t:k?'worker':'woman',x:a+40+k*20,v:(k?-1:1)*16,range:[a+34,z-8],pal:P('#1A1210',SKIN[(k+2)%4],k?'#E8172D':'#9B5DE5',{d:'#FFFFFF',l:'#2A1630'}),dist:k*5})}}
  // the chai gang: three friends who grab chai/food, then head off together
  gang={state:'walk',x:sx-120,target:sx-28,timer:0,v:14,members:[0,1,2].map(k=>({t:k===1?'worker':'woman',off:k*10,pal:P('#1A1210',SKIN[(k+2)%4],['#C8175D','#0B5D5E','#F4A300'][k],{d:['#F4A300','#fff','#C8175D'][k],w:'#FFD23F',l:k===1?'#2A1630':'#fff'}),sip:k*0.7})),dist:0};
  const [g,y]=C.auto;
  vehicles=[{t:'auto',x:40,y:97,v:22},{t:'auto',x:300,y:97,v:18},{t:'auto',x:500,y:106,v:-20,f:true},{t:'auto',x:180,y:106,v:-26,f:true}].map(a=>({...a,g,yy:y}));
  C.vehicles.forEach((t,k)=>vehicles.push({t,x:120+k*230,y:t==='bus'?96:t==='best'?94:t==='camel'?98:t==='erick'?101:t==='dabba'?96:t==='rick'?96:t==='cow'?98:99,v:t==='cow'?-3:(k%2?-1:1)*(t==='camel'?7:t==='bus'||t==='best'?14:t==='erick'?11:t==='dabba'||t==='rick'?9:28),f:t==='cow'?false:!!(k%2)}));
}

/* ================= render loop ================= */
const cv=$('#street'), ctx=cv.getContext('2d'), S=4;
let VW=200, cam=0, last=performance.now(), T=0, wipe=0, wipeDir=0, pending=null;
const steam=[];
function size(){const r=cv.getBoundingClientRect();VW=Math.min(WW,Math.max(60,Math.round(WH*r.width/Math.max(1,r.height))));cv.width=VW*S;cv.height=WH*S;ctx.imageSmoothingEnabled=false}
function walker(p,x,y,flip){
  const leg=p.v||p.moving?((Math.floor(p.dist/2.5)%4)+4)%4||0:0;
  const body=BODY[p.t]; const sk=p.t==='sari'?LEGS.skirt:LEGS.pants;
  spr(ctx,x,y,body,p.pal,flip); spr(ctx,x,y+12,sk[leg],p.pal,flip);
}
function frame(now){
  const dt=Math.max(0,Math.min(.05,(now-last)/1000)); last=now; if(!RM)T+=dt;
  ctx.setTransform(S,0,0,S,0,0); ctx.imageSmoothingEnabled=false;
  ctx.drawImage(bg,-q(cam),0);
  lit.forEach(([x,y],i)=>{if(((i*7919)%11)<3+((T*0.4+i)%6>5?1:0)){const sx=x-cam;if(sx>-6&&sx<VW)R(ctx,sx,y,3,3,'#FFE07A')}});
  const vis=x=>x-cam>-50&&x-cam<VW+10;
  if(C.sea!==undefined){
    const x0=C.sea, near=GROUND-10, cx0=C.stall.x-2, cx1=C.stall.x+(C._stallW||0)+2, Rs=(c,x,y,w,h,col)=>{const wx=x+cam;if(wx+w>cx0&&wx<cx1&&y>GROUND-50)return;R(c,x,y,w,h,col)};
    // sun glitter on the water, shimmering in place under the sun
    for(let y=51;y<near;y+=2){const w=2+(y-50)*.35;for(let k=-1;k<=1;k++){if(Math.sin(T*3+y*1.7+k*2.1)>.3)Rs(ctx,C.sun[0]-cam+k*w-1,y,Math.max(1,w*.6),1,'rgba(255,214,150,.75)')}}
    // whitecaps that rise and fall where they are, getting bigger closer to shore
    for(let r=0;r<6;r++){const y=53+r*5+r*r*.3,len=14+r*7,a=.3+r*.09;
      for(let k=0;x0+k*len<WW;k++){const bx=x0+k*len+((r*11+k*5)%len)*.5,ph=T*(.9+r*.12)+k*2.3+r*1.1,on=Math.sin(ph)>.15;
        if(on&&vis(bx))Rs(ctx,bx-cam+Math.sin(ph*.5)*1.2,y+Math.cos(ph)*.6,1+r*.6+Math.sin(ph),1,`rgba(232,246,255,${a})`)}}
    // swells roll in towards the promenade and break on the sea wall
    for(let i=0;i<3;i++){const t=((T*.09)+i/3)%1,e=t*t,y=52+e*(near-52),al=Math.min(1,t*2.2)*(t>.92?(1-t)/.08:1);
      for(let x=x0;x<WW;x+=2){const yy=y+Math.sin(x*.21+i*2+T*.8)*(.4+e)+Math.sin(x*.07)*.8;if(vis(x))Rs(ctx,x-cam,yy,2,1+e*.8,`rgba(220,240,250,${.18+.45*e*al})`)}
      if(t>.9){const k=(t-.9)/.1;for(let x=x0+((i*5)%7);x<WW;x+=4){const h=Math.sin(k*Math.PI)*(2+((x*13)%4));if(vis(x)&&h>.3){Rs(ctx,x-cam,near-h,2,h,'rgba(255,255,255,.85)');Rs(ctx,x-cam-1,near-h-1,1,1,'rgba(255,255,255,.6)')}}}}
  }
  if(C.viaduct||C.rapid){if(!RM)train.x+=dt*40;if(train.x>WW+20)train.x=-110;const tc=C.trainCol||(C.viaduct?'#7B3FA0':'#1C6FB8');for(let k=0;k<3;k++){const x=train.x+k*24-cam;R(ctx,x,22,22,8,tc);R(ctx,x+2,24,18,3,C.night?'#FFE7A8':'#E6EEF5');R(ctx,x,29,22,1,'#333')}}
  if(C.night)for(let i=0;i<40;i++){const sx=(i*97)%WW,sy=(i*31)%34+2;if(vis(sx)&&Math.sin(T*2+i*1.7)>-.4)R(ctx,sx-cam,sy,1,1,i%5?'#FFFFFF':'#FFE07A')}
  // birds and kites in the sky
  for(let i=0;i<5;i++){const bx=((T*9+i*7)%(WW+60))-30+((i%2)*5),by=14+i%3*3+Math.sin(T*2+i)*1.5;if(vis(bx)){const up=Math.floor(T*6+i)%2;R(ctx,bx-cam,by,1,1,'#2A1630');R(ctx,bx-cam-1,by-up,1,1,'#2A1630');R(ctx,bx-cam+1,by-up,1,1,'#2A1630')}}
  if(C.kites)C.kites.forEach((kx,i)=>{const x=kx+Math.sin(T*.6+i*2)*6,y=12+i*5+Math.sin(T*.9+i)*3,c=['#C8175D','#F4A300','#2E86DE'][i%3];if(!vis(x))return;const X=x-cam;ctx.strokeStyle='rgba(42,22,48,.5)';ctx.lineWidth=.25;ctx.beginPath();ctx.moveTo(X+1.5,y+4);ctx.quadraticCurveTo(X+6,y+20,X+14+i*4,GROUND-40);ctx.stroke();R(ctx,X+1,y,1,1,c);R(ctx,X,y+1,3,1,c);R(ctx,X-1,y+2,5,1,c);R(ctx,X,y+3,3,1,c);R(ctx,X+1,y+4,1,1,c);R(ctx,X+1,y+1,1,3,'#fff');for(let t=0;t<3;t++)R(ctx,X+1+Math.sin(T*4+t)*.6,y+5+t,1,1,c)});
  // bunting on the wires
  const sx0=C.stall.x-5,sx1=C.stall.x+C._stallW+5;
  wires.forEach(([a,c,y0,sag])=>{for(let x=a+3;x<c-2;x+=5){if(!vis(x)||(x+3>sx0&&x<sx1))continue;const t=(x-a)/(c-a),y=y0+sag*4*t*(1-t)/2+1,sw=Math.sin(T*3+x*.4)*.6,col=['#C8175D','#F4A300','#0B5D5E','#FFFFFF','#3BB273'][(x/5|0)%5];R(ctx,x-cam+sw*.3,y,3,1,col);R(ctx,x-cam+.5+sw*.6,y+1,2,1,col);R(ctx,x-cam+1+sw,y+2,1,1,col)}});
  drawFx();
  for(let i=steam.length-1;i>=0;i--){const s=steam[i];s.y-=dt*6;s.x+=Math.sin(s.y)*.05;s.a-=dt*.6;if(s.a<=0){steam.splice(i,1);continue}R(ctx,s.x-cam,s.y,1,1,`rgba(255,255,255,${s.a})`)}
  // people
  const n=C.sea!==undefined?C.sea:WW;
  people.forEach(p=>{
    if(p.sit){if(vis(p.x)){const bob=Math.sin(T*2+p.x)>.9?-.5:0;spr(ctx,p.x-cam,GROUND-6-12+bob,SIT,p.pal)}return}
    if(p.v&&!RM){p.x+=p.v*dt;p.dist+=Math.abs(p.v)*dt;const lo=p.range?p.range[0]:p.prom?C.sea:-10,hi=p.range?p.range[1]:p.prom?WW+10:n+10;if(p.range){if(p.x>hi||p.x<lo){p.v=-p.v;p.x=Math.max(lo,Math.min(hi,p.x))}}else if(p.x>hi)p.x=lo;if(p.x<lo)p.x=hi}
    if(vis(p.x))walker(p,p.x-cam,GROUND+5-16,p.v<0||p.face<0);
  });
  // the gang: walk in, sip, laugh, walk off together
  const g=gang;
  if(!RM){
    if(g.state==='walk'){g.x+=g.v*dt;g.dist+=g.v*dt;if(g.x>=g.target&&g.target<WW){g.state='sip';g.timer=0}if(g.x>WW+20){g.x=-80;g.target=C.stall.x-28;}}
    else if(g.state==='sip'){g.timer+=dt;if(g.timer>8){g.state='walk';g.target=WW+999}}
  }
  g.members.forEach((m,k)=>{
    const x=g.x+m.off; if(!vis(x))return;
    const walking=g.state==='walk'&&!RM; const pp={t:m.t,pal:m.pal,v:walking?1:0,dist:g.dist+k*1.3};
    const laugh=g.state==='sip'&&Math.sin(T*3+k)>.85?-1:0;
    walker(pp,x-cam,GROUND+5-16+laugh,false);
    if(g.state==='sip'||RM){const up=((T+m.sip)%2.4)<.7; R(ctx,x-cam+(up?5:7),GROUND+5-16+(up?4:8),2,2,'#fff'); if(up)R(ctx,x-cam+5,GROUND+5-16+2,1,1,'rgba(255,255,255,.8)')}
    else if(k===1){R(ctx,x-cam+7,GROUND+5-16+8,2,2,'#fff')}
  });
  // vehicles
  vehicles.forEach(a=>{
    if(!RM){a.x+=a.v*dt;if(a.x>WW+50)a.x=-50;if(a.x<-50)a.x=WW+50}
    if(C.sea!==undefined&&a.t==='camel')return;
    if(!vis(a.x))return; const x=a.x-cam, wf=Math.floor(Math.abs(a.x)/2)%2;
    const wpal={p:'#1E1E1E',m:wf?'#9A9A9A':'#5A5A5A'};
    if(a.t==='auto'){spr(ctx,x,a.y,AUTO,{y:a.yy,g:a.g,p:'#1E1E1E',c:'#BFE3EC',w:'#FFF6C8',h:'#2A1A14',s:'#C68642',k:'#C8175D'},a.f);spr(ctx,x,a.y+10,WHEEL,wpal,a.f)}
    if(a.t==='taxi')spr(ctx,x,a.y,TAXI,{y:'#FFD23F',c:'#BFE3EC',k:'#1E1E1E',w:'#FFF6C8',p:'#111'},a.f);
    if(a.t==='cab')spr(ctx,x,a.y,CAB,{k:'#2A2A2A',c:'#BFE3EC',w:'#F2F2F2',y:'#FFF6C8',p:'#111'},a.f);
    if(a.t==='bus')spr(ctx,x,a.y-4,BUS,{g:'#2E8B57',c:'#CFEAF3',r:'#D23B3B',w:'#FFF6C8',p:'#111',m:wpal.m},a.f);
    if(a.t==='erick')spr(ctx,x,a.y,ERICK,{b:'#2A6E9E',g:'#3E9E6E',h:'#1A1210',s:'#C68642',k:'#F4A300',c:'#BFE3EC',w:'#FFF6C8',p:'#111',m:wpal.m},a.f);
    if(a.t==='best')spr(ctx,x,a.y,BEST,{r:'#D3202A',c:'#CFEAF3',y:'#FFD23F',k:'#7A1016',w:'#FFF6C8',p:'#111',m:wpal.m},a.f);
    if(a.t==='dabba'){const pedal=Math.floor(Math.abs(a.x)/3)%2;spr(ctx,x,a.y-pedal*.25,DABBA,{w:'#FFFFFF',s:'#8D5524',t:'#C9CED6',l:'#2E3B55',h:'#2A2A2A',p:'#1E1E1E',k:'#2A1630'},a.f)}
    if(a.t==='rick')spr(ctx,x,a.y,RICK,{c:'#2E7D4F',h:'#1A1210',s:'#C68642',k:'#C8175D',w:'#F7F1E3',l:'#2E3B55',p:'#1E1E1E'},a.f);
    if(a.t==='cow'){const step=Math.floor(T*2)%2;spr(ctx,x,a.y-step*.25,COW,{h:'#F2EEE6',w:'#F2EEE6',b:'#5B4636',t:'#5B4636',k:'#2A1A14'},a.f)}
    if(C.night&&a.t!=='cow'&&a.t!=='dabba'){const len=a.t==='bus'||a.t==='best'?40:24,hx=a.v>0?x+len:x;ctx.fillStyle='rgba(255,236,150,.3)';ctx.beginPath();if(a.v>0){ctx.moveTo(x+len-2,a.y+5);ctx.lineTo(x+len+22,a.y+2);ctx.lineTo(x+len+22,a.y+11)}else{ctx.moveTo(x+2,a.y+5);ctx.lineTo(x-22,a.y+2);ctx.lineTo(x-22,a.y+11)}ctx.fill()}
    if(a.t==='camel'){const step=Math.floor(T*4)%2;spr(ctx,x,a.y-step*.5,CAMEL,{h:'#C8955A',t:'#8B5A2B',w:'#5B4636'},a.f)}
  });
  // pixel wipe between cities
  if(wipeDir){wipe+=wipeDir*dt*2.6;if(wipe>=1){wipe=1;wipeDir=-1;if(pending){C=CITIES[pending];pending=null;buildBG();cast()}}if(wipe<=0){wipe=0;wipeDir=0}}
  if(wipe>0){ctx.fillStyle='#2A1630';for(let y=0;y<WH;y+=8)for(let x=0;x<VW;x+=8)if(((x*31+y*17)%97)/97<wipe)ctx.fillRect(x,y,8,8)}
  raf=requestAnimationFrame(frame);
}

/* ================= picker + copy ================= */
const h1=$('#h1'), capEl=$('#cap');
let caps=[], capI=-1;
function setCap(i){if(i===capI||!caps[i])return;capI=i;const [,h,tx]=caps[i];capEl.innerHTML='';const bEl=document.createElement('b');bEl.textContent=h;capEl.append(bEl,tx);if(G&&!RM)G.fromTo(capEl,{x:-12,opacity:0},{x:0,opacity:1,duration:.3,ease:'steps(4)'})}
function copyFor(c){
  h1.textContent=`Somewhere in ${c.name} is your next flatmate.`;
  $('#go').textContent=`Find my flatmate in ${c.name}`;
  caps=[[0,`Welcome to ${c.name}`,'Scroll to walk down the street.'],[.22,'The To-Let board',`${c.areas.join(', ')}: rooms near where you work.`],[.44,'Every woman is checked','A phone code and a live selfie before anyone can see her.'],[.64,'The commute',c.commute],[.82,'The food stall',c.food],[.95,'End of the street',c.end]];
  capI=-1;setCap(0);
  const inNcr=NCR.includes(c.key);
  $('#cities').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.c===c.key||(b.dataset.c==='ncr'&&inNcr))));
  $('#ncr').hidden=!inNcr; $('#ncr').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.c===c.key)));
  cv.setAttribute('aria-label',`Pixel-art street in ${c.name}: shops, autos, a ${c.stall.text.toLowerCase()} stall and women heading out together`);
}
$('#cities').innerHTML=TOP.map(k=>`<button data-c="${k}" aria-pressed="false">${k==='ncr'?'Delhi NCR':CITIES[k].name}</button>`).join('');
$('#ncr').innerHTML=NCR.map(k=>`<button data-c="${k}" aria-pressed="false">${CITIES[k].name}</button>`).join('');
let city='mumbai';
function choose(k,instant){
  if(k==='ncr')k='delhi'; if(!CITIES[k])return; city=k;
  try{localStorage.setItem('flatmate-city',k)}catch(e){}
  if(opts.onCity)opts.onCity(k,CITIES[k].name);
  if(location.hash!=='#'+k)history.replaceState(null,'','#'+k);
  copyFor(CITIES[k]);
  if(instant||RM||!C){C=CITIES[k];buildBG();cast()}else{pending=k;wipeDir=1}
}
root.querySelectorAll('.cities').forEach(el=>el.addEventListener('click',e=>{const b=e.target.closest('button');if(b)choose(b.dataset.c)}));
let start=location.hash.slice(1); if(!CITIES[start]){try{start=localStorage.getItem('flatmate-city')}catch(e){start=null}} if(!CITIES[start])start='mumbai';
choose(start,true);
const onHash=()=>{const k=location.hash.slice(1);if(CITIES[k]&&CITIES[k]!==C)choose(k)};addEventListener('hashchange',onHash);
size(); addEventListener('resize',size); let raf=requestAnimationFrame(frame);
let st=null,timer=null;
if(!RM){st=ST.create({trigger:root,start:'top top',end:'+=300%',pin:true,scrub:.8,onUpdate:s=>{cam=s.progress*(WW-VW);let i=0;caps.forEach((c,k)=>{if(s.progress>=c[0])i=k});setCap(i);$('#hint').style.opacity=s.progress>.04?0:1}})}
else{$('#hint').style.display='none';let dir=1;timer=setInterval(()=>{if(RM)return;cam+=dir*.25;if(cam>WW-VW||cam<0)dir*=-1},30)}
return () => {
  cancelAnimationFrame(raf);
  if (st) st.kill();
  if (timer) clearInterval(timer);
  ST.normalizeScroll(false);
  removeEventListener('resize', size);
  removeEventListener('hashchange', onHash);
};
}
