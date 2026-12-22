const marketList=[
{id:'gold',symbol:'XAU',name:'Gold OTC',price:2300,digits:3,vol:.18},{id:'silver',symbol:'XAG',name:'Silver OTC',price:29,digits:3,vol:.035},
{id:'aedcny',symbol:'AED/CNY',name:'AED/CNY OTC',price:1.956,digits:4,vol:.0007},{id:'audcad',symbol:'AUD/CAD',name:'AUD/CAD OTC',price:.9123,digits:4,vol:.0008},
{id:'bhdcny',symbol:'BHD/CNY',name:'BHD/CNY OTC',price:18.72,digits:4,vol:.006},{id:'eurchf',symbol:'EUR/CHF',name:'EUR/CHF OTC',price:.9412,digits:4,vol:.0007},
{id:'eurjpy',symbol:'EUR/JPY',name:'EUR/JPY OTC',price:162.45,digits:3,vol:.025},{id:'eurusd',symbol:'EUR/USD',name:'EUR/USD OTC',price:1.0842,digits:4,vol:.0008},
{id:'madusd',symbol:'MAD/USD',name:'MAD/USD OTC',price:.0998,digits:4,vol:.00008},{id:'qarcny',symbol:'QAR/CNY',name:'QAR/CNY OTC',price:1.975,digits:4,vol:.0008},
{id:'sarcny',symbol:'SAR/CNY',name:'SAR/CNY OTC',price:1.918,digits:4,vol:.0008},{id:'usdars',symbol:'USD/ARS',name:'USD/ARS OTC',price:1000.25,digits:2,vol:.45},{id:'brent',symbol:'BRENT',name:'Brent Oil OTC',price:78.25,digits:2,vol:.08}];
const markets=Object.fromEntries(marketList.map(m=>[m.id,{...m,candles:[]} ]));const $=id=>document.getElementById(id);let expiry=5,history=[],autoTimer=null,candleInterval=5;
function tick(m){const o=m.price,step=m.vol;m.price=Math.max(step,m.price+(Math.random()-.49)*step);const c=m.price;m.candles.push({open:o,close:c,high:Math.max(o,c)+Math.random()*step*.5,low:Math.min(o,c)-Math.random()*step*.5});if(m.candles.length>120)m.candles.shift();}
function seed(m){for(let i=0;i<40;i++)tick(m)}
function analyze(m){
 const c=m.candles;
 if(c.length<25)return{signal:'WAIT',score:0,reason:'Not enough demo candles yet'};
 const closes=c.map(x=>x.close);
 const ema=(period)=>{const k=2/(period+1);let v=closes.slice(0,period).reduce((a,b)=>a+b,0)/period;for(let i=period;i<closes.length;i++)v=closes[i]*k+v*(1-k);return v;};
 const e9=ema(9),e21=ema(21),last=c.at(-1),prev=c.at(-2);
 const changes=closes.slice(-8).slice(1).map((v,i)=>v-closes.slice(-8)[i]);
 const gains=changes.map(x=>Math.max(0,x)),losses=changes.map(x=>Math.max(0,-x));
 const ag=gains.reduce((a,b)=>a+b,0)/7,al=losses.reduce((a,b)=>a+b,0)/7;
 const rsi=al===0?100:100-(100/(1+ag/al));
 const body=last.close-last.open,range=Math.max(last.high-last.low,1e-10),bodyRatio=Math.abs(body)/range;
 const momentum=closes.at(-1)-closes.at(-4);
 const bullish=e9>e21&&rsi>55&&momentum>0&&body>0&&bodyRatio>=.35;
 const bearish=e9<e21&&rsi<45&&momentum<0&&body<0&&bodyRatio>=.35;
 if(bullish)return{signal:'BUY',score:Math.min(90,60+Math.round(bodyRatio*20)),reason:`Demo EMA 9 > EMA 21, RSI ${rsi.toFixed(0)} > 55, bullish momentum and candle confirmation`};
 if(bearish)return{signal:'SELL',score:Math.min(90,60+Math.round(bodyRatio*20)),reason:`Demo EMA 9 < EMA 21, RSI ${rsi.toFixed(0)} < 45, bearish momentum and candle confirmation`};
 return{signal:'WAIT',score:0,reason:`No aligned setup: EMA trend / RSI (${rsi.toFixed(0)}) / candle confirmation must all agree`};
}
function expiryText(){return expiry===60?'1 minute':expiry+' sec'}
function renderSelected(){const m=markets[$('pair-select').value];$('pair-display').textContent=m.name;$('selected-symbol').textContent=m.symbol;$('selected-name').textContent=m.name;$('selected-price').textContent=m.price.toFixed(m.digits);}
function drawHistory(){$('history').innerHTML=history.length?history.map(x=>`<div class="history-item"><small>${x.time}</small><div><b>${x.pair}</b><small>${x.expiry} expiry • ${x.reason}</small></div><span class="tag ${x.signal.toLowerCase()}">${x.signal}${x.score?' '+x.score:''}</span></div>`).join(''):'<div class="empty">No scans yet.</div>';}
let paperTrades=[],tradeStats={wins:0,losses:0,profit:0},chartClock=5;
function drawChart(){const cv=$('price-chart');if(!cv)return;const ctx=cv.getContext('2d'),m=markets[$('pair-select').value],w=cv.width,h=cv.height;ctx.clearRect(0,0,w,h);ctx.fillStyle='#101b29';ctx.fillRect(0,0,w,h);for(let i=1;i<5;i++){ctx.strokeStyle='#26384b';ctx.beginPath();ctx.moveTo(0,h*i/5);ctx.lineTo(w,h*i/5);ctx.stroke();}const data=m.candles.slice(-48);if(!data.length)return;const lo=Math.min(...data.map(x=>x.low)),hi=Math.max(...data.map(x=>x.high)),pad=(hi-lo)*.12||.01,min=lo-pad,max=hi+pad;const y=v=>h-((v-min)/(max-min))*h;const step=w/data.length;data.forEach((c,i)=>{const x=i*step+step*.5,up=c.close>=c.open;ctx.strokeStyle=up?'#20c997':'#ff647c';ctx.fillStyle=ctx.strokeStyle;ctx.beginPath();ctx.moveTo(x,y(c.high));ctx.lineTo(x,y(c.low));ctx.stroke();ctx.fillRect(x-step*.28,Math.min(y(c.open),y(c.close)),step*.56,Math.max(2,Math.abs(y(c.open)-y(c.close))));});$('chart-pair').textContent=m.name;}
function updateMonitor(){const open=paperTrades.filter(t=>t.status==='OPEN');$('open-trades').textContent=open.length;$('trade-wins').textContent=tradeStats.wins;$('trade-losses').textContent=tradeStats.losses;$('paper-profit').textContent=(tradeStats.profit>=0?'+':'')+'$'+tradeStats.profit.toFixed(2);$('open-list').innerHTML=open.length?open.map(t=>`<div class="history-item"><small>${t.left}s left</small><div><b>${t.pair}</b><small>${t.side} • entry ${t.entry.toFixed(t.digits)}</small></div><span class="tag ${t.side.toLowerCase()}">OPEN</span></div>`).join(''):'<div class="empty">No paper trades open.</div>';}
function finishTrade(t){if(t.status!=='OPEN')return;const m=markets[t.market],win=t.side==='BUY'?m.price>t.entry:m.price<t.entry;t.status=win?'WIN':'LOSS';const amount=win?0.8:-1;tradeStats.profit+=amount;if(win)tradeStats.wins++;else tradeStats.losses++;updateMonitor();}
function openPaperTrade(m,signal){if(signal!=='BUY'&&signal!=='SELL')return;const now=Date.now();if(paperTrades.some(t=>t.market===m.id&&t.status==='OPEN'&&now-t.created<expiry*1000))return;const t={market:m.id,pair:m.name,side:signal,entry:m.price,digits:m.digits,left:expiry,status:'OPEN',created:now};paperTrades.unshift(t);updateMonitor();setTimeout(()=>{for(let i=0;i<expiry;i++)tick(m);finishTrade(t);},expiry*1000);}
function scan(source='manual'){const m=markets[$('pair-select').value],btn=$('scan-now');if(source==='manual'){btn.disabled=true;btn.textContent='SCANNING DEMO…';}tick(m);const a=analyze(m);$('selected-price').textContent=m.price.toFixed(m.digits);const sig=$('selected-signal');sig.textContent=a.signal;sig.className='signal '+a.signal.toLowerCase();$('selected-reason').textContent=a.reason;$('selected-score').textContent='Rule score: '+(a.score?a.score+'/90':'—');$('scan-result').innerHTML=`<b class="${a.signal.toLowerCase()}">${a.signal} • ${m.name}</b><span>Expiry: ${expiryText()} · Simulated demo signal</span><small>${a.reason}</small><small>Scanned at ${new Date().toLocaleTimeString()}</small>`;history.unshift({time:new Date().toLocaleTimeString(),pair:m.name,signal:a.signal,score:a.score,reason:a.reason,expiry:expiryText()});history=history.slice(0,50);drawHistory();openPaperTrade(m,a.signal);drawChart();if(source==='manual'){btn.textContent='SCAN AGAIN';btn.disabled=false;}}
function tracker(){ $('total').textContent=history.length;$('wins').textContent=tradeStats.wins;$('losses').textContent=tradeStats.losses;}
setInterval(()=>{chartClock--;if(chartClock<=0){chartClock=5;Object.values(markets).forEach(tick);drawChart();}const sec=String(chartClock).padStart(2,'0');$('chart-countdown').textContent='00:'+sec;paperTrades.filter(t=>t.status==='OPEN').forEach(t=>t.left=Math.max(0,Math.ceil((t.created+expiry*1000-Date.now())/1000)));updateMonitor();},1000);
function stopAuto(){if(autoTimer){clearInterval(autoTimer);autoTimer=null;}$('auto-status').textContent='OFF';$('auto-status').classList.remove('on');$('status').textContent='MANUAL SCAN';}
function startAuto(){stopAuto();candleInterval=Number($('candle-interval').value);$('auto-status').textContent='ON';$('auto-status').classList.add('on');$('status').textContent='AUTO DEMO SCAN';scan('auto');autoTimer=setInterval(()=>scan('auto'),candleInterval*1000);}
$('auto-scan').addEventListener('change',e=>{if(e.target.checked)startAuto();else stopAuto();});
$('candle-interval').addEventListener('change',()=>{if($('auto-scan').checked)startAuto();});
$('pair-select').addEventListener('change',()=>{if($('auto-scan').checked)startAuto();});
$('clear').onclick=()=>{history=[];drawHistory();};renderSelected();tracker();drawChart();updateMonitor();if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));