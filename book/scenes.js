let world=new T.Scene(),book=group(world),cam=new T.PerspectiveCamera(31,1,.1,100),renderer,card,folds=[],pages=[],pagePlanes=[],turning=[],leftBlock,rightBlock,lid,bookShadow,snow,hero,letter,notes=[],sparkles=[],animated=[],windows=[],fire,fireplace,hotCocoa,trucky,smoke=[],actors=[],garlands=[],dynamicProps=[],treeGleams=[],fog=[],illuminated=true,flameOn=true;
function cut(p,pts,d,col,x=0,y=0,z=0){let path=new T.Shape(pts.map(q=>new T.Vector2(...q)));return mesh(p,new T.ExtrudeGeometry(path,{depth:d,bevelEnabled:false}),col,x,y,z-d/2)}
function materialFor(name){
if(!paperMaps[name]){
 let im=art[name],pad=7;let bounds={'candy-cane':[0,44,171,376],'cocoa-mug':[0,123,320,297]}[name];if(bounds){let src=im;im=canvas(bounds[2],bounds[3],c=>c.drawImage(src,...bounds,0,0,bounds[2],bounds[3]))}let surf=canvas(im.width+pad*2,im.height+pad*2,c=>{
 for(let i=0;i<14;i++){let a=i*TAU/14;c.drawImage(im,pad+4*cos(a),pad+4*sin(a))}c.globalCompositeOperation='source-in';c.fillStyle='#fffaed';c.fillRect(0,0,im.width+14,im.height+14);c.globalCompositeOperation='source-over';c.drawImage(im,pad,pad)});
 let front=ink(texture(surf),true);front.alphaTest=.385;
 let back=front.clone();back.color.set('#bd956d');paperMaps[name]={front,back,ratio:surf.width/surf.height}}
return paperMaps[name]}
function piece(parent,key,h,x=0,y=0,z=0,rot=0,foot=true){
let p=group(parent,x,y,z),m=materialFor(key),w=h*m.ratio,holder=group(p);holder.rotation.z=rot;holder.rotation.x=-.109;
let obj=flat(holder,0,h/2,0,w,h,m.front);obj.receiveShadow=false;obj.userData.name=key;
let back=flat(holder,0,h/2,-.032,w,h,m.back);back.receiveShadow=false;back.castShadow=false;
if(foot){contact(p,0,0,w*1.23,.177+Math.min(.324,h*.14),.011);let b=box(p,0,.019,-.067,w*.302,.024,.133,'#f6e6c8');b.castShadow=false}
Object.assign(p.userData,{key,h,w,holder,obj});return p}
function stand(n,key,x,z,h,delay=.122,rot=0,yaw=0,foot=true){let q=pop(n,x,z,delay,'',yaw);return piece(q,key,h,0,0,0,rot,foot)}
function sway(obj,speed,amt,seed=0,hop=0){animated.push({obj,speed,amt,seed,hop,x:obj.position.x,y:obj.position.y,z:obj.position.z,base:obj.rotation.z});return obj}
function actor(obj,action){actors.push({obj,action});return obj}
function mobile(n,x,z,y,h,angle=0){let a=pop(n,x,z,.07);stick(a,[0,0,0],[0,y-h*.5,0],.007,'#e4bb8c',5);let q=piece(a,'star',h,0,y-h,0,angle,false);let glowStar=glow(a,0,y-h*.632,.057,h*1.34,.615);sparkles.push(glowStar);sway(q,1.844,.054,x);return a}
function lights(n,x,z,width,h,sag){let q=pop(n,x,z,.038);let last;for(let i=0;i<=30;i++){let u=i/30,xx=(u-.5)*width,yy=h-sag*4*u*(1-u),p=[xx,yy,0];if(last)stick(q,last,p,.014,pine,5);
if(i%2===1){stick(q,p,[xx,yy-.089,0],.012,pine,5);let col=['#f8cb4e','#f67c79','#8ecbca','#fcf0af'][Math.floor(i/2)%4];let bead=mesh(q,new T.SphereGeometry(.061,8,5),lightMat(col),xx,yy-.122,0);bead.scale.y=1.28;
garlands.push(glow(q,xx,yy-.14,.053,.526,.72))}last=p}}
function smokePuffs(parent,x,y,z,sz){let m=paint(144,144,c=>{dot(c,70,71,51,'#fffaf2');dot(c,37,74,29,'#fffaf2');dot(c,96,51,34,'#fffaf2')});for(let i=0;i<5;i++){let a=flat(parent,x,y,z,sz,sz,new T.MeshBasicMaterial({map:m,transparent:true,opacity:.627,depthWrite:false}));a.castShadow=a.receiveShadow=false;smoke.push({a,x,y,z,sz,i})}}
// Cut walls and scenic flats have separate hinges, just like the paper figures.
let hanging=[],archStars=[],roomLights=[],flurries=[],parcelFlap,carTree;
function scenery(n,x,z,w,h,delay,paintFn,yaw=0){
let q=pop(n,x,z,delay,'',yaw);let surface=paint(1100,Math.round(1100*h/w),paintFn);let p=flat(q,0,h/2,0,w,h,ink(surface,true));p.receiveShadow=false;p.castShadow=false;return q}
function horizon(){
for(let side of [-1,1]){let q=scenery(0,2.377*side,-2.684,4.769,3.793,.003,(c,w,h)=>{
c.save();if(side>0){c.translate(w,0);c.scale(-1,1)}
let path=new Path2D('M0 920L0 449 Q20 326 162 296 Q129 195 256 167 Q356 142 425 169 Q454 107 554 124 Q678 126 706 76 Q815 8 1100 17 L1100 920Z');
c.save();c.clip(path);
let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#234762');g.addColorStop(.57,'#517d99');g.addColorStop(1,'#96c2cc');c.fillStyle=g;c.fillRect(0,0,w,h);
let r=rng(side>0?36:43);
for(let i=0;i<162;i++){let x=r()*w,y=r()*h;if(i%12==0)doodle(c,x,y,8+r()*13,.41,'#ffda87',3);else dot(c,x,y,r()*4+1.8,'#fffce9')}
if(side>0){dot(c,755,213,109,'#fdecab');dot(c,706,181,95,'#365977');sparkle(c,667,238,26,'#ffe4a9')}
for(let i=0;i<3;i++){c.beginPath();c.moveTo(0,h);for(let x=0;x<=w+10;x+=10)c.lineTo(x,h*(.579+i*.125)+48*sin(x/156+side*i+.8)+30*cos(x/250));c.lineTo(w,h);c.fillStyle=['#98baca','#c5dce5','#f6f7f1'][i];c.fill()}
c.restore();c.lineWidth=10;c.strokeStyle='#fff9df';c.stroke(path);c.restore();paper(c,w,h,18)});
for(let i=0;i<6;i++){let xx=-1.95+i*.707;archStars.push(glow(q,xx,2.48+sin(i*3.768)*.473,.047,.235,.46))}}
for(let [x,z,h,a]of [[-4.073,-1.831,2.94,.06],[-3.125,-1.842,3.525,-.055],[-.324,-2.03,2.04,.03],[.738,-2.121,1.605,-.07],[2.814,-1.985,2.598,.062],[4.005,-1.904,3.249,-.042]])stand(0,'fir',x,z,h,.066,a,-x*.026,false);
for(let side of [-1,1]){let q=scenery(0,side*2.423,-1.384,4.853,.581,.091,(c,w,h)=>{let r=rng(124);c.beginPath();c.moveTo(0,h);for(let x=0;x<=w+8;x+=8)c.lineTo(x,42+29*sin(x*.011)+r()*3);c.lineTo(w,h);c.fillStyle='#deedf2';c.fill();c.lineWidth=9;c.strokeStyle='#fffdf3';c.stroke();paper(c,w,h,10)})}}
function lanternScene(x,z,h){let p=stand(0,'lamp',x,z,h,.228,0,-x*.047);roomLights.push(glow(p.userData.holder,0,h*.761,.079,.623*h,.81))}
function roomSet(){
for(let side of [-1,1]){
let wall=scenery(1,side*2.304,-2.326,4.623,3.846,.015,(c,w,h)=>{
c.fillStyle='#ffeacd';c.fillRect(0,0,w,h);c.fillStyle='#f5cfb7';
for(let x=0;x<w;x+=58)c.fillRect(x,0,22,h);
for(let y=88;y<h*.77;y+=95)for(let x=46;x<w;x+=116){doodle(c,x,y,10,.1,'#c16d6085',3)}
c.fillStyle='#6a8b75';c.fillRect(0,h*.708,w,h*.3);for(let i=0;i<w;i+=159){c.lineWidth=6;c.strokeStyle='#91a68a';c.strokeRect(i+10,h*.739,137,h*.21);c.strokeStyle='#426c5a';c.strokeRect(i+19,h*.748,119,h*.191)}
for(let y of [h*.697,h*.96,17]){rule(c,0,y,w,y,'#8b4b36',35);rule(c,0,y-7,w,y-7,'#cc8050',11);rule(c,0,y+7,w,y+7,'#a25c39',5)}paper(c,w,h,17)});
box(wall,0,3.806,.023,4.66,.069,.094,'#e7a970');box(wall,0,.088,.033,4.66,.104,.146,'#9b6046');box(wall,side*2.277,1.924,.031,.09,3.833,.113,'#b67b53');
}
let windowP=stand(1,'window',-2.307,-2.043,2.732,.065,0,0,false);windowP.position.y=.574;windowP.userData.holder.rotation.x=0;
let t=piece(windowP.userData.holder,'fir',.974,.342,.243,.086,0,false);t.userData.holder.rotation.x=0;
let inner=piece(windowP.userData.holder,'fir',.675,-.389,.219,.085,.033,false);inner.userData.holder.rotation.x=0;
for(let j=0;j<2;j++)box(windowP.userData.holder,0,.19+j*.071,.124,2.515,.086,.205,j===0?'#8e5339':'#f6e3c7');
let r=rng(258);for(let j=0;j<31;j++){let obj=mesh(windowP.userData.holder,new T.SphereGeometry(.015+r()*.012,5,3),lightMat('#fffdf4'),(r()-.5)*1.615,.55+r()*1.7,.118,false);flurries.push([obj,r()])}
for(let side of [-1,1]){let w=pop(1,side*4.594,-2.276,.073);let a=group(w,side*.144,1.62,.742);a.rotation.y=-side*1.365;
let t=ink(paint(333,720,(c,w,h)=>{c.fillStyle='#f3c6a5';c.fillRect(0,0,w,h);c.fillStyle='#ffe0c6';for(let x=0;x<w;x+=42)c.fillRect(x,0,16,h);c.fillStyle='#5b806a';c.fillRect(0,480,w,240);for(let y of [12,478,707])rule(c,0,y,w,y,'#9a5c39',23);paper(c,w,h,19)}));flat(a,0,0,0,1.526,3.242,t);box(a,side*.766,0,.009,.081,3.257,.09,'#b57051')}
}
function hangAt(n,key,x,z,top,len,h,a=0){let q=pop(n,x,z,.123);let k=group(q,0,top,0);stick(k,[0,0,0],[0,-len-.052,0],.012,'#8a4932',6);let b=piece(k,key,h,0,-h-len,.025,0,false);b.userData.holder.rotation.x=0;hanging.push({k,seed:x+len,rest:a});return b}
function livingTable(){
let q=pop(1,-.608,1.719,.321,'',.051);let slab=cyl(q,0,.439,0,1.414,1.374,.116,'#995130',48);slab.scale.z=.44;let surface=cyl(q,0,.506,0,1.419,1.413,.053,'#eab67c',48);surface.scale.z=.445;
for(let s of [-1,1])for(let j of [-1,1])stick(q,[s*.973,0,j*.275],[s*.861,.455,j*.209],.062,'#834832');
contact(q,0,0,3.44,1.413);
let check=paint(300,300,(c,w,h)=>{c.fillStyle='#fcdfce';c.fillRect(0,0,w,h);for(let i=0;i<w;i+=50){c.fillStyle='#b228286b';c.fillRect(i,0,23,h);c.fillRect(0,i,w,23)}paper(c,w,h,13)});
flat(q,.19,.537,.007,.567,1.241,ink(check),true);flat(q,.19,.359,.632,.567,.364,ink(check));
hotCocoa=piece(q,'cocoa-mug',.796,-.636,.553,.028,.037,false);smokePuffs(hotCocoa.userData.holder,.035,.655,0,.228);
piece(q,'pudding',.692,.483,.551,.086,.019,false)}
function envelopeScene(){
let q=pop(2,2.46,.983,.178,'',-.103);q.rotation.x=-.254;
let envelope=ink(paint(1010,630,(c,w,h)=>{c.fillStyle='#be3c39';c.fillRect(0,0,w,h);fill(c,'M0 0L505 340L1010 0Z','#f3987b','#8e242b',9);fill(c,'M0 630L0 24L493 361L1010 24L1010 630Z','#cd4a44');fill(c,'M0 630L505 281L1010 630Z','#bd2b33','#e99573',5);dashed(c,18,18,w-36,h-36,'#ffcb9f',14);dot(c,504,320,95,'#891627');dot(c,504,315,76,'#b92328');doodle(c,506,317,47,.015,'#ffdaad',2);paper(c,w,h,24)}),true);
parcelFlap=group(q,0,0,.111);flat(parcelFlap,0,1.287,0,4.129,2.574,envelope);
let p=pop(2,2.449,.941,.229,'',-.103);letter=group(p);letter.rotation.x=-.246;
let h=3.485,w=4.421;box(letter,0,h/2,-.068,w+.083,h+.093,.061,'#b53335');box(letter,0,h/2,-.029,w+.03,h+.038,.043,'#edc79e');let a=flat(letter,0,h/2,.004,w,h,ink(letterArt(card),true));a.receiveShadow=false;notes.push(a);actor(letter,'read');contact(p,0,0,5.212,.829);
let stripe=ink(paint(384,82,(c,w,h)=>{c.fillStyle='#f5d7c7';c.fillRect(0,0,w,h);c.fillStyle='#dd5e5e77';for(let i=0;i<w;i+=39)c.fillRect(i,0,18,h);for(let y=0;y<h;y+=41)c.fillRect(0,y,w,20);paper(c,w,h,12)}),true);
flat(letter,.013,h+.017,.027,1.151,.265,stripe).rotation.z=-.036;
}
function vignettes(){
horizon();
let house=stand(0,'cottage',-1.776,-.527,2.981,.121,-.014,.134);actor(house,'light');for(let [x,y]of [[-.249,.29],[.25,.29],[0,.561]])windows.push(glow(house.userData.holder,x*house.userData.w,y*2.981,.067,1.357,.85));
smokePuffs(house.userData.holder,.669,2.906,0,.383);
stand(0,'snowpal',2.264,.004,2.394,.178,.035,-.109);
stand(0,'fence',-3.759,.205,1.022,.208,.006,.239);stand(0,'fence',3.709,.388,1.033,.19,.003,-.326);stand(0,'fence',.595,-.538,.864,.178,.005,.047);
lanternScene(-4.399,.701,2.702);lanternScene(4.208,.863,2.711);
stand(0,'post',-3.263,1.177,1.488,.252,.006,.236);
sway(actor(stand(0,'tux',.409,.966,1.595,.31,-.024,-.071),'hop'),1.89,.042,1);
sway(stand(0,'elf',3.155,1.023,1.776,.331,-.034,-.159),2.1,.062);
stand(0,'gift-stack',3.763,1.625,.664,.299,-.042,-.18);
let car=pop(0,0,2.04,.277,'road');trucky=piece(car,'pickup',1.053,0,0,0,0,true);carTree=piece(trucky,'fir',1.097,.42,.47,-.128,.118,false);actor(trucky,'drive');
roomSet();lights(1,0,-1.683,9.095,3.871,.525);
let q=stand(1,'hearth',2.437,-.573,2.838,.119,.001,-.144);fireplace=actor(q,'fire');fire=glow(q.userData.holder,0,.818,.106,2.389,.987);
piece(q.userData.holder,'wreath',1.079,.023,2.552,.052,-.013,false);
let chair=stand(1,'chair',-2.694,-.066,2.009,.169,.016,.141);let kitten=piece(chair.userData.holder,'tabby',1.512,.264,.616,.202,-.031,false);sway(actor(kitten,'hop'),1.956,.054,.121,.044);
stand(1,'fir',-.375,-1.207,3.254,.092,.015,.071);stand(1,'gift-stack',-.594,.054,.727,.216,-.056,-.079);
sway(actor(stand(1,'biscuit',1.198,1.034,1.195,.256,-.092,.088),'hop'),3.01,.098,.287,.081);stand(1,'candle',4.025,.824,1.398,.324,-.043,-.213);stand(1,'gift-flat',3.174,1.838,.524,.335,-.063,-.127);
stand(1,'gift-frosted',-3.955,1.617,.889,.319,-.054,.127);
sway(actor(stand(1,'tux',2.356,1.613,1.29,.317,.079,-.06),'hop'),2.513,.036,1);
livingTable();
hangAt(1,'sock',-4.195,-1.477,3.779,.455,1.267,-.017);hangAt(1,'peach',-3.371,-1.312,3.651,.304,.708,.044);hangAt(1,'sun',.46,-1.396,3.411,.32,.667,.029);hangAt(1,'rose',3.398,-1.168,3.628,.358,.717,-.004);hangAt(1,'mint',4.273,-1.27,3.762,.746,.893,.008);
hero=stand(2,'fir',-2.17,-.353,4.863,.096,.002,.079);let g=hero.userData.holder;
for(let [x,y] of [[.054,.953],[-.114,.346],[.127,.673],[-.244,.535],[.049,.489],[-.303,.254],[.19,.212],[.017,.158],[.255,.364],[-.136,.583],[.009,.797],[.298,.155]])treeGleams.push(glow(g,x*hero.userData.w,y*4.863,.076,y>.9?1.52:.516,.85));
actor(hero,'spark');envelopeScene();

sway(actor(stand(2,'tabby',-.936,1.554,1.59,.339,-.038,-.092),'hop'),2,.054);
stand(2,'gift-cube',-3.914,1.74,.782,.296,.052,.16);stand(2,'gift-flat',-2.162,1.972,.533,.326,-.067,.131);stand(2,'gift-stack',-2.899,1.092,1.408,.236,.032,.041);
stand(2,'candle',4.283,1.729,1.211,.413,.015,-.152);stand(2,'gift-frosted',.401,2.155,.697,.384,-.11,.124);
stand(2,'candy-cane',-4.207,.851,1.735,.198,.187,.153);
archMobile();updatePersonal()}


function updatePersonal(){
let config=studio.state();card={...config,road:true};let mat=notes[0].material;mat.map.dispose();mat.map=letterArt(card);mat.needsUpdate=true;
for(let o of dynamicProps)o.removeFromParent();dynamicProps=[];
let root=hero.userData.holder;
for(let [i,d] of config.elements.entries()){if(!art[d.assetId])continue;
let {ratio}=materialFor(d.assetId),h=Math.min(2.408,4.373*d.size/100/ratio),x=(d.x-50)*.04373,y=(85.6-d.y)*.05744;
let holder=group(root,x,clamp(y,.127+h/2,4.323),.099+i*.009);
let pieceObj=piece(holder,d.assetId,h,0,-h/2,0,0,false);pieceObj.userData.holder.rotation.x=0;holder.rotation.z=-d.rotation*PI/180;
dynamicProps.push(holder)}}
let hopAt=-10,sparkAt=-10,driveAt=-10;
function animatePaintings(v,A){moveProps(v,A);
for(let [i,b]of windows.entries())b.material.opacity=illuminated?ease(v,3.183+i*.19,3.64+i*.19)*(.839+.127*cos(A*3+i)):0;
for(let [i,b]of garlands.entries())b.material.opacity=.566+.38*sin(A*3+i*1.1);
for(let [i,b]of sparkles.entries())b.material.opacity=.366+.224*sin(A*2+i);
fire.material.opacity=flameOn?.793+.159*sin(A*8)+.087*sin(A*15):0;
for(let o of animated){let d=A-hopAt;o.obj.rotation.z=o.base+o.amt*sin(A*o.speed+o.seed);o.obj.position.y=o.y+o.hop*Math.abs(sin(A*o.speed+o.seed))+(d>0&&d<.66?.265*sin(PI*d/.66):0)}
let u=driveAt>0&&A-driveAt<3.3?(A-driveAt)/3.3:ease(v,3.048,6.891);
trucky.position.x=2.895-u*5.694;trucky.position.z=.107-.014*trucky.position.x**2;trucky.rotation.z=.016*sin(u*53);trucky.rotation.y=.042*trucky.position.x;
for(let o of smoke){let a=(A*.645+o.i/5)%1;o.a.material.opacity=.639*sin(PI*a);o.a.position.set(o.x+.296*a+.102*sin(a*6.28),o.y+a*(o.sz*1.59+.34),o.z+.04);o.a.scale.setScalar(o.sz*(.335+a))}
for(let [i,l]of treeGleams.entries())l.material.opacity=clamp(.593+.352*sin(4.123*A+i*1.781)+(A-sparkAt<1?.44:0))*ease(v,16.678,17.273);
for(let [i,o]of dynamicProps.entries()){let start=16.968+i/Math.max(1,dynamicProps.length)*1.676,z=ease(v,start,start+.536);o.scale.setScalar(.001+z+.143*sin(z*PI));o.visible=z>.005}
}
async function boot(el){await getArt();card={...studio.state(),road:true};setupView(el)}

let fringe=[];
function archMobile(){world.add(cam);
for(let [i,[key,x,h,drop]]of [['ribbon',-.78,.25,.21],['peach',-.921,.232,.499],['rose',.78,.222,.259],['mint',.915,.289,.324],['sun',-.625,.169,.118],['star',.565,.168,.151]].entries()){
let q=group(cam);let wire=stick(q,[0,0,0],[0,-drop-.063,0],.0031,lightMat(['#edc68c','#ffeecd','#e89387','#ffdbac'][i%4]),6);wire.castShadow=false;
let m=materialFor(key),b=flat(q,0,-drop-h/2,0,h*m.ratio,h,m.front);b.castShadow=false;b.receiveShadow=false;fringe.push({i,q,x,h,drop})}}
function moveProps(v,A){
let a=ease(v,16.777,18.128);letter.scale.x=.834+.166*a;letter.scale.y=.38+.62*a;letter.position.y=.09*sin(a*PI);parcelFlap.rotation.x=1.35*a;parcelFlap.scale.y=1-.514*a;parcelFlap.position.z=.109+.013*a;
for(let [j,g] of archStars.entries())g.material.opacity=.376+.337*sin(A*2.175+j);
for(let [j,g] of roomLights.entries())g.material.opacity=.779+.121*sin(A*2+j);
for(let {k,seed,rest} of hanging)k.rotation.z=rest+.061*sin(A*2.213+seed*2.02);
for(let [o,seed]of flurries)o.position.y=.254+((seed+15-A*(.172+seed*.036))%1)*2.147;
let d=6.5,half=d*Math.tan(cam.fov*PI/360),aspect=cam.aspect;
let appear=1-ease(v,.8,1.782)+ease(v,15.779,16.818)-.09*ease(v,20,23.765);
for(let o of fringe){let gain=clamp(appear*1.26-o.i*.047);o.q.visible=gain>0;if(!o.q.visible)continue;
let cap=aspect<1.08?.475:1;let narrowUI=!offscreen&&!capturing&&aspect<.8;if(narrowUI&&o.i>=4){o.q.visible=false;continue}let frac=aspect<1.1&&v<2?.617:1;let scale=half*cap*frac;let y=half+scale*(1-gain)*1.01;
let u=o.x;if(narrowUI){u=[-.68,-.881,.665,.878][o.i];y-=half*(v<2?.136:.115);scale=half*.379;y+=half*(1-gain)*.126;let ext=.393;o.q.children[0].scale.y=1+ext/(o.drop+.063);o.q.children[0].position.y=(ext-o.drop-.063)*.5}else {o.q.children[0].scale.y=1;o.q.children[0].position.y=(-o.drop-.063)*.5}o.q.position.set(u*half*aspect,y,-d);o.q.rotation.z=.053*sin(1.65*A+o.i*2.64)+.031*sin(A*2.648+o.x);o.q.scale.setScalar(scale)}
}

