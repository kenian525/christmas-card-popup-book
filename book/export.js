// Render by frame number when WebCodecs is available. Real-time recording is the fallback.
let encoding=false;
async function exportMovie(){
 const rate=24,w=1280,h=800,count=24*rate;
 const vc={codec:'avc1.420020',width:w,height:h,framerate:rate,bitrate:5100000,avc:{format:'avc'}},acfg={codec:'mp4a.40.2',sampleRate:48000,numberOfChannels:2,bitrate:160000};
 if(!window.VideoEncoder||!window.Mp4Muxer||!window.VideoFrame||enabled&&(!window.AudioEncoder||!window.AudioData))return recordMovie();
 try{if(!(await VideoEncoder.isConfigSupported(vc)).supported||enabled&&!(await AudioEncoder.isConfigSupported(acfg)).supported)return recordMovie()}catch{return recordMovie()}
 const prev=atTime,oldCover=cover;
 let ve,ae,error,fallback=false;pause();encoding=capturing=true;seekTo=null;recordCancel=false;tools.hidden=true;$('record').hidden=false;$('percent').textContent='0%';
 try{
  const stream=new Mp4Muxer.Muxer({target:new Mp4Muxer.ArrayBufferTarget(),video:{codec:'avc',width:w,height:h,frameRate:rate},...(enabled?{audio:{codec:'aac',sampleRate:48000,numberOfChannels:2}}:{}),fastStart:'in-memory',firstTimestampBehavior:'offset'});
  if(enabled){let buf=await (await fetch(sound.src)).arrayBuffer();const offline=new OfflineAudioContext(2,48000*24,48000);let pcm=await offline.decodeAudioData(buf);ae=new AudioEncoder({output:(ch,m)=>stream.addAudioChunk(ch,m),error:e=>error=e});ae.configure(acfg);
  let ch0=pcm.getChannelData(0),ch1=pcm.getChannelData(Math.min(1,pcm.numberOfChannels-1));
  for(let i=0;i<48000*24&&!recordCancel;i+=8192){
   let n=Math.min(8192,48000*24-i),data=new Float32Array(n*2);data.set(ch0.subarray(i,i+n));data.set(ch1.subarray(i,i+n),n);
   const part=new AudioData({format:'f32-planar',sampleRate:48000,numberOfFrames:n,numberOfChannels:2,timestamp:Math.round(i*1e6/48000),data});ae.encode(part);part.close();if(ae.encodeQueueSize>22)await ae.flush()
  }await ae.flush();if(error)throw error}
  if(recordCancel)return;ve=new VideoEncoder({output:(ch,m)=>stream.addVideoChunk(ch,m),error:e=>error=e});ve.configure(vc);dimensions(w,h);driveAt=hopAt=sparkAt=-10;mouseX=mouseY=0;illuminated=flameOn=true;
  for(let i=0;i<count&&!recordCancel;i++){
   const stamp=Math.round(i*1e6/rate);renderAt(i/rate,i/rate);const frame=new VideoFrame(stage,{timestamp:stamp,duration:Math.round((i+1)*1e6/rate)-stamp});
   ve.encode(frame,{keyFrame:i%(2*rate)===0});frame.close();
   if(ve.encodeQueueSize>6)await ve.flush();if(error)throw error;
   if(i%3===0){$('percent').textContent=Math.floor(i/count*100)+'%';await new Promise(ok=>setTimeout(ok,0))}
  }if(recordCancel)return;await ve.flush();if(error)throw error;stream.finalize();download(new Blob([stream.target.buffer],{type:'video/mp4'}),'我的圣诞立体书.mp4')
 }catch(e){fallback=!recordCancel;console.warn('当前编码器不可用，切换浏览器录制',e?.message)}
 finally{[ve,ae].forEach(enc=>{if(enc&&enc.state!=='closed')enc.close()});encoding=capturing=false;atTime=elapsed=prev;tools.hidden=false;$('record').hidden=true;changeMode(oldCover);drawUI();renderAt(prev,prev)}
 if(fallback)recordMovie()
}

