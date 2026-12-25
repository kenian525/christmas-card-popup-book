// Artwork stays in the original sRGB colour space. The paper edge is its own layer.
const art={},paperMaps={},paintRed='#af302b',pine='#314c3e',blue='#82b3d7',blush='#ef8498',gold='#e9ae3e';
const chinese='"Liansheng Lingguangti",KaiTi,STKaiti,cursive',hand='"Segoe Script","Liansheng Lingguangti",cursive';
const extras=[
['cottage','红房子',52,61,21,0, 41,56,466,431],['grove','小松林',50,70,22,0,535,16,478,485],['snowpal','围巾雪人',78,57,16,4,1078,20,395,492],
['hearth','暖暖壁炉',52,65,25,0,22,550,512,444],['wreath','圣诞花环',45,47,18,-7,552,522,453,487],['biscuit','姜饼人',27,52,12,6,1082,539,395,459],
['tabby','毛衣小橘',53,69,17,-4,111,51,369,443],['fircat','圣诞树猫',78,64,18,3,570,8,398,489],['tux','星星眼镜猫',70,67,18,3,1037,23,422,476],
['pudding','圣诞布丁',76,68,16,2,45,589,455,399],['sock','条纹袜',24,42,9,8,622,516,263,502],['candle','冬青烛台',27,63,16,-6,1085,539,351,478],
null,['ribbon','蝴蝶结彩球',25,38,11,-9,582,10,375,488],['rose','冬青粉球',65,53,11,6,1100,45,350,441],
['mint','薄荷绿吊饰',76,58,9,4,140,528,264,487],['sun','复古金球',57,45,13,2,558,565,401,432],['peach','蜜桃水晶',35,54,9,-6,1154,517,242,497],
['fence','雪篱笆',45,77,21,0,10,146,489,307],['lamp','路灯',77,61,9,0,665,6,194,501],['pickup','复古小卡车',40,69,22,0,1030,133,498,283],
['chair','格纹沙发',70,66,18,-3,11,564,467,445],['window','月光窗',50,44,20,0,521,533,492,478],['post','圣诞邮筒',20,67,12,0,1112,516,331,505]];
function readPic(url){return new Promise((ok,no)=>{let im=new Image;im.onload=()=>ok(im);im.onerror=()=>no(Error('图片载入失败'));im.src=url})}
async function fonts(text){await Promise.allSettled([document.fonts.load('650 90px "Liansheng Lingguangti"',text+'雪落小屋炉火正暖圣诞快乐诞诞的就会顺顺的冬日来信圣诞小夜曲平安夜有你在一起'),document.fonts.load('650 110px "Liansheng Lingguangti"','Merry Christmas For you')])}
async function getArt(){
let [trees,cats,tree,pattern,ornaments,room]=await Promise.all(['illustrations.webp','cats.webp','../assets/backgrounds/tree-card.webp','../assets/backgrounds/christmas-pattern.webp','ornaments.webp','room.webp'].map(readPic));
art.pattern=pattern;await Promise.all(studio.assets.map(async a=>art[a.id]=await readPic(a.src)));
let add=extras.flatMap((entry,idx)=>{if(!entry)return [];let [id,name,x,y,size,rotation,u,v,w,h]=entry;let im=[trees,cats,ornaments,room][Math.floor(idx/6)];let cell=canvas(w,h,c=>c.drawImage(im,u,v,w,h,0,0,w,h));art[id]=cell;return {id,name,pose:{x,y,size,rotation},src:cell.toDataURL('image/png')}});
// Use the site's actual tree, retaining the star, brushwork and red baubles. Only the white paper is keyed out in the material.
art.fir=canvas(800,1004,c=>{c.drawImage(tree,60,26,800,1004,0,0,800,1004);let pixels=c.getImageData(0,0,800,1004),d=pixels.data;for(let i=0;i<d.length;i+=4)d[i+3]=255*clamp((248-Math.min(d[i],d[i+1],d[i+2]))/18);c.putImageData(pixels,0,0)});
// Build the truck using the exact same tree texture as the pop-up.
art['tree-truck']=canvas(650,498,c=>{pic(c,'fir',463,172,263,.126);pic(c,'pickup',325,313,630)});
for(let asset of [...studio.assets,...add])if(asset.id==='tree-truck')asset.src=art[asset.id].toDataURL();
delete art.grove;delete art.fircat;
studio.expand(add.filter(a=>!['grove','fircat','pickup'].includes(a.id)).concat([{id:'fir',name:'圣诞树',pose:{x:60,y:65,size:20,rotation:0},src:art.fir.toDataURL()}]));
await fonts(studio.state().text.content+'下雪啦去接圣诞树烤烤火喝杯热可可给特别的你');studio.init()}
function pic(c,key,x,y,w,r=0){let im=art[key],h=im.height*w/im.width;at(c,x,y,r,1,()=>c.drawImage(im,-w/2,-h/2,w,h))}
function doodle(c,x,y,r,a,col,k=0){
at(c,x,y,a,r,()=>{if(k===0){fill(c,'M-.31 -.18 L-.07 -.99 L.21 -.2 L.87 -.32 L.39 .17 L.64 .78 L.02 .4 L-.53 .91 L-.43 .22 L-.95 -.08Z',null,col,.13)}
else if(k===1)fill(c,'M-.64 -.68C-.14 -1.3 .38 -.6 -.13 -.1C-.45 .22 -.9 -.09 -.46 -.46Q.25 -.92 .67 .85',null,col,.23);
else if(k===2)fill(c,'M0 .86C-1.7 -.33 -.76 -1.31 .01 -.49C1.02 -1.48 1.41 -.38 0 .86',col);
else if(k===3){for(let i=0;i<4;i++){c.rotate(PI/4);rule(c,0,-1,.03,1,col,.163)}}else dot(c,0,0,.69,col,.8)})}
function confetti(c,w,h,count,seed,filt=()=>true){let r=rng(seed),cs=[paintRed,pine,blue,blush,gold];for(let i=0;i<count;i++){let x=(.037+.927*r())*w,y=(.043+.893*r())*h;if(!filt(x,y))continue;doodle(c,x,y,(.004+r()*.011)*w,r()*2,cs[Math.floor(r()*cs.length)],i%9>3?4:i%4)}}
function dashed(c,x,y,w,h,col,rad=19){c.strokeStyle=col;c.lineWidth=3.3;c.setLineDash([10,13]);c.beginPath();c.roundRect(x,y,w,h,rad);c.stroke();c.setLineDash([])}
function backdrop(n){let w=1536,h=Math.min(2350,Math.round(w*screenH/screenW));return paint(w,h,(c,w,h)=>{let im=art.pattern;
 c.fillStyle='#701819';c.fillRect(0,0,w,h);let rw=Math.min(w,Math.max(w*.52,h*.633)),rh=rw*im.height/im.width;
 let R=rng(916);c.save();c.globalAlpha=.23;for(let j=0;j<h/154+1;j++)for(let i=0;i<w/175+1;i++){let x=(i+.5*(j%2))*171+18*R(),y=45+j*148,u=(i+3*j)%6;if(u===1||u===5){flake(c,x,y,26+R()*13,'#fff6dd');continue}let k=['rose','sun','wreath','ribbon','fir','peach'][u];c.globalAlpha=.157;pic(c,k,x,y,54+R()*26,(R()-.5)*.6);c.globalAlpha=.22}
c.restore();for(let i=0;i<465;i++){let x=R()*w,y=R()*h;if(i%9===0)sparkle(c,x,y,3+R()*7,'#ffefc07a');else dot(c,x,y,1+R()*1.9,'#fff1d280')}
 c.fillStyle=({ivory:'#60101450',sage:'#154b3af2',berry:'#981b3588'})[n]||'#72171755';c.fillRect(0,0,w,h);let g=c.createRadialGradient(w*.5,h*.455,0,w*.5,h*.45,Math.max(w,h)*.677);g.addColorStop(0,'#f4938e42');g.addColorStop(1,'#2e040b6e');c.fillStyle=g;c.fillRect(0,0,w,h);paper(c,w,h,7)})}
function coverArt(){return paint(1170,1404,(c,w,h)=>{
 c.fillStyle='#fff9ec';c.fillRect(0,0,w,h);c.fillStyle='#b3292a';c.fillRect(0,0,75,h);c.fillStyle='#b82c2c';c.fillRect(w-13,0,13,h);c.fillRect(0,0,w,12);c.fillRect(0,h-12,w,12);
 loopEdge(c,121,58,984,1283,23,'#c57c50');let g=c.createLinearGradient(7,0,95,0);['#69121a77','#ffa58b66','#520c1a44','#47100b22','#fff9ec00'].forEach((k,i)=>g.addColorStop(i/4,k));c.fillStyle=g;c.fillRect(0,0,98,h);
 confetti(c,w,h,132,124,(x,y)=>x>145&&x<1086&&y<1326&&y>63&&!(y>190&&y<627&&x>215&&x<987));
 pic(c,'wreath',618,184,197,-.099);pic(c,'ribbon',269,185,160,-.147);pic(c,'mint',953,193,106,.128);
 at(c,612,0,-.043,1,()=>{txt(c,'Merry',-35,421,'bold 168px '+hand,paintRed);txt(c,'Christmas',-11,597,'bold 167px '+hand,paintRed)});
 pic(c,'fir',603,925,455,-.026);pic(c,'tabby',340,1000,245,-.064);pic(c,'tux',884,983,290,.044);pic(c,'gift-stack',594,1129,139,.098);
 doodle(c,351,733,37,-.23,paintRed,2);doodle(c,856,723,38,.21,gold,0);
 txt(c,'圣 诞 快 乐',613,1280,'650 80px '+chinese,paintRed);doodle(c,317,1251,23,0,pine,3);doodle(c,914,1251,23,0,pine,3);
 paper(c,w,h,15)})}
function pageArt(n,side){return paint(900,1080,(c,w,h)=>{let left=side<0,r=rng(62+n+side);
c.fillStyle=['#fffaf0','#fff8eb','#fffbef'][n];c.fillRect(0,0,w,h);
let colors=['#dae9ee','#f5cccb','#f0dfce'],tint=colors[n];c.save();c.translate(left?0:-w,0);
function wash(x,y,a,b,col){at(c,x,y,0,1,()=>{let rr=rng(31+n);c.beginPath();for(let j=0;j<101;j++){let ang=j*TAU/100,m=1+.019*cos(ang*8)+.015*sin(ang*5)+.018*rr();c.lineTo(a*cos(ang)*m,b*sin(ang)*m)}c.fillStyle=col;c.fill()})}
if(n===0){wash(890,484,809,386,'#e1eef0');wash(910,392,739,326,'#d1e7ee');wash(743,514,611,278,'#f2f7f5');wash(1300,642,379,153,'#eaf2f1');
for(let i=0;i<280;i++)dot(c,r()*w*2,r()*771,r()*6,'#fffdf6');
for(let k of [-1,1]){c.beginPath();c.moveTo(122,665+k*35);c.bezierCurveTo(646,827+k*35,1220,840+k*35,1673,620+k*35);c.setLineDash([9,12]);c.strokeStyle='#98b2b588';c.lineWidth=5;c.stroke();c.setLineDash([])}}
else if(n===1){c.save();c.beginPath();c.roundRect(72,70,1656,841,41);c.clip();c.fillStyle='#dfae7c';c.fillRect(0,0,1800,950);for(let j=0;j<20;j++){c.fillStyle=['#e8bf94','#e4b083','#eac9a0','#dfab7a'][j%4];c.fillRect(0,j*50,1800,48);for(let l=0;l<6;l++){let x=l*411-(j%3)*129;rule(c,x,j*50,x,49+j*50,'#bc8a60',2);rule(c,x+8,j*50+4,x+383,j*50+4,'#ffe9bd69',2)}}c.restore();wash(931,635,723,279,'#944038');wash(932,634,690,253,'#f7d7d4');wash(932,634,657,229,'#fce8dd');
for(let i=0;i<22;i++)for(let j=0;j<9;j++){let x=i*62+274,y=271+62*j;if(((x-940)/650)**2+((y-634)/221)**2<1)dot(c,x,y,7,'#e4a39c7a')}}
else{wash(451,637,381,230,'#e5ecdc');wash(1329,673,352,184,'#fbe0d9')}
c.restore();confetti(c,w,h,43,538+n*7+side,(x,y)=>y<938&&x>87&&x<w-75);let X=left?42:w-42;
c.strokeStyle='#be6156ab';c.lineWidth=2;c.setLineDash([8,11]);c.beginPath();c.moveTo(left?w:0,43);c.lineTo(X,43);c.lineTo(X,1034);c.lineTo(left?w:0,1034);c.stroke();c.setLineDash([]);
let words=[['下雪啦','去接圣诞树'],['烤烤火','喝杯热可可'],['圣诞快乐','给特别的你']][n][left?0:1];
let xx=left?103:795;txt(c,words,xx,990,'650 45px '+chinese,paintRed,left?'left':'right');doodle(c,left?73:828,971,13,.13,paintRed,2);
let sh=c.createLinearGradient(left?w:0,0,left?w-101:101,0);sh.addColorStop(0,'#7139175d');sh.addColorStop(.27,'#9d674429');sh.addColorStop(1,'#9d674400');c.fillStyle=sh;c.fillRect(0,0,w,h);paper(c,w,h,14)})}
function letterArt(config){let msg=config.text;return paint(1250,985,(c,w,h)=>{let col={berry:'#9d2530',forest:'#20523f',gold:'#ad711b'}[msg.color];c.fillStyle={ivory:'#fffaf0',sage:'#e7efe4',berry:'#ffddd8'}[config.theme];c.fillRect(0,0,w,h);loopEdge(c,42,42,w-84,h-84,20,'#c78346');confetti(c,w,h,55,630,(x,y)=>x>60&&x<w-60&&y>60&&y<h-60&&(x<133||x>w-135||y<106||y>853));
txt(c,'Merry Christmas',w/2,238,'bold 109px '+hand,paintRed);
doodle(c,625,306,24,0,paintRed,2);for(let k of [-1,1]){rule(c,625+k*57,305,625+k*246,305,'#dca157',4);doodle(c,625+k*266,305,13,.22,gold,3)}
let lines=[],fs=clamp(msg.size*21,80,143),cw=1060,limit=450,body=msg.content.trim()||'圣诞快乐';
body=body.replace(/\n{3,}/g,'\n\n');let paras=body.split('\n');if(paras.length>7)paras=[paras.filter(Boolean).join(' ')];
for(;fs>23;fs-=2){c.font='650 '+fs+'px '+chinese;lines=[];for(let para of paras){let line='';for(let v of para){if(c.measureText(line+v).width>cw){lines.push(line);line=''}line+=v}lines.push(line)}if(lines.length*fs*1.35<=limit&&!(lines.length>paras.length&&lines.some(l=>l.length<=2)&&fs>67))break}
let left=msg.align==='left',wid=Math.max(...lines.map(l=>c.measureText(l).width)),x=left?(w-wid)*.5:w*.5;
lines.forEach((v,i)=>txt(c,v,x,562+(i-(lines.length-1)*.5)*fs*1.35+fs*.36,'650 '+fs+'px '+chinese,col,left?'left':'center'));
if(body==="小小的树，\n小小安静的圣诞树。\n你这么小， 你更像一朵花。")littleFlower(c,625,839,.98,0);else pic(c,'ribbon',625,837,124,-.02);doodle(c,482,867,21,.51,pine,3);doodle(c,766,867,23,.26,gold,0);paper(c,w,h,11)})}


function loopEdge(c,x,y,w,h,s,col){c.save();c.translate(x,y);c.strokeStyle=col;c.lineWidth=3.1;
for(let len of [w,h,w,h]){let n=Math.round(len/(s*1.54)),step=len/n;c.beginPath();c.moveTo(0,0);for(let i=0;i<n;i++){let px=i*step;c.bezierCurveTo(px+step*1.44,-s*1.12,px+step*1.4,s*1.15,px+step*.48,s*.29);c.quadraticCurveTo(px-.21*step,-s*.44,px+step,0)}c.stroke();c.translate(len,0);c.rotate(PI/2)}c.restore()}

function littleFlower(c,x,y,sc,phase){at(c,x,y,-.093+sin(phase*3)*.08,sc,()=>{
 fill(c,'M-1 -9 Q7 28 -6 61',null,'#366344',6);
 fill(c,'M2 45 Q-47 46 -50 13 Q-6 12 2 45M1 34 Q9 3 53 5 Q43 42 1 34','#457557');
 for(let j=0;j<6;j++)at(c,0,-10,j*PI/3,1,()=>fill(c,'M0 0 Q-38 -46 -7 -48 C15 -56 22 -30 0 0',j%2?'#ce4a43':'#e1564d'));
 dot(c,0,-10,13,'#f6bf42');dot(c,-4,-15,4,'#ffdb7a')
})}
