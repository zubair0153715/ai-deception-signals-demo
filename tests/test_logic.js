const L=require('../logic.js');
let pass=0,fail=0;
function t(name,cond){ if(cond){pass++;}else{fail++;console.log('FAIL',name);} }
function near(a,b,eps){return Math.abs(a-b)<=(eps||0.01);}
// EAR: open eye
const open=[{x:0,y:0},{x:0.3,y:-0.15},{x:0.7,y:-0.15},{x:1,y:0},{x:0.7,y:0.15},{x:0.3,y:0.15}];
t('EAR open ~0.3', near(L.eyeAspectRatio(open),0.3));
t('open not blink', !L.isBlink(L.eyeAspectRatio(open)));
const closed=open.map(p=>({x:p.x,y:p.y*0.1}));
t('closed is blink', L.isBlink(L.eyeAspectRatio(closed)));
t('EAR zero width safe', L.eyeAspectRatio([{x:0,y:0},{x:0,y:1},{x:0,y:1},{x:0,y:0},{x:0,y:-1},{x:0,y:-1}])===0);
// gaze centre
const g=L.gazeEstimate({x:0.5,y:0.5},{x:0,y:0.5},{x:1,y:0.5},{x:0.5,y:0},{x:0.5,y:1});
t('gaze centre 0,0', near(g.x,0)&&near(g.y,0));
const g2=L.gazeEstimate({x:1,y:0},{x:0,y:0.5},{x:1,y:0.5},{x:0.5,y:0},{x:0.5,y:1});
t('gaze corner 1,-1', near(g2.x,1)&&near(g2.y,-1));
// variance/std
t('variance flat 0', L.variance([2,2,2])===0);
t('std known', near(L.std([1,2,3,4]),1.118,0.001));
t('variance empty 0', L.variance([])===0);
// blink rate: 17 blinks in 60s
t('blink rate 17/min', near(L.blinkRatePerMin(new Array(17).fill(0),60000),17));
t('blink rate zero window', L.blinkRatePerMin([1,2],0)===0);
// pitch: 150 Hz sine at 44100
const sr=44100,buf=new Float32Array(4096);
for(let i=0;i<buf.length;i++) buf[i]=0.5*Math.sin(2*Math.PI*150*i/sr);
const p=L.estimatePitch(buf,sr);
t('pitch 150Hz +-5', Math.abs(p-150)<=5);
t('pitch silence 0', L.estimatePitch(new Float32Array(4096),sr)===0);
const buf2=new Float32Array(4096);
for(let i=0;i<buf2.length;i++) buf2[i]=0.5*Math.sin(2*Math.PI*220*i/sr);
t('pitch 220Hz +-6', Math.abs(L.estimatePitch(buf2,sr)-220)<=6);
// score
t('score all zero', L.signalScore({blink:0,gaze:0,head:0,pitch:0,volume:0})===0);
t('score all one', L.signalScore({blink:1,gaze:1,head:1,pitch:1,volume:1})===100);
t('score partial renormalises', L.signalScore({blink:1})===100);
t('score empty 0', L.signalScore({})===0);
t('score clamps >1', L.signalScore({blink:5})===100);
t('label low', L.scoreLabel(10)==='Low signal deviation');
t('label mid', L.scoreLabel(50)==='Moderate signal deviation');
t('label high', L.scoreLabel(90)==='High signal deviation');
// normalise
const n=L.normalise({blinkRate:17,gazeDeviation:0,headStd:0,pitchStd:0,volumeStd:0});
t('normalise calm all zero', Object.values(n).every(v=>v===0));
const n2=L.normalise({blinkRate:42});
t('normalise blink 42 -> 1', near(n2.blink,1));
t('normalise missing keys absent', !('gaze' in n2));
console.log(`Tests: ${pass} passed, ${fail} failed, ${pass+fail} total`);
process.exit(fail?1:0);
