const $=id=>document.getElementById(id);
let expiry=5,history=[],autoTimer=null,markets=[],selectedSymbol='';
const allowedTF=[5,15,30,60];
function baseUrl(){return ($('api-url').value||localStorage.otcWorkerUrl||'').trim().replace(/\/$/,'');}
function setStatus(t){$('status').textContent=t;}
function expiryText(){return expiry===60?'1 minute':expiry+' sec';}
function fmtTime(t){return new Date(Number(t)*1000).toLocaleTimeString();}
function ema(values,n){if(values.length<n)return null;const k=2/(n+1);let v=values.slice(0,n).reduce((a,b)=>a+b,0)/n;for(let i=n;i<values.length;i++)v=values[i]*k+v*(1-k);return v;}
function rsi(values,n=7){if(values.length<n+1)return null;let g=0,l=0;for(let i=values.length-n;i<values.length;i++){const d=values[i]-values[i-1];if(d>0)g+=d;else l-=d;}if(l===0)return 100;return 100-100/(1+g/l);}
function analyze(bars){
 const c=bars.slice().sort((a,b)=>a.time-b.time);if(c.length<25)return{signal:'WAIT',score:0,reason:'Not enough live candles to confirm a setup.'};
 const closes=c.map(x=>Number(x.close));const e9=ema(closes,9),e21=ema(closes,21),rv=rsi(closes,7);const last=c[c.length-1],prev=c[c.length-2];
 const range=Math.max(Number(last.high)-Number(last.low),1e-12),body=Number(last.close)-Number(last.open),ratio=Math.abs(body)/range;
 const momentum=closes.at(-1)-closes.at(-4);
 const buy=e9>e21&&rv>=55&&momentum>0&&body>0&&ratio>=.35&&Number(last.close)>Number(prev.high);
 const sell=e9<e21&&rv<=45&&momentum<0&&body<0&&ratio>=.35&&Number(last.close)<Number(prev.low);
 if(buy)return{signal:'BUY',score:Math.min(95,65+Math.round(ratio*25)),reason:`Bullish trend confirmed: EMA9 above EMA21, RSI7 ${rv.toFixed(0)}, momentum positive and candle closed above previous high.`};
 if(sell)return{signal:'SELL',score:Math.min(95,65+Math.round(ratio*25)),reason:`Bearish trend confirmed: EMA9 below EMA21, RSI7 ${rv.toFixed(0)}, momentum negative and candle closed below previous low.`};
 return{signal:'WAIT',score:0,reason:`No confirmed setup. EMA trend, RSI7 (${rv.toFixed(0)}), momentum and previous-candle break must agree.`};
}
async function api(path){const u=baseUrl();if(!u)throw new Error('Enter your Worker URL and save it first.');const r=await fetch(u+path,{headers:{'Accept':'application/json'}});let j;try{j=await r.json()}catch{throw new Error('Worker did not return JSON. Check the Worker URL.')}if(!r.ok)throw new Error(j.error||`API error ${r.status}`);return j;}
async function loadSymbols(){setStatus('CONNECTING…');$('pair-select').innerHTML='<option>Loading OTC pairs…</option>';try{const j=await api('/api/symbols?venue=otc');markets=(j.symbols||[]).filter(x=>x.symbol&&x.open!==false);if(!markets.length)throw new Error('No open OTC pairs were returned by OTCharts.');$('pair-select').innerHTML=markets.map(x=>`<option value="${x.symbol}">${x.name||x.symbol}${x.payout!=null?' • '+x.payout+'%':''}</option>`).join('');selectedSymbol=$('pair-select').value;renderSelected();setStatus('LIVE API READY');$('scan-result').innerHTML='<b>CONNECTED TO OTCHARTS</b><span>Select a pair and tap Scan.</span>';}catch(e){setStatus('CONNECTION ERROR');$('scan-result').innerHTML=`<b>CONNECTION FAILED</b><span>${escapeHtml(e.message)}</span>`;}}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function renderSelected(){const m=markets.find(x=>x.symbol===$('pair-select').value);if(!m)return;$('pair-display').textContent=m.name||m.symbol;$('selected-symbol').textContent=m.symbol;$('selected-name').textContent=m.name||m.symbol;$('selected-price').textContent='—';}
function drawHistory(){$('history').innerHTML=history.length?history.map(x=>`<div class="history-item"><small>${x.time}</small><div><b>${escapeHtml(x.pair)}</b><small>${x.expiry} expiry • ${escapeHtml(x.reason)}</small></div><span class="tag ${x.signal.toLowerCase()}">${x.signal}${x.score?' '+x.score:''}</span></div>`).join(''):'<div class="empty">No scans yet.</div>';}
async function scan(source='manual'){
 const symbol=$('pair-select').value,tf=Number($('candle-interval').value),btn=$('scan-now');if(!symbol){$('scan-result').innerHTML='<b>SELECT A PAIR</b><span>Connect to OTCharts and choose an open pair.</span>';return;}
 if(source==='manual'){btn.disabled=true;btn.textContent='READING LIVE CANDLES…';}setStatus('FETCHING LIVE CANDLES…');
 try{const j=await api(`/api/candles?venue=otc&symbol=${encodeURIComponent(symbol)}&tf=${tf}&limit=100`);const bars=j.candles||[];if(!bars.length)throw new Error('OTCharts returned no candles for this pair/timeframe.');const a=analyze(bars),last=bars[bars.length-1],m=markets.find(x=>x.symbol===symbol);$('selected-price').textContent=Number(last.close).toFixed(6);const sig=$('selected-signal');sig.textContent=a.signal;sig.className='signal '+a.signal.toLowerCase();$('selected-reason').textContent=a.reason;$('selected-score').textContent='Rule score: '+(a.score?a.score+'/95':'—');$('scan-result').innerHTML=`<b class="${a.signal.toLowerCase()}">${a.signal} • ${escapeHtml(m?.name||symbol)}</b><span>Expiry: ${expiryText()} · Candle: ${tf}s · OTCharts OTC</span><small>${escapeHtml(a.reason)}</small><small>Last candle: ${fmtTime(last.time)} · ${bars.length} candles loaded</small>`;history.unshift({time:new Date().toLocaleTimeString(),pair:m?.name||symbol,signal:a.signal,score:a.score,reason:a.reason,expiry:expiryText()});history=history.slice(0,50);drawHistory();setStatus('LIVE DATA • READY');
 }catch(e){setStatus('DATA ERROR');$('selected-signal').textContent='NO DATA';$('selected-signal').className='signal wait';$('selected-reason').textContent=e.message;$('scan-result').innerHTML=`<b>SCAN FAILED — NO SIGNAL</b><span>${escapeHtml(e.message)}</span>`;}
 finally{if(source==='manual'){btn.disabled=false;btn.textContent='SCAN AGAIN';}}
}
function stopAuto(){if(autoTimer){clearInterval(autoTimer);autoTimer=null;}$('auto-status').textContent='OFF';$('auto-status').classList.remove('on');setStatus('MANUAL SCAN');}
function startAuto(){stopAuto();const seconds=Number($('candle-interval').value);$('auto-status').textContent='ON';$('auto-status').classList.add('on');setStatus('AUTO-SCAN • LIVE API');scan('auto');autoTimer=setInterval(()=>scan('auto'),seconds*1000);}
$('save-api').onclick=()=>{const u=$('api-url').value.trim().replace(/\/$/,'');if(!/^https:\/\//i.test(u)){alert('Paste the HTTPS Worker URL first.');return;}localStorage.otcWorkerUrl=u;$('api-url').value=u;loadSymbols();};
$('pair-select').addEventListener('change',()=>{renderSelected();$('selected-signal').textContent='NOT SCANNED';$('selected-signal').className='signal wait';if($('auto-scan').checked)startAuto();});
$('expiry-options').addEventListener('click',e=>{const b=e.target.closest('button[data-seconds]');if(!b)return;expiry=Number(b.dataset.seconds);document.querySelectorAll('.expiry').forEach(x=>x.classList.toggle('active',x===b));$('expiry-display').textContent=expiry===60?'1 MINUTE':expiry+' SEC';});
$('scan-now').onclick=()=>scan('manual');$('auto-scan').addEventListener('change',e=>e.target.checked?startAuto():stopAuto());$('candle-interval').addEventListener('change',()=>{if($('auto-scan').checked)startAuto();});$('clear').onclick=()=>{history=[];drawHistory();};
$('api-url').value=localStorage.otcWorkerUrl||'';if(localStorage.otcWorkerUrl)loadSymbols();
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
