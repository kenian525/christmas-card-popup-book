// Shared clock for projection, paper mechanics, soundtrack and saved movie.
const $=id=>document.getElementById(id),stage=$('stage'),theatre=$('theatre'),tools=$('tools'),pageStops=[0,5.39,11.97,19.257],chapters=['圣诞快乐','去接圣诞树','一起喝杯热可可','给特别的你'],slogans=['Merry Christmas','Let it snow','Warm and cozy','A little wish'],tips=['点击封面，翻开这本书','点亮屋窗，或轻碰小红车','轻碰小猫，和它跳支舞','轻触信纸，展开祝福'];
const sound=new Audio('waltz.mp3'),inFile=location.protocol==='file:',offscreen=new URLSearchParams(location.search).has('render');
let elapsed=0,atTime=0,playing=false,enabled=true,cover=true,editing=false,capturing=false,prevFrame=0,seekTo=null,lastCh=-1,lastPlaying,down=null,rec=null,recordCancel=false,restartMusic=false,ac=null,source=null,audioOut=null,streamStart=0;
sound.preload='auto';sound.volume=.77;
function resizeView(){if(!renderer||editing||capturing)return;let d=Math.min(devicePixelRatio||1,2,2048/Math.max(1,stage.clientWidth));dimensions(Math.max(1,Math.round(stage.clientWidth*d)),Math.max(1,Math.round(stage.clientHeight*d)))}
function jumpSound(){if(!enabled||!playing){sound.pause();return}
try{sound.currentTime=Math.min(23.99,atTime);sound.play().catch(()=>{if(playing&&enabled&&!capturing){enabled=false;drawUI();studio.notify('轻触音符开启配乐')}})}catch{}}
function chapter(){return atTime<1.775?0:atTime<8.324?1:atTime<15.247?2:3}
function drawUI(){let i=chapter();if(i!==lastCh){lastCh=i;$('handtitle').textContent=chapters[i];$('sub').textContent=slogans[i];$('hint').textContent=tips[i];document.querySelectorAll('#transport nav button').forEach((n,j)=>{n.classList.toggle('here',i===j);n.setAttribute('aria-current',i===j?'page':'false')})}
$('sound').classList.toggle('on',enabled);$('sound').setAttribute('aria-label',enabled?'关闭音乐':'开启音乐');$('sound').setAttribute('aria-pressed',enabled?'true':'false');
if(lastPlaying!==playing){lastPlaying=playing;$('play').setAttribute('aria-label',playing?'暂停':'播放');$('play').innerHTML=playing?'<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14" style="stroke-width:3"/></svg>':'<svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg>'}
$('seek').value=atTime;$('seek').style.background='linear-gradient(90deg,#ffdf9c '+atTime/24*100+'%,#ffeed449 0)'}
function changeMode(closed){cover=closed;theatre.className=closed?'cover':'live';$('begin').hidden=!closed;$('transport').hidden=closed;resizeView()}
function pause(){playing=false;sound.pause();drawUI()}
function resume(){if(atTime>=23.98){atTime=0;elapsed=0}seekTo=null;playing=true;changeMode(false);prevFrame=performance.now();ac?.resume();jumpSound();drawUI()}
function start(){illuminated=flameOn=true;driveAt=hopAt=sparkAt=-10;atTime=elapsed=0;mouseX=mouseY=0;resume()}
function selectPage(i){i=clamp(i,0,3);pause();changeMode(false);seekTo={start:performance.now(),from:atTime,to:pageStops[i],ms:clamp(Math.abs(pageStops[i]-atTime)*137,320,1540)};driveAt=hopAt=sparkAt=-10}
function tick(now){requestAnimationFrame(tick);if(editing||encoding||!renderer)return;if(cover&&!playing&&now-prevFrame<41)return;
let delta=prevFrame?clamp((now-prevFrame)/1000,0,.23):0;prevFrame=now;elapsed+=delta;
if(seekTo){let k=clamp((now-seekTo.start)/seekTo.ms);atTime=mix(seekTo.from,seekTo.to,smooth(k));elapsed=atTime;if(k>=1)seekTo=null}
if(playing){if(capturing)atTime=(now-streamStart)/1000;else if(enabled&&!sound.paused&&sound.currentTime>0)atTime=sound.currentTime;else atTime+=delta;atTime=clamp(atTime,0,24);elapsed=atTime;if(atTime>=23.989||!capturing&&enabled&&sound.ended&&atTime>23.75){atTime=24;pause();if(capturing&&rec?.state==='recording')rec.stop()}}
renderAt(atTime,elapsed);if(capturing)$('percent').textContent=Math.floor(atTime/24*100)+'%';else drawUI()}
function readLetter(){pause();$('fullLetter').src=notes[0].material.map.image.toDataURL();$('fullLetter').alt=card.text.content;$('reading').showModal()}
function handleTap(e){if(cover||atTime<1){start();return}
let r=stage.getBoundingClientRect(),p=new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);
let ray=new T.Raycaster();ray.setFromCamera(p,cam);
let hit=[];for(let a of actors){let shown=true;a.obj.traverseAncestors(o=>shown=shown&&o.visible);if(!shown)continue;let m=ray.intersectObject(a.obj,true)[0];if(m)hit.push({...a,d:m.distance})}
let f=hit.sort((a,b)=>a.d-b.d)[0]?.action;
if(f==='read')readLetter();else if(f==='fire')flameOn=!flameOn;else if(f==='light')illuminated=!illuminated;else if(f==='drive'){pause();driveAt=elapsed}else if(f==='hop')hopAt=elapsed;else if(f==='spark')sparkAt=elapsed;else if(playing)pause();else resume()}
function download(data,name){let a=document.createElement('a'),url=data instanceof Blob?URL.createObjectURL(data):data;a.href=url;a.download=name;document.body.append(a);a.click();a.remove();if(data instanceof Blob)setTimeout(()=>URL.revokeObjectURL(url),90000)}
async function recordMovie(){
if(!window.MediaRecorder||!stage.captureStream){studio.notify('此浏览器不支持录制，请用 Chrome 或 Edge 打开');return}
let fmt=['video/mp4;codecs=avc1.42E01F,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm'].find(s=>MediaRecorder.isTypeSupported(s));if(!fmt){studio.notify('此浏览器暂不支持视频导出');return}
let stream,packets=[],old=atTime;
function restore(){capturing=false;pause();stream?.getVideoTracks().forEach(t=>t.stop());tools.hidden=false;$('record').hidden=true;atTime=old;elapsed=old;changeMode(old<.05);resizeView()}
try{pause();capturing=true;recordCancel=false;seekTo=null;atTime=elapsed=0;illuminated=flameOn=true;driveAt=hopAt=sparkAt=-10;mouseX=mouseY=0;
changeMode(false);tools.hidden=true;$('record').hidden=false;$('percent').textContent='0%';dimensions(1280,800);renderAt(0);stream=stage.captureStream(30);
if(enabled){if(!ac){ac=new AudioContext();source=ac.createMediaElementSource(sound);audioOut=ac.createMediaStreamDestination();source.connect(ac.destination);source.connect(audioOut)}await ac.resume();stream.addTrack(audioOut.stream.getAudioTracks()[0]);sound.currentTime=0}
rec=new MediaRecorder(stream,{mimeType:fmt,videoBitsPerSecond:6800000,audioBitsPerSecond:160000});rec.ondataavailable=e=>{if(e.data.size)packets.push(e.data)};rec.onerror=()=>{recordCancel=true;studio.notify('视频保存失败，请换用其他浏览器')};rec.onstop=()=>{let ext=fmt.includes('mp4')?'mp4':'webm';if(!recordCancel&&packets.length)download(new Blob(packets,{type:'video/'+ext}),'我的圣诞立体书.'+ext);restore()};rec.start();streamStart=performance.now();playing=true;if(enabled)await sound.play()}catch{recordCancel=true;if(rec?.state==='recording')rec.stop();else restore();studio.notify('视频保存未完成，请检查浏览器的媒体权限')}}
function bind(){
 $('edit').onclick=()=>{pause();seekTo=null;editing=true;theatre.hidden=true;$('editorApp').hidden=false;window.dispatchEvent(new Event('resize'))};
 $('openPreviewButton').onclick=async()=>{studio.save();await fonts(studio.state().text.content);updatePersonal();editing=false;theatre.hidden=false;$('editorApp').hidden=true;start()};
 $('begin').onclick=$('rewind').onclick=start;$('play').onclick=()=>playing?pause():resume();$('sound').onclick=()=>{enabled=!enabled;jumpSound();drawUI()};
 $('seek').oninput=()=>{let value=Number($('seek').value);pause();seekTo=null;atTime=elapsed=value;drawUI()};
 document.querySelectorAll('[data-index]').forEach(b=>b.onclick=()=>selectPage(+b.dataset.index));
 stage.addEventListener('pointerdown',e=>{if(capturing)return;stage.setPointerCapture(e.pointerId);down={x:e.clientX,y:e.clientY}});
 stage.addEventListener('pointermove',e=>{if(!down||capturing)return;mouseX=clamp((e.clientX-down.x)/95,-1,1);mouseY=clamp((e.clientY-down.y)/120,-1,1)});
 stage.addEventListener('pointerup',e=>{if(!down||capturing)return;let dx=e.clientX-down.x,dy=e.clientY-down.y;down=null;mouseX=mouseY=0;if(Math.abs(dx)>56&&Math.abs(dx)>Math.abs(dy)){if(cover)start();else selectPage(chapter()+(dx>0?-1:1))}else if(Math.hypot(dx,dy)<10)handleTap(e)});
 stage.onpointercancel=()=>{down=null;mouseX=mouseY=0};
 $('save').onclick=()=>{pause();seekTo=null;$('saveMenu').showModal()};
 $('shareInfo').textContent=inFile?'离线版可将祝福存成图片或视频发送给朋友。':'分享链接会带上你的装饰和祝福，收件人需要网页访问权限。';
 if(inFile)$('share').hidden=true;
 for(let b of ['saveMenu','reading'])$(b).onclick=e=>{if(e.target===$(b))$(b).close()};
 $('shutLetter').onclick=()=>$('reading').close();
 $('still').onclick=()=>{$('saveMenu').close();capturing=true;dimensions(1920,1200);renderAt(atTime,elapsed);download(stage.toDataURL('image/png'),'圣诞立体书.png');capturing=false;resizeView()};
 $('flatImage').onclick=async()=>{$('saveMenu').close();try{download(await studio.flatImage(),'圣诞贺卡.png')}catch{studio.notify('图片保存失败，请重试')}};
 $('film').onclick=()=>{$('saveMenu').close();exportMovie()};
 $('abort').onclick=()=>{recordCancel=true;if(rec?.state==='recording')rec.stop()};
 $('share').onclick=()=>{$('saveMenu').close();studio.share()};
 window.addEventListener('resize',resizeView);window.addEventListener('pagehide',()=>sound.pause());
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(capturing&&!encoding){$('abort').click();studio.notify('录制中断，请在前台保存动画')}pause()}});
 addEventListener('keydown',e=>{if(editing||capturing||document.querySelector('dialog[open]')||e.target.matches('button,input,textarea'))return;if(e.key==='ArrowLeft'||e.key==='ArrowRight')selectPage(chapter()+(e.key==='ArrowRight'?1:-1));else if(e.code==='Space'){e.preventDefault();if(cover)start();else playing?pause():resume()}})
}
window.loaded=boot(stage).then(()=>{$('waiting').hidden=true;tools.hidden=offscreen;let toLetter=!offscreen&&location.hash==='#letter';if(toLetter)atTime=elapsed=pageStops[3];changeMode(!toLetter);renderAt(atTime,elapsed);drawUI();bind();if(!offscreen)requestAnimationFrame(tick)}).catch(e=>{$('waiting').textContent='无法打开立体书，请在支持 WebGL 的浏览器中重试。';console.error(e);throw e});

