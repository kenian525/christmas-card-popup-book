let screenW=0,screenH=0,lastTheme=-1,lastAspect=0;
function setupView(out){
renderer=new T.WebGLRenderer({canvas:out,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:true,alpha:false});renderer.outputColorSpace=T.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
// Broad warm key and cool fill model the folded faces; each paper tree casts a real shadow.
let ambient=new T.HemisphereLight(0xfff7ed,0xffeee8,1.885);world.add(ambient);let sun=new T.DirectionalLight(0xfff3e7,1.536);sun.position.set(-5.8,10,5.3);world.add(sun);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-7.75,right:7.75,top:7.5,bottom:-7.5,near:1,far:28});sun.shadow.mapSize.set(1536,1536);sun.shadow.bias=-.00033;sun.shadow.normalBias=.016;
let rim=new T.DirectionalLight(0xfff3ed,.59);rim.position.set(1,4,-5);world.add(rim);
let r=rng(348),geo=new T.BufferGeometry(),p=[],k=[];for(let i=0;i<490;i++){p.push((r()-.5)*30,r()*17-6,r()*15-10);k.push(.015+.041*r()**2)}
geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('size',new T.Float32BufferAttribute(k,1));
let m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{u:{value:0},pix:{value:1}},vertexShader:'attribute float size;uniform float u,pix;varying float a;void main(){vec3 v=position;v.y=mod(v.y+7.-u*(.59+9.*size),17.)-7.;v.x+=.42*sin(position.z*4.+u*.79+position.y);vec4 pos=modelViewMatrix*vec4(v,1.);gl_Position=projectionMatrix*pos;gl_PointSize=clamp(size*pix/(-pos.z),1.,18.);a=(.52+.34*sin(v.x*3.+u))*smoothstep(-5.,0.,v.y);}',fragmentShader:'varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.98,.92,(1.-smoothstep(.21,.5,d))*a);}'});
snow=new T.Points(geo,m);snow.frustumCulled=false;snow.renderOrder=18;world.add(snow);sceneBook();vignettes();
}
function dimensions(w,h){screenW=w;screenH=h;renderer.setSize(w,h,false);cam.aspect=w/h}
function setCamera(time,flip,anim){
let aspect=screenW/screenH,vertical=aspect<1.12,opening=ease(time,.83,2.48),end=ease(time,16.97,23.79);
let twist=.036+.141*sin((time-4.55)*.428)-.062*end+mouseX*.092;
let a=mix(-.182+.053*time,twist,opening),pitch=mix(1.136,.536+.058*cos((time-1.31)*.509)+.055*ease(time,8.52,10)-.057*ease(time,14.4,16.2)+mouseY*.046,opening);
let span=14.16-.37*sin((time-2.1)*.513)-.32*end;
if(vertical)span=13.43-.18*end;
let h0=Math.max(9.27,7.76/aspect),h1=Math.max(8.16,span/aspect);
let fr=mix(h0,h1,opening)+2.67*sin(PI*opening)+.85*sin(PI*flip),dist=mix(16,16.85,opening),focusY=mix(.05,1.122+.27*end,opening)+1.13*sin(PI*opening)+.72*sin(PI*flip),center=mix(2.618,0,opening);
let read=ease(time,19.38,23.516);
fr*=1-(vertical?.027:.09)*read;center+=read*(vertical?.052:.412);focusY+=.203*read;a=mix(a,-.058,read);pitch=mix(pitch,.398,read);
let ui=!offscreen&&!capturing;
if(ui&&aspect>.8){
 let s=clamp(1-(cover?82:112)/innerHeight,.72,.947);
 fr/=s; focusY-=fr*.039;
}
let target=V(center,focusY,.09+read*.52);cam.fov=2*Math.atan(fr*.5/dist)*180/PI;
cam.position.set(center+dist*sin(a)*cos(pitch),focusY+dist*sin(pitch),.09+read*.52+dist*cos(a)*cos(pitch));cam.lookAt(target);cam.updateProjectionMatrix();cam.updateMatrixWorld();
bookShadow.position.x=center;bookShadow.scale.x=10+7*opening;
snow.material.uniforms.pix.value=screenH*dist/fr*1.48;
}
function renderAt(time,A=time){
if(lastTheme!==card.theme||lastAspect!==screenW/screenH){world.background?.dispose();world.background=backdrop(card.theme);lastAspect=screenW/screenH;lastTheme=card.theme}
let f0=ease(time,.86,2.546),f1=ease(time,7.332,9.317),f2=ease(time,14.24,16.236);let flip=f1>0&&f1<1?f1:f2;current=f2>.5?2:f1>.5?1:0;
setCamera(time,flip,A);leftBlock.rotation.z=-PI*(1-f0);let leftN=f2===1?2:f1===1?1:0,rightN=f2>0?2:f1>0?1:0;
pagePlanes.forEach((s,n)=>{s[0].visible=leftN===n;s[1].visible=rightN===n});flipPage(flip,f2>0?1:0);
let range=[[1.935,8.425],[8.224,15.287],[15.137,35]];
pages.forEach((p,n)=>p.visible=time>=range[n][0]&&time<=range[n][1]);
for(let a of folds){let {q,n,delay,root,feature}=a;if(!pages[n].visible)continue;
let [st,en]=range[n],oldRight=(a.x>.03&&n<2),newLeft=(a.x<-.03&&n>0);
let start=st+(n>0&&!newLeft?.682:0),finish=en-(oldRight?0:.88);
if(n===0&&a.x<=0)start+=.19;
let open=ease(time,start+delay*1.34,start+1.19+delay*1.34),close=1-ease(time,finish-1.16+delay*.34,finish-.142+delay*.33);
let h=open*close;root.visible=h>.009&&(!feature||!!card[feature]);if(!root.visible)continue;
let amp=clamp((time-start-delay*1.34)/1.32),bounce=sin(amp*PI)*.093*h;
let hinge=-1;

let turn=(oldRight&&(n===0?f1:f2))||(newLeft&&(n===1?f1:f2))||0;
root.position.set(a.x,.015,a.z);root.rotation.order='ZXY';root.rotation.z=0;
if(turn>0&&turn<1){
 let l=Math.abs(a.x),x=0,y=0,ang=0;
 for(let i=1;i<=24;i++){ang=PI*turn+sin(PI*turn)*(.46-.83*l/W*i/24+.075*a.z);x+=cos(ang)*l/24;y+=sin(ang)*l/24}
 root.position.x=x;root.position.y=.03+y;root.rotation.z=ang-(a.x<0?PI:0)
}
let cross=a.x===0;root.rotation.x=hinge*((PI/2-.018)*(1-h)-bounce);root.scale.set(1,(cross?.1:.36)+(cross?.9:.64)*Math.sqrt(h),.01+.99*h*h);
if(feature==='road'){root.rotation.x=0;root.scale.set(1,h,1);root.position.y=.018}
if(a.z>0&&a.x!==0){root.scale.y=.68+.32*h}
}
animatePaintings(time,A); snow.material.uniforms.u.value=A; renderer.render(world,cam)
}
