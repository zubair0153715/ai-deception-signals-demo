// Pure signal logic — testable in Node and browser.
(function (root) {
  function clamp01(x){return Math.max(0,Math.min(1,x));}
  function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y);}
  // Eye Aspect Ratio from 6 eye landmarks [corner, upper1, upper2, corner2, lower2, lower1]
  function eyeAspectRatio(p){
    const v1=dist(p[1],p[5]), v2=dist(p[2],p[4]), h=dist(p[0],p[3]);
    if(h===0) return 0;
    return (v1+v2)/(2*h);
  }
  function isBlink(ear, threshold){ return ear < (threshold||0.21); }
  // Gaze: iris position between eye corners -> -1..1 horizontal, -1..1 vertical
  function gazeEstimate(iris, cornerL, cornerR, top, bottom){
    const w=cornerR.x-cornerL.x, h=bottom.y-top.y;
    return {
      x: w===0?0:clamp01((iris.x-cornerL.x)/w)*2-1,
      y: h===0?0:clamp01((iris.y-top.y)/h)*2-1
    };
  }
  function variance(arr){
    if(!arr.length) return 0;
    const m=arr.reduce((a,b)=>a+b,0)/arr.length;
    return arr.reduce((a,b)=>a+(b-m)*(b-m),0)/arr.length;
  }
  function std(arr){return Math.sqrt(variance(arr));}
  // Blink rate per minute from blink timestamps (ms) over window
  function blinkRatePerMin(blinkTimes, windowMs){
    if(windowMs<=0) return 0;
    return blinkTimes.length/(windowMs/60000);
  }
  // Autocorrelation pitch estimate. Returns Hz or 0 if unvoiced.
  function estimatePitch(buffer, sampleRate){
    let rms=0; for(let i=0;i<buffer.length;i++) rms+=buffer[i]*buffer[i];
    rms=Math.sqrt(rms/buffer.length);
    if(rms<0.01) return 0;
    const minPeriod=Math.floor(sampleRate/400), maxPeriod=Math.floor(sampleRate/60);
    const corrs=[];
    let bestCorr=0;
    for(let period=minPeriod;period<=maxPeriod&&period<buffer.length;period++){
      let corr=0;
      for(let i=0;i<buffer.length-period;i++) corr+=buffer[i]*buffer[i+period];
      corr/=(buffer.length-period);
      corrs.push(corr);
      if(corr>bestCorr) bestCorr=corr;
    }
    // First strong peak, not the global max: avoids octave-down errors.
    let best=-1;
    for(let i=0;i<corrs.length;i++){
      if(corrs[i]>=0.9*bestCorr&&(i===0||corrs[i]>=corrs[i-1])&&(i===corrs.length-1||corrs[i]>=corrs[i+1])){ best=minPeriod+i; break; }
    }
    if(best<=0) return 0;
    return sampleRate/best;
  }
  // Signal score 0..100. Illustrative only — NOT a lie probability.
  // Inputs are normalised 0..1 deviations from a calm baseline.
  function signalScore(s){
    const w={blink:0.2,gaze:0.2,head:0.2,pitch:0.2,volume:0.2};
    let total=0,wsum=0;
    for(const k in w){
      if(typeof s[k]==='number'){ total+=clamp01(s[k])*w[k]; wsum+=w[k]; }
    }
    if(wsum===0) return 0;
    return Math.round(100*total/wsum);
  }
  function scoreLabel(score){
    if(score<33) return 'Low signal deviation';
    if(score<66) return 'Moderate signal deviation';
    return 'High signal deviation';
  }
  // Normalise raw measurements against typical calm baselines.
  function normalise(raw){
    const out={};
    if(typeof raw.blinkRate==='number') out.blink=clamp01(Math.abs(raw.blinkRate-17)/25);
    if(typeof raw.gazeDeviation==='number') out.gaze=clamp01(raw.gazeDeviation/0.6);
    if(typeof raw.headStd==='number') out.head=clamp01(raw.headStd/0.05);
    if(typeof raw.pitchStd==='number') out.pitch=clamp01(raw.pitchStd/60);
    if(typeof raw.volumeStd==='number') out.volume=clamp01(raw.volumeStd/0.25);
    return out;
  }
  const api={clamp01,eyeAspectRatio,isBlink,gazeEstimate,variance,std,blinkRatePerMin,estimatePitch,signalScore,scoreLabel,normalise};
  if(typeof module!=='undefined'&&module.exports) module.exports=api;
  root.SignalLogic=api;
})(typeof window!=='undefined'?window:globalThis);
