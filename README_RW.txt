GUEGUE OTC SIGNAL PRO — LIVE API V8

Iyi version ikoresha OTCharts Pocket Option OTC candle endpoint binyuze muri Cloudflare Worker. Nta synthetic/demo price ikoreshwa. Iyo API yanze, app yerekana error aho guhimba signal.

IBYITONDERWA BY'INGENZI
- API key ya OTCharts NTIGOMBA gushyirwa muri app.js, index.html cyangwa GitHub. Yinjizwa nka Cloudflare Worker Secret yitwa OTCHARTS_API_KEY.
- Free OTCharts key ntitanga live streaming kandi ifite request allowance nto; manual candle requests zishobora gukora mu gihe allowance itararangira. Auto-scan ikoresha request kuri buri scan.
- Live streaming ya OTCharts isaba API Lite cyangwa plan iri hejuru. Iyi V8 ikora manual latest-candle scans; auto-scan ni repeated REST requests, si persistent live stream.
- Pair/timeframe bigomba kuba biboneka kandi bifunguye kuri Pocket Option OTC. API ishobora kwanga pair itaboneka.
- Signals ni rule-based educational output, nta win-rate yemejwe. Banza ugerageze kuri demo.

SETUP
1) Cloudflare Dashboard > Workers & Pages > Create Worker.
2) Edit code, ushyiremo cloudflare-worker.js, Save and Deploy.
3) Worker > Settings > Variables and Secrets > Add Secret. Name: OTCHARTS_API_KEY. Value: API key nshya ya OTCharts. Save. Ntukoreshe key yagaragaye muri screenshot; revoke iyo key.
4) Copy Worker URL (https://....workers.dev).
5) GitHub repo yawe: replace index.html, app.js, style.css, README_RW.txt na sw.js ukoresheje files zo muri folder. Cloudflare Worker file uyikoresha muri Cloudflare gusa. Icons na manifest bishobora kuguma uko biri.
6) Fungura GitHub Pages URL muri Safari. Andika Worker URL muri field, kanda SAVE CONNECTION. Hitamo pair, candle timeframe na expiry, ukande SCAN.

EXPIRY ntihindura candle timeframe. Urugero: candle 5 sec + expiry 15 sec birashoboka.
