// Hand-painted paper patterns, bookbinding and hand-cut characters.
const TAU=Math.PI*2,PI=Math.PI, sin=Math.sin,cos=Math.cos,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,k)=>a+(b-a)*k,
smooth=x=>(x=clamp(x),x*x*(3-2*x)),ease=(t,a,b)=>smooth((t-a)/(b-a));
function rng(seed=1){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function canvas(w,h,fn){let cv=document.createElement('canvas');cv.width=w;cv.height=h;let c=cv.getContext('2d');c.lineJoin=c.lineCap='round';fn(c,w,h);return cv}
function texture(im){let m=new THREE.CanvasTexture(im);m.colorSpace=THREE.SRGBColorSpace;m.anisotropy=3;return m}
function paint(w,h,f){return texture(canvas(w,h,f))}
function paper(c,w,h,amt=9){let r=rng(34),d=c.getImageData(0,0,w,h);for(let i=0;i<d.data.length;i+=4){let n=(r()+r()+r()-1.5)*amt;for(let k=0;k<3;k++)d.data[i+k]+=n}c.putImageData(d,0,0);c.save();c.globalAlpha=.09;for(let i=0;i<w*h/280;i++){c.fillStyle=r()>.5?'#9a6331':'#fff';c.fillRect(r()*w,r()*h,1+r()*3,.8)}c.restore()}
function fill(c,d,col,s,w=2){let p=new Path2D(d);if(col){c.fillStyle=col;c.fill(p)}if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke(p)}}
function dot(c,x,y,r,color,ry=r){c.beginPath();c.ellipse(x,y,r,ry,0,0,TAU);c.fillStyle=color;c.fill()}
function at(c,x,y,a,size,fn){c.save();c.translate(x,y);c.rotate(a);c.scale(size,size);fn();c.restore()}
function txt(c,t,x,y,f,col,align='center'){c.textAlign=align;c.fillStyle=col;c.font=f;c.fillText(t,x,y)}
function rule(c,x,y,X,Y,col,w=2){c.beginPath();c.strokeStyle=col;c.lineWidth=w;c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
function sparkle(c,x,y,r,color){at(c,x,y,0,r,()=>fill(c,'M0 -1 Q.09 -.08 .72 0 Q.09 .08 0 1 Q-.09 .08 -.72 0 Q-.09 -.08 0 -1',color))}
function flake(c,x,y,r,col){at(c,x,y,0,r/30,()=>{for(let i=0;i<6;i++){c.rotate(PI/3);fill(c,'M0 0V-29M-7 -24L0 -17L7 -24M-6 -13L0 -8L6 -13',null,col,2.2)}})}
const T=THREE, V=(x,y,z)=>new T.Vector3(x,y,z);
const C={milk:'#fff9e5',snow:'#fffdf1',ruby:'#b82032',red:'#dc3833',pine:'#124f45',green:'#28785a',ever:'#173c39',mint:'#63a380',gold:'#e6a63c',yolk:'#ffda77',ink:'#19323a',wood:'#78422c',brown:'#42292a',cream:'#ffdfa0',coral:'#ed7950'};
let materials=new Map(),cube=new T.BoxGeometry(),ballGeo=new T.IcosahedronGeometry(1,0),plane=new T.PlaneGeometry(1,1),geos=new Map();
function group(parent,x=0,y=0,z=0){let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
function mat(k){if(typeof k!=='string')return k;if(!materials.has(k))materials.set(k,new T.MeshLambertMaterial({color:k,flatShading:true}));return materials.get(k)}
const lightMat=col=>new T.MeshBasicMaterial({color:col});
function ink(map,flat=false){let M=flat?T.MeshBasicMaterial:T.MeshLambertMaterial;return new M({map,side:T.DoubleSide,alphaTest:.45})}
function mesh(p,geo,m,x,y,z,cast=true){let o=new T.Mesh(geo,mat(m));o.position.set(x,y,z);p.add(o);o.castShadow=cast;o.receiveShadow=true;return o}
function box(p,x,y,z,w,h,d,m,cast=true){let o=mesh(p,cube,m,x,y,z,cast);o.scale.set(w,h,d);return o}
function flat(p,x,y,z,w,h,m,horiz=false){let o=mesh(p,plane,m,x,y,z,!horiz);o.scale.set(w,h,1);if(horiz)o.rotation.x=-PI/2;return o}
function cyl(p,x,y,z,t,b,h,col,n=8){let k=[t,b,h,n].join(':');if(!geos.has(k))geos.set(k,new T.CylinderGeometry(t,b,h,n,1,false));return mesh(p,geos.get(k),col,x,y,z)}
function stick(p,a,b,r,m,n=7){a=V(...a);b=V(...b);let u=b.clone().sub(a),q=a.clone().lerp(b,.5);let o=cyl(p,q.x,q.y,q.z,r,r,u.length(),m,n);o.quaternion.setFromUnitVectors(V(0,1,0),u.normalize());return o}
function shadeMap(){return paint(128,128,(c,w)=>{let g=c.createRadialGradient(64,64,0,64,64,64);for(let [u,a]of [[0,.8],[.45,.45],[1,0]])g.addColorStop(u,'rgba(62,37,25,'+a+')');c.fillStyle=g;c.fillRect(0,0,w,w)})}
const soft=shadeMap(),shadeMat=new T.MeshBasicMaterial({map:soft,transparent:true,opacity:.53,depthWrite:false});
function contact(p,x,z,w,d=w*.6,y=.019){let o=flat(p,x,y,z,w,d,shadeMat,true);o.receiveShadow=false;return o}
const bloom=paint(128,128,(c,w)=>{let g=c.createRadialGradient(64,64,0,64,64,64);['#ffffff','#ffefb7a1','#ffb0404d','#ff9a1714','#ff8e0600'].forEach((v,i)=>g.addColorStop([0,.1,.25,.55,1][i],v));c.fillStyle=g;c.fillRect(0,0,w,w)});
function glow(p,x,y,z,s,opacity=.77){let m=new T.SpriteMaterial({map:bloom,color:0xffeac1,depthWrite:false,blending:T.AdditiveBlending,transparent:true,opacity});let o=new T.Sprite(m);p.add(o);o.position.set(x,y,z);o.scale.setScalar(s);return o}
let W=5.24,D=6.28,current=0,mouseX=0,mouseY=0;
function pop(n,x,z,delay=.1,feature='',angle=0,sign=1){
 let root=group(pages[n],x,.01,z),q=group(root);q.rotation.y=angle;
 folds.push({n,root,q,x,z,delay,feature,sign});return q}
function sceneBook(){const edgeTex=paint(800,90,(c,w,h)=>{let r=rng(84);for(let i=0;i<h;i++){c.fillStyle=['#e8c797','#fff5d2','#f2dab4','#d9b57c','#fce6b7'][Math.floor(r()*5)];c.fillRect(0,i,w,1)}});
let sides=ink(edgeTex),bookRed='#99332d';
function board(parent,s){let x=s*(W*.5+.005);box(parent,x,-.372,0,W+.145,.135,D+.235,bookRed);box(parent,x,-.311,0,W+.097,.024,D+.18,'#ede0c7');
let block=box(parent,x,-.16,0,W,.286,D,[sides,sides,mat('#ffe9c1'),mat(C.cream),sides,sides]);block.receiveShadow=true;return block}
rightBlock=group(book);board(rightBlock,1);leftBlock=group(book);board(leftBlock,-1);
let binder=cyl(book,0,-.297,0,.166,.166,D+.235,bookRed,12);binder.rotation.x=PI/2;
for(let z of [-2.96,-2.8,2.8,2.96])cyl(book,0,-.297,z,.17,.17,.048,C.gold,12).rotation.x=PI/2;
let marker=cut(leftBlock,[[0,0],[.32,0],[.32,-1.22],[.16,-1.057],[0,-1.22]],.024,'#d44640',-.94,-.097,2.72);marker.rotation.x=-PI/2;marker.rotation.z=.105;
let coverMap=coverArt();lid=flat(leftBlock,-W/2,-.448,0,W+.11,D+.197,ink(coverMap),true);lid.rotation.set(-PI/2,PI,0,'XYZ');lid.receiveShadow=false;
let m0=ink(coverMap);let end=flat(rightBlock,W*.5,-.447,0,W+.11,D+.19,m0,true);end.rotation.x=PI/2;
for(let n=0;n<3;n++){pages.push(group(book));let mats=[ink(pageArt(n,-1)),ink(pageArt(n,1))];pagePlanes.push(mats.map((m,j)=>{let l=flat(j?rightBlock:leftBlock,(j?1:-1)*W/2,.002,0,W,D,m,true);l.visible=false;return l}))}
for(let j=0;j<2;j++){let geo=new T.PlaneGeometry(W,D,32,10);let m=mesh(book,geo,pagePlanes[j][0].material,0,0,0);m.frustumCulled=false;m.visible=false;turning.push(m)}
let sm=new T.MeshBasicMaterial({map:soft,color:'#06161e',transparent:true,opacity:.92,depthWrite:false});bookShadow=flat(world,0,-.6,.16,16,10,sm,true);
}
function flipPage(f,n){if(f<=0||f>=1){turning.forEach(m=>m.visible=false);return}
for(let s=0;s<2;s++){let o=turning[s],g=o.geometry,ps=g.attributes.position;o.visible=true;o.material=pagePlanes[n+s][1-s].material;
for(let j=0;j<=10;j++){let z=(j/10-.5)*D;let x=0,y=.019;for(let i=0;i<=32;i++){let u=i/32,angle=PI*f+sin(PI*f)*(.46-.83*u+.075*z);
if(i){x+=cos(angle)*W/32;y+=sin(angle)*W/32}
let face=s?.008:-.008;ps.setXYZ(j*33+(s?32-i:i),x+sin(angle)*face,y-cos(angle)*face,z)}}
ps.needsUpdate=true;g.computeVertexNormals()}}
