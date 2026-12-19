(function(){
'use strict';
const L=window.SignalLogic, KB=window.KnowledgeBase;
const $=id=>document.getElementById(id);
const video=$('video'), overlay=$('overlay'), octx=overlay.getContext('2d');
const wave=$('wave'), wctx=wave.getContext('2d');
let mode=null, rafId=null, stream=null, audioCtx=null, analyser=null, faceMesh=null, mediaSrc=null, audioGen=0;
let blinkTimes=[], wasClosed=false, headHist=[], pitchHist=[], volHist=[], gazeHist=[];
let startTime=0, scenarioTimer=null;

const SIGNAL_DEFS=[
 {key:'blink',label:'Blink rate',unit:'/min',fmt:v=>v.toFixed(0)},
 {key:'gaze',label:'Gaze deviation',unit:'',fmt:v=>v.toFixed(2)},
 {key:'head',label:'Head movement (std)',unit:'',fmt:v=>v.toFixed(3)},
 {key:'pitch',label:'Voice pitch variation (std)',unit:' Hz',fmt:v=>v.toFixed(0)},
 {key:'volume',label:'Voice volume variation (std)',unit:'',fmt:v=>v.toFixed(2)}
];
const raw={};
const sigEls={};
SIGNAL_DEFS.forEach(d=>{
  const div=document.createElement('div');div.className='signal';
  div.innerHTML=`<div class="row"><span>${d.label} <button data-kb="${d.key}" style="padding:1px 7px;font-size:11px">research</button></span><span class="val" id="val-${d.key}">–</span></div><div class="bar"><i id="bar-${d.key}"></i></div><small>${KB.SIGNALS[d.key].strength}</small>`;
  $('signals').appendChild(div);
  sigEls[d.key]={val:div.querySelector('#val-'+d.key),bar:div.querySelector('#bar-'+d.key),def:d};
});
document.querySelectorAll('[data-kb]').forEach(b=>b.onclick=()=>showKnowledge(b.dataset.kb));

// Knowledge panel
const kbPanel=document.createElement('section');
kbPanel.className='panel';kbPanel.style.cssText='max-width:1300px;margin:0 auto 16px';
kbPanel.innerHTML='<h2>Knowledge base — what research actually says</h2><div id="kbDetail" style="line-height:1.6;font-size:14px">Click <b>research</b> next to any signal, or pick a topic below. Every claim has a source. Weak signals are labelled weak.</div><div class="controls" id="kbTopics"></div>';
document.querySelector('footer').before(kbPanel);
function showKnowledge(key){
  const s=KB.SIGNALS[key];
  $('kbDetail').innerHTML=`<b>${s.name}</b> — research strength: <b>${s.strength}</b><br>${s.effect}<br>${s.science}<br><small style="color:#64748b">Source: ${s.source}</small>`;
  kbPanel.scrollIntoView({behavior:'smooth',block:'nearest'});
}
KB.TOPICS.forEach((t,i)=>{
  const b=document.createElement('button');b.textContent=t.title;b.style.fontSize='12px';
  b.onclick=()=>{$('kbDetail').innerHTML=`<b>${t.title}</b><br>${t.body}<br><small style="color:#64748b">Source: ${t.source}</small>`;};
  $('kbTopics').appendChild(b);
});

function setStatus(t){$('status').textContent=t;}
function resetData(){blinkTimes=[];headHist=[];pitchHist=[];volHist=[];gazeHist=[];wasClosed=false;startTime=performance.now();Object.keys(raw).forEach(k=>delete raw[k]);$('scoreNum').textContent='–';$('scoreLabel').textContent='No data yet';updateDashboard();}

function updateDashboard(){
  const norm=L.normalise({
    blinkRate:raw.blink, gazeDeviation:raw.gaze, headStd:raw.head,
    pitchStd:raw.pitch, volumeStd:raw.volume
  });
  SIGNAL_DEFS.forEach(d=>{
    const el=sigEls[d.key];
    if(typeof raw[d.key]==='number'){
      el.val.textContent=d.fmt(raw[d.key])+d.unit;
      el.bar.style.width=Math.round((norm[d.key]||0)*100)+'%';
    } else { el.val.textContent='–'; el.bar.style.width='0%'; }
  });
  const has=Object.keys(norm).length>0;
  if(has){
    const score=L.signalScore(norm);
    $('scoreNum').textContent=score;
    $('scoreLabel').textContent=L.scoreLabel(score)+' — illustrative, not a lie verdict';
  }
}

// ---------- Synthetic scenarios (animated face + synthetic signal data) ----------
const SCENARIOS=[
 {name:'Calm speaker',claim:'"I was at home that evening." (synthetic scenario)',blink:16,gaze:0.08,head:0.006,pitch:18,volume:0.05,seed:1},
 {name:'Stressed speaker',claim:'"I was at home that evening." (synthetic — stress, not proof of lying)',blink:31,gaze:0.34,head:0.028,pitch:52,volume:0.17,seed:2},
 {name:'Acting / rehearsed',claim:'"I have never seen that file." (synthetic — rehearsed delivery)',blink:9,gaze:0.05,head:0.003,pitch:10,volume:0.03,seed:3},
 {name:'Tired speaker',claim:'"The meeting ended at nine." (synthetic — fatigue moves signals too)',blink:26,gaze:0.22,head:0.02,pitch:24,volume:0.08,seed:4}
];
SCENARIOS.forEach((s,i)=>{
  const b=document.createElement('button');b.textContent='▶ '+s.name;
  b.onclick=()=>runScenario(s,b);
  $('scenarioBtns').appendChild(b);
});
function drawSyntheticFace(t,sc){
  const w=overlay.width,h=overlay.height;
  octx.fillStyle='#0f172a';octx.fillRect(0,0,w,h);
  const cx=w/2+Math.sin(t/900+sc.seed)*sc.head*2200;
  const cy=h/2+Math.cos(t/1100+sc.seed)*sc.head*1400;
  // face mesh dots (synthetic)
  octx.strokeStyle='rgba(56,189,248,.55)';octx.fillStyle='rgba(56,189,248,.9)';
  for(let ring=1;ring<=4;ring++){
    octx.beginPath();
    octx.ellipse(cx,cy,ring*34,ring*44,0,0,Math.PI*2);octx.stroke();
  }
  for(let i=0;i<60;i++){
    const a=i/60*Math.PI*2, r=1+((i*37)%4);
    octx.fillRect(cx+Math.cos(a)*r*34-1.5,cy+Math.sin(a)*r*44-1.5,3,3);
  }
  // eyes with blink
  const blinkPhase=(t%(60000/sc.blink))<140;
  const gazeX=Math.sin(t/700+sc.seed)*sc.gaze*26;
  [-52,52].forEach(dx=>{
    octx.fillStyle='#e6edf3';
    octx.beginPath();octx.ellipse(cx+dx,cy-34,24,blinkPhase?2:13,0,0,Math.PI*2);octx.fill();
    if(!blinkPhase){octx.fillStyle='#0a0e14';octx.beginPath();octx.arc(cx+dx+gazeX,cy-34,7,0,Math.PI*2);octx.fill();}
  });
  // mouth
  octx.strokeStyle='#e6edf3';octx.lineWidth=3;octx.beginPath();
  octx.ellipse(cx,cy+62,34,10+Math.abs(Math.sin(t/180))*12,0,0,Math.PI);octx.stroke();
  octx.fillStyle='#94a3b8';octx.font='14px sans-serif';
  octx.fillText('SYNTHETIC ANIMATION — no real person',16,h-16);
}
function drawWaveSynthetic(t,sc){
  const w=wave.width,h=wave.height;
  wctx.fillStyle='#0f172a';wctx.fillRect(0,0,w,h);
  wctx.strokeStyle='#38bdf8';wctx.lineWidth=2;wctx.beginPath();
  for(let x=0;x<w;x++){
    const y=h/2+Math.sin(x/9+t/90)*(8+sc.volume*160)*(0.6+0.4*Math.sin(x/70+t/400));
    x===0?wctx.moveTo(x,y):wctx.lineTo(x,y);
  }
  wctx.stroke();
}
function runScenario(sc,btn){
  stopAll();mode='scenario';resetData();
  document.querySelectorAll('#scenarioBtns button').forEach(b=>b.classList.remove('active'));
  if(btn)btn.classList.add('active');
  $('claimText').textContent=sc.claim;
  $('liveBadge').style.display='block';$('liveBadge').textContent='SYNTHETIC DEMO';
  setStatus('ANALYSING (SYNTHETIC DATA)…');
  const t0=performance.now();
  (function frame(now){
    if(mode!=='scenario')return;
    const t=now-t0;
    const ease=Math.min(1,t/4000); // signals settle in over 4s, like the viral format
    const jitter=()=>1+(Math.random()-0.5)*0.12;
    raw.blink=sc.blink*ease*jitter();
    raw.gaze=sc.gaze*ease*jitter();
    raw.head=sc.head*ease*jitter();
    raw.pitch=sc.pitch*ease*jitter();
    raw.volume=sc.volume*ease*jitter();
    drawSyntheticFace(t,sc);drawWaveSynthetic(t,sc);updateDashboard();
    if(t>6000)setStatus('SYNTHETIC SCENARIO — signals are simulated, labelled, not measured');
    rafId=requestAnimationFrame(frame);
  })(t0);
}

// ---------- Real measurement: webcam / upload + MediaPipe FaceMesh ----------
const LEFT_EYE=[33,160,158,133,153,144], RIGHT_EYE=[362,385,387,263,373,380];
function onFaceResults(res){
  const w=overlay.width,h=overlay.height;
  octx.clearRect(0,0,w,h);
  if(!res.multiFaceLandmarks||!res.multiFaceLandmarks.length){setStatus('NO FACE FOUND');return;}
  setStatus('ANALYSING — measuring real signals…');
  const lm=res.multiFaceLandmarks[0];
  octx.fillStyle='rgba(56,189,248,.85)';
  for(let i=0;i<lm.length;i+=2)octx.fillRect(lm[i].x*w-1,lm[i].y*h-1,2,2);
  const earL=L.eyeAspectRatio(LEFT_EYE.map(i=>lm[i]));
  const earR=L.eyeAspectRatio(RIGHT_EYE.map(i=>lm[i]));
  const ear=(earL+earR)/2, now=performance.now();
  if(L.isBlink(ear)&&!wasClosed){blinkTimes.push(now);wasClosed=true;}
  if(!L.isBlink(ear))wasClosed=false;
  blinkTimes=blinkTimes.filter(t=>now-t<60000);
  raw.blink=L.blinkRatePerMin(blinkTimes,Math.max(8000,Math.min(60000,now-startTime)));
  // gaze from iris if refined landmarks present (468+), else eye-centre proxy
  if(lm.length>473){
    const g=L.gazeEstimate(lm[468],lm[33],lm[133],lm[159],lm[145]);
    gazeHist.push(Math.hypot(g.x,g.y));if(gazeHist.length>90)gazeHist.shift();
    raw.gaze=gazeHist.reduce((a,b)=>a+b,0)/gazeHist.length;
  }
  headHist.push(lm[1].x);if(headHist.length>90)headHist.shift();
  raw.head=L.std(headHist);
  updateDashboard();
}
async function initFaceMesh(){
  if(faceMesh)return faceMesh;
  if(typeof FaceMesh==='undefined')throw new Error('MediaPipe failed to load (CDN)');
  faceMesh=new FaceMesh({locateFile:f=>`https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${f}`});
  faceMesh.setOptions({maxNumFaces:1,refineLandmarks:true,minDetectionConfidence:0.5,minTrackingConfidence:0.5});
  faceMesh.onResults(onFaceResults);
  return faceMesh;
}
async function pumpFrames(){
  if(mode!=='camera'&&mode!=='upload')return;
  if(video.readyState>=2&&!video.paused){
    try{await faceMesh.send({image:video});}catch(e){/* frame dropped */}
  }
  rafId=requestAnimationFrame(pumpFrames);
}
function startAudio(streamOrEl){
  try{
    if(!audioCtx)audioCtx=new (window.AudioContext||window.webkitAudioContext)();
    if(audioCtx.state==='suspended')audioCtx.resume();
    analyser=audioCtx.createAnalyser();analyser.fftSize=4096;
    let src;
    if(streamOrEl instanceof MediaStream){src=audioCtx.createMediaStreamSource(streamOrEl);}
    else{
      // createMediaElementSource may be called only once per element, ever.
      if(!mediaSrc)mediaSrc=audioCtx.createMediaElementSource(streamOrEl);
      src=mediaSrc;try{src.disconnect();}catch(e){}
    }
    src.connect(analyser);
    if(!(streamOrEl instanceof MediaStream))analyser.connect(audioCtx.destination);
    const buf=new Float32Array(analyser.fftSize);const gen=++audioGen;
    (function audioLoop(){
      if(!analyser||gen!==audioGen)return;
      analyser.getFloatTimeDomainData(buf);
      let rms=0;for(let i=0;i<buf.length;i++)rms+=buf[i]*buf[i];
      rms=Math.sqrt(rms/buf.length);
      if(rms>0.01){volHist.push(rms);if(volHist.length>120)volHist.shift();raw.volume=L.std(volHist);}
      const pitch=L.estimatePitch(buf,audioCtx.sampleRate);
      if(pitch>0){pitchHist.push(pitch);if(pitchHist.length>120)pitchHist.shift();raw.pitch=L.std(pitchHist);}
      // waveform
      const w=wave.width,hh=wave.height;
      wctx.fillStyle='#0f172a';wctx.fillRect(0,0,w,hh);
      wctx.strokeStyle='#38bdf8';wctx.lineWidth=2;wctx.beginPath();
      for(let x=0;x<w;x++){
        const v=buf[Math.floor(x/w*buf.length)]||0;
        const y=hh/2+v*hh*1.6;
        x===0?wctx.moveTo(x,y):wctx.lineTo(x,y);
      }
      wctx.stroke();
      requestAnimationFrame(audioLoop);
    })();
  }catch(e){setStatus('AUDIO UNAVAILABLE: '+e.message);}
}
$('webcamBtn').onclick=async()=>{
  stopAll();
  try{
    setStatus('LOADING FACE MODEL…');
    await initFaceMesh();
    stream=await navigator.mediaDevices.getUserMedia({video:true,audio:true});
    video.srcObject=stream;video.muted=true;await video.play();
    mode='camera';resetData();
    $('claimText').textContent='Your webcam. Speak a sentence and watch your own signals move. Stress moves them — that is not lying.';
    $('liveBadge').style.display='block';$('liveBadge').textContent='YOUR CAMERA — LOCAL ONLY';
    startAudio(stream);pumpFrames();
  }catch(e){setStatus('CAMERA ERROR: '+e.message);}
};
$('uploadBtn').onclick=()=>$('fileInput').click();
$('fileInput').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  stopAll();
  try{
    setStatus('LOADING FACE MODEL…');
    await initFaceMesh();
    video.srcObject=null;video.src=URL.createObjectURL(file);video.muted=false;video.loop=true;
    await video.play();
    mode='upload';resetData();
    $('claimText').textContent='Uploaded video: '+file.name+' (processed locally, never uploaded to a server)';
    $('liveBadge').style.display='block';$('liveBadge').textContent='UPLOAD — LOCAL ONLY';
    startAudio(video);pumpFrames();
  }catch(err){setStatus('VIDEO ERROR: '+err.message);}
};
function stopAll(){
  mode=null;
  if(rafId)cancelAnimationFrame(rafId);
  if(stream){stream.getTracks().forEach(t=>t.stop());stream=null;}
  if(audioCtx){audioCtx.suspend().catch(()=>{});analyser=null;audioGen++;}
  video.pause();video.srcObject=null;
  octx.clearRect(0,0,overlay.width,overlay.height);
  $('liveBadge').style.display='none';
  setStatus('READY');
}
$('stopBtn').onclick=stopAll;
// Auto-start first scenario so the demo works with zero clicks.
runScenario(SCENARIOS[0],document.querySelector('#scenarioBtns button'));
})();
