const marketList=[
{id:'gold',symbol:'XAU',name:'Gold OTC',price:2300,digits:3,vol:.18},
{id:'silver',symbol:'XAG',name:'Silver OTC',price:29,digits:3,vol:.035},
{id:'palladium',symbol:'XPD',name:'Palladium spot OTC',price:980,digits:2,vol:.12},
{id:'platinum',symbol:'XPT',name:'Platinum spot OTC',price:950,digits:2,vol:.10},
{id:'brent',symbol:'BRENT',name:'Brent Oil OTC',price:82,digits:3,vol:.08},
{id:'aedcny',symbol:'AED/CNY',name:'AED/CNY OTC',price:1.956,digits:4,vol:.0007},
{id:'audcad',symbol:'AUD/CAD',name:'AUD/CAD OTC',price:.9123,digits:4,vol:.0008},
{id:'audchf',symbol:'AUD/CHF',name:'AUD/CHF OTC',price:.5842,digits:4,vol:.0007},
{id:'audusd',symbol:'AUD/USD',name:'AUD/USD OTC',price:.6592,digits:4,vol:.0008},
{id:'cadchf',symbol:'CAD/CHF',name:'CAD/CHF OTC',price:.6541,digits:4,vol:.0007},
{id:'eurchf',symbol:'EUR/CHF',name:'EUR/CHF OTC',price:.9412,digits:4,vol:.0007},
{id:'eurgbp',symbol:'EUR/GBP',name:'EUR/GBP OTC',price:.8561,digits:4,vol:.0007},
{id:'eurjpy',symbol:'EUR/JPY',name:'EUR/JPY OTC',price:162.45,digits:3,vol:.025},
{id:'eurnzd',symbol:'EUR/NZD',name:'EUR/NZD OTC',price:1.782,digits:4,vol:.001},
{id:'eurtry',symbol:'EUR/TRY',name:'EUR/TRY OTC',price:35.2,digits:3,vol:.02},
{id:'eurusd',symbol:'EUR/USD',name:'EUR/USD OTC',price:1.0842,digits:4,vol:.0008},
{id:'gbpjpy',symbol:'GBP/JPY',name:'GBP/JPY OTC',price:190.1,digits:3,vol:.025},
{id:'gbpusd',symbol:'GBP/USD',name:'GBP/USD OTC',price:1.271,digits:4,vol:.0008},
{id:'jodcny',symbol:'JOD/CNY',name:'JOD/CNY OTC',price:10.22,digits:4,vol:.003},
{id:'lbusd',symbol:'LBP/USD',name:'LBP/USD OTC',price:.000011,digits:7,vol:.00000002},
{id:'madusd',symbol:'MAD/USD',name:'MAD/USD OTC',price:.0998,digits:4,vol:.00008},
{id:'ngnusd',symbol:'NGN/USD',name:'NGN/USD OTC',price:.00065,digits:6,vol:.000001},
{id:'nzdjpy',symbol:'NZD/JPY',name:'NZD/JPY OTC',price:91.2,digits:3,vol:.02},
{id:'nzdusd',symbol:'NZD/USD',name:'NZD/USD OTC',price:.612,digits:4,vol:.0008},
{id:'omrcny',symbol:'OMR/CNY',name:'OMR/CNY OTC',price:18.72,digits:4,vol:.006},
{id:'qarcny',symbol:'QAR/CNY',name:'QAR/CNY OTC',price:1.975,digits:4,vol:.0008},
{id:'sarcny',symbol:'SAR/CNY',name:'SAR/CNY OTC',price:1.918,digits:4,vol:.0008},
{id:'tndusd',symbol:'TND/USD',name:'TND/USD OTC',price:.321,digits:4,vol:.0005},
{id:'uahusd',symbol:'UAH/USD',name:'UAH/USD OTC',price:.024,digits:5,vol:.00005},
{id:'usdars',symbol:'USD/ARS',name:'USD/ARS OTC',price:1000.25,digits:2,vol:.45},
{id:'usdcad',symbol:'USD/CAD',name:'USD/CAD OTC',price:1.368,digits:4,vol:.0008},
{id:'usdmxn',symbol:'USD/MXN',name:'USD/MXN OTC',price:17.1,digits:4,vol:.002},
{id:'usdpkr',symbol:'USD/PKR',name:'USD/PKR OTC',price:278.5,digits:3,vol:.04},
{id:'usdvnd',symbol:'USD/VND',name:'USD/VND OTC',price:25400,digits:1,vol:3},
{id:'audjpy',symbol:'AUD/JPY',name:'AUD/JPY OTC',price:98.2,digits:3,vol:.02},
{id:'qarcny2',symbol:'USD/CNH',name:'USD/CNH OTC',price:7.24,digits:4,vol:.001},
{id:'usd cop',symbol:'USD/COP',name:'USD/COP OTC',price:3900,digits:1,vol:1},
{id:'usdbrl',symbol:'USD/BRL',name:'USD/BRL OTC',price:5.1,digits:4,vol:.002},
{id:'usdbdt',symbol:'USD/BDT',name:'USD/BDT OTC',price:109.5,digits:3,vol:.02}
];
const markets=Object.fromEntries(marketList.map(m=>[m.id,{...m,candles:[]}]));
const $=id=>document.getElementById(id);
let expiry=15,history=[],autoTimer=null,candleInterval=5,lastSignal=null;
function rand(){return Math.random()-.5}
function tick(m){
 const o=m.price, step=m.vol;
 // Slightly persistent simulated movement so test charts can form swings; never broker data.
 const prev=m.candles.at(-1), drift=prev?(prev.close-prev.open)*.22:0;
 m.price=Math.max(step,m.price+drift+rand()*step*1.8);
 const c=m.price, wick=step*(.05+Math.random()*.45);
 m.candles.push({open:o,close:c,high:Math.max(o,c)+Math.random()*wick,low:Math.min(o,c)-Math.random()*wick,time:Date.now()});
 if(m.candles.length>180)m.candles.shift();
}
function seed(m){for(let i=0;i<100;i++)tick(m)}
function pivots(c,span=2){
 const highs=[],lows=[];
 for(let i=span;i<c.length-span;i++){
  let hi=true,lo=true;
  for(let j=1;j<=span;j++){if(c[i].high<=c[i-j].high||c[i].high<=c[i+j].high)hi=false;if(c[i].low>=c[i-j].low||c[i].low>=c[i+j].low)lo=false;}
  if(hi)highs.push({i,v:c[i].high});if(lo)lows.push({i,v:c[i].low});
 }
 return{highs,lows};
}
function analyze(m){
 const c=m.candles;
 if(c.length<35)return{signal:'WAIT',score:0,reason:'Not enough simulated candles to identify structure.'};
 const {highs,lows}=pivots(c.slice(0,-1),2), last=c.at(-1), prev=c.at(-2);
 if(highs.length<2||lows.length<2)return{signal:'WAIT',score:0,reason:'Market structure is not clear yet; waiting for confirmed swing highs and lows.'};
 const h1=highs.at(-2).v,h2=highs.at(-1).v,l1=lows.at(-2).v,l2=lows.at(-1).v;
 const bullStructure=h2>h1&&l2>l1, bearStructure=h2<h1&&l2<l1;
 const range=Math.max(last.high-last.low,1e-12),body=last.close-last.open;
 const lowerWick=Math.min(last.open,last.close)-last.low,upperWick=last.high-Math.max(last.open,last.close);
 const bodyRatio=Math.abs(body)/range, closeTop=(last.close-last.low)/range, closeBottom=(last.high-last.close)/range;
 const recent=c.slice(-7,-1), impulseUp=recent.at(-1).close>recent[0].open, impulseDown=recent.at(-1).close<recent[0].open;
 const recentHigh=Math.max(...recent.map(x=>x.high)),recentLow=Math.min(...recent.map(x=>x.low));
 const pullbackBull=last.low<recentHigh&&last.low>l2&&last.close>last.open;
 const pullbackBear=last.high>recentLow&&last.high<h2&&last.close<last.open;
 const bullReject=lowerWick>Math.abs(body)*.65&&closeTop>.62&&body>0;
 const bearReject=upperWick>Math.abs(body)*.65&&closeBottom>.62&&body<0;
 const bull= bullStructure&&impulseUp&&pullbackBull&&bullReject&&bodyRatio>.18;
 const bear= bearStructure&&impulseDown&&pullbackBear&&bearReject&&bodyRatio>.18;
 if(bull){const score=Math.min(95,68+Math.round(closeTop*12)+Math.round(bodyRatio*10));return{signal:'BUY',score,reason:`Bullish structure (higher highs/lows), upward impulse, pullback and bullish rejection candle confirmed.`};}
 if(bear){const score=Math.min(95,68+Math.round(closeBottom*12)+Math.round(bodyRatio*10));return{signal:'SELL',score,reason:`Bearish structure (lower highs/lows), downward impulse, pullback and bearish rejection candle confirmed.`};}
 let why='Waiting for structure + impulse + pullback + rejection candle to align.';
 if(!bullStructure&&!bearStructure)why='No clear trend structure (higher highs/lows or lower highs/lows); WAIT.';
 else if(bullStructure&&!pullbackBull&&!pullbackBear)why='Bullish structure detected; waiting for a pullback and bullish confirmation.';
 else if(bearStructure&&!pullbackBear&&!pullbackBull)why='Bearish structure detected; waiting for a pullback and bearish confirmation.';
 return{signal:'WAIT',score:0,reason:why};
}
function expiryText(){return expiry===60?'1 minute':expiry+' sec'}
function candleText(){return candleInterval===60?'1 minute':candleInterval+' sec'}
function renderSelected(){
 const m=markets[$('pair-select').value];
 $('pair-display').textContent=m.name;$('selected-symbol').textContent=m.symbol;$('selected-name').textContent=m.name;
 $('selected-price').textContent=m.price.toFixed(m.digits);
 $('candle-display').textContent=candleInterval===60?'1 MIN':candleInterval+' SEC';
 $('expiry-display').textContent=expiry===60?'1 MIN':expiry+' SEC';
}
function drawHistory(){
 $('history').innerHTML=history.length?history.map(x=>`<div class="history-item"><small>${x.time}</small><div><b>${x.pair}</b><small>${x.candle} candle • ${x.expiry} expiry</small></div><span class="tag ${x.signal.toLowerCase()}">${x.signal}</span></div>`).join(''):'<div class="empty">No scans yet.</div>';
}
function scan(source='manual'){
 const m=markets[$('pair-select').value],btn=$('scan-now');
 if(source==='manual'){btn.disabled=true;btn.textContent='SCANNING…';}
 // Advance one simulated sample for each scan; this is deliberately offline/demo-only.
 tick(m);
 const a=analyze(m);$('selected-price').textContent=m.price.toFixed(m.digits);
 const sig=$('selected-signal');sig.textContent=a.signal;sig.className='signal '+a.signal.toLowerCase();
 $('selected-reason').textContent=a.reason;$('selected-score').textContent='Setup quality: '+(a.score?a.score+'/95':'Not confirmed');
 $('score-meter').style.width=(a.score||0)+'%';
 $('scan-result').innerHTML=`<b class="${a.signal.toLowerCase()}">${a.signal} • ${m.name}</b><span>Candle: ${candleText()} · Expiry: ${expiryText()} · Simulated demo</span><small>${a.reason}</small><small>Scanned at ${new Date().toLocaleTimeString()}</small>`;
 history.unshift({time:new Date().toLocaleTimeString(),pair:m.name,signal:a.signal,candle:candleText(),expiry:expiryText()});history=history.slice(0,60);drawHistory();lastSignal=a.signal;
 if(source==='manual'){btn.textContent='SCAN AGAIN';btn.disabled=false;}
}
function refreshDemoCandle(){
 // The selected market's synthetic candle updates on the selected timeframe.
 const m=markets[$('pair-select').value];tick(m);$('selected-price').textContent=m.price.toFixed(m.digits);
}
function stats(){const t=+localStorage.getItem('g15_total')||0,w=+localStorage.getItem('g15_wins')||0,l=+localStorage.getItem('g15_losses')||0;$('total').textContent=t;$('wins').textContent=w;$('losses').textContent=l;}
function logOutcome(kind){const key=kind==='win'?'g15_wins':'g15_losses';localStorage.setItem(key,(+localStorage.getItem(key)||0)+1);localStorage.setItem('g15_total',(+localStorage.getItem('g15_total')||0)+1);stats();}
marketList.forEach(m=>seed(markets[m.id]));
$('pair-select').innerHTML=marketList.map(m=>`<option value="${m.id}">${m.name}</option>`).join('');
$('pair-select').addEventListener('change',()=>{stopAuto();$('auto-scan').checked=false;renderSelected();resetResult();});
function resetResult(){$('selected-signal').textContent='NOT SCANNED';$('selected-signal').className='signal wait';$('selected-reason').textContent='Waiting for a valid market-structure and pullback setup.';$('selected-score').textContent='Setup quality: —';$('score-meter').style.width='0%';$('scan-result').innerHTML='<b>READY TO SCAN</b><span>Tap Scan to analyze the selected demo pair.</span>';}
$('expiry-options').addEventListener('click',e=>{const b=e.target.closest('button[data-seconds]');if(!b)return;expiry=+b.dataset.seconds;document.querySelectorAll('.expiry').forEach(x=>x.classList.toggle('active',x===b));renderSelected();});
$('candle-interval').addEventListener('change',()=>{candleInterval=+$('candle-interval').value;renderSelected();if($('auto-scan').checked)startAuto();});
$('scan-now').onclick=()=>scan('manual');
function stopAuto(){if(autoTimer){clearInterval(autoTimer);autoTimer=null;}$('auto-status').textContent='OFF';$('auto-status').classList.remove('on');if($('status'))$('status').textContent='MANUAL SCAN';}
function startAuto(){stopAuto();candleInterval=+$('candle-interval').value;$('auto-status').textContent='ON';$('auto-status').classList.add('on');if($('status'))$('status').textContent='AUTO SCAN';scan('auto');autoTimer=setInterval(()=>scan('auto'),candleInterval*1000);}
$('auto-scan').addEventListener('change',e=>{if(e.target.checked)startAuto();else stopAuto();});
$('clear').onclick=()=>{history=[];drawHistory();};
$('log-win').onclick=()=>logOutcome('win');$('log-loss').onclick=()=>logOutcome('loss');
$('reset-stats').onclick=()=>{if(confirm('Reset demo outcome statistics?')){['g15_total','g15_wins','g15_losses'].forEach(k=>localStorage.removeItem(k));stats();}};
renderSelected();stats();
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
