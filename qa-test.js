const fs=require('fs');
const {JSDOM,VirtualConsole}=require('/home/hatch/workspace/goals/ship-one-helpful-web-app-every-day/hidden_files/qa-modules/node_modules/jsdom');
const html=fs.readFileSync(__dirname+'/index.html','utf8');
const errors=[];const vc=new VirtualConsole();
vc.on('jsdomError',e=>{const m=e.detail&&e.detail.stack?e.detail.stack.split('\n')[0]:e.message;if(/Could not load|getContext|Not implemented|scrollIntoView/.test(m))return;errors.push(m)});
vc.on('error',e=>errors.push(e&&e.message));
let pass=0,fail=0;const fails=[];
function ok(c,n){if(c)pass++;else{fail++;fails.push(n)}}
const dom=new JSDOM(html,{url:'https://abhiramunni.github.io/bagkit/',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc});
const w=dom.window,d=w.document,$=s=>d.querySelector(s),$$=s=>Array.from(d.querySelectorAll(s));
const click=el=>el.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
const txt=s=>$(s).textContent;
const set=(s,v)=>{$(s).value=v;$(s).dispatchEvent(new w.Event('input',{bubbles:true}))};
setTimeout(()=>{click($('#intro'));},100);
setTimeout(()=>{
 try{
  ok(txt('#intro h1')==='BagKit','intro title');
  ok($('#intro').classList.contains('hide'),'intro tap-to-skip');
  ok($('.heroImg').getAttribute('src')==='bagkit-hero.webp','hero image');
  ok($('.flatImg').getAttribute('src')==='bagkit-flatlay.webp','flatlay image');
  ok($$('#itemGrid .item').length===18,'18 packable items');
  ok($$('#lookGrid .look').length===24,'24 lookup items');
  ok($$('#guideList details').length===6,'6 guides');
  ok($$('#checkList .check').length===10,'10 checklist items');
  ok($$('#presets .chip').length===4,'4 presets');
  // coach
  ok(!$('#coach').classList.contains('hide'),'coach visible first visit');
  click($('#coachBtn'));ok(txt('#coachTitle').includes('Pack on the scale'),'coach step2');
  click($('#coachBtn'));click($('#coachBtn'));ok($('#coach').classList.contains('hide'),'coach ends');
  ok(JSON.parse(w.localStorage.getItem('bagkit-v1')).seen===true,'seen persisted');
  // hand-verified defaults: cabin 2.8+1.8+.25+.35+.45+.3+.2+.8=6.95->7.0 display, spare .1 (rounded)
  ok(txt('#statCabin')==='7.0 kg','cabin default 6.95 rounds 7.0 got '+txt('#statCabin'));
  // check: 3.6+.9+1.3+.6+.55+.9+.6+1=9.45->9.5? Math.round(94.5)=95 -> 9.5
  ok(txt('#statCheck')==='9.5 kg','check default 9.45 rounds 9.5 got '+txt('#statCheck'));
  ok(txt('#statFee')==='₹0','no fee by default');
  // flags: cabin depth 21>20, liquid 200>100 => 2
  ok(txt('#statFlags')==='2','2 flags default got '+txt('#statFlags'));
  ok(txt('#readWeight')==='7.0 kg','scale readout cabin');
  ok(txt('#scaleVerdict').includes('Under the limit'),'cabin under verdict');
  ok(txt('#stubWeight')==='9.5 kg','stub heaviest is check bag');
  // add a laptop to cabin: +1.8 => 8.75 over 7 by 1.75, fee ceil=2*600=1200
  click($('[data-inc="laptop"]'));
  ok(txt('#readWeight')==='8.8 kg','cabin after extra laptop 8.75->8.8 got '+txt('#readWeight'));
  ok(txt('#scaleVerdict').includes('Over by 1.8 kg'),'over by 1.75->1.8 got '+txt('#scaleVerdict'));
  ok(txt('#statFee')==='₹1,200','fee 2kg x 600 got '+txt('#statFee'));
  ok(txt('#statFlags')==='3','flags 3 when cabin over');
  // remove it back
  click($('[data-dec="laptop"]'));
  ok(txt('#statFee')==='₹0','fee back to 0');
  // dec floor at zero
  click($('[data-dec="camera"]'));click($('[data-dec="camera"]'));
  ok(JSON.parse(w.localStorage.getItem('bagkit-v1')).bags.cabin.camera===0,'qty floor zero');
  // switch to check bag
  click($('[data-bag="check"]'));
  ok(txt('#readLabel').includes('CHECK-IN'),'check tab label');
  ok(txt('#itemsTitle').includes('check-in'),'items title check');
  ok(txt('#readWeight')==='9.5 kg','check readout');
  // move heaviest from check (gifts 1.0) to cabin: cabin 7.95 over .95 fee 600; check 8.45
  click($('#moveHeavy'));
  ok(txt('#statCabin')==='8.0 kg','cabin after move 7.95->8.0 got '+txt('#statCabin'));
  ok(txt('#statCheck')==='8.5 kg','check after move 8.45->8.5 got '+txt('#statCheck'));
  ok(txt('#statFee')==='₹600','fee after move ceil(.95)=1x600 got '+txt('#statFee'));
  // preset intl: limits 7/23 fee 1200 -> cabin over .95 fee 1200
  click($('[data-preset="intl"]'));
  ok($('#checkLimit').value==='23','intl check limit 23');
  ok(txt('#statFee')==='₹1,200','intl fee rate applied got '+txt('#statFee'));
  // cabin only preset: check limit 0, check bag 8.45 over, fee ceil(8.45)=9*600=5400 + cabin ceil(.95)*600=600 => 6000
  click($('[data-preset="cabinonly"]'));
  ok($('#checkLimit').value==='0','cabinonly check 0');
  ok(txt('#statFee')==='₹6,000','cabinonly fee got '+txt('#statFee'));
  ok(txt('#scaleVerdict').includes('no check-in bag'),'no check-in verdict');
  // back to domestic
  click($('[data-preset="domestic"]'));
  ok($('#cabinLimit').value==='7'&&$('#checkLimit').value==='15','domestic limits restored');
  // custom limit edit switches preset
  set('#cabinLimit','10');
  ok(JSON.parse(w.localStorage.getItem('bagkit-v1')).preset==='custom','custom preset on edit');
  ok(txt('#statFee')==='₹0','fee 0 with 10kg cabin limit');
  set('#cabinLimit','7');
  // size: cabin 54x37x21 total 112, depth over
  ok(txt('#cabinSizeRows').includes('112 cm'),'cabin linear 112');
  ok(txt('#cabinSizeRows').includes('1 cm over'),'depth 1cm over');
  set('#cD','20');
  ok(!txt('#cabinSizeRows').includes('cm over'),'depth fixed no over');
  ok(txt('#statFlags')==='2','flags: cabin over weight + liquid =2 got '+txt('#statFlags'));
  // check size 70+45+28=143 within 158
  ok(txt('#checkSizeRows').includes('143 cm'),'check linear 143');
  set('#kL','90'); // 90+45+28=163 over by 5
  ok(txt('#checkSizeRows').includes('5 cm over'),'check oversize 5');
  set('#kL','70');
  // liquids default 100+80+50+200=430, one big
  ok(txt('#liquidVerdict').includes('over 100 ml'),'liquid big warning');
  ok($$('#liquidRows .row').length===4,'4 bottles');
  // remove the 200ml (index 3)
  click($('[data-del-liquid="3"]'));
  ok(txt('#liquidVerdict').includes('230 ml total'),'liquids 230 after remove got '+txt('#liquidVerdict'));
  ok(txt('#liquidVerdict').includes('within the 100 ml rule'),'liquids ok verdict');
  // add invalid then valid
  set('#liquidInput','');click($('#addLiquid'));
  ok($$('#liquidRows .row').length===3,'invalid bottle not added');
  set('#liquidInput','75');click($('#addLiquid'));
  ok($$('#liquidRows .row').length===4,'75ml added');
  ok(txt('#liquidVerdict').includes('305 ml total'),'liquids 305');
  // power bank 20000*3.7/1000=74
  ok(txt('#whValue')==='74 Wh','74Wh got '+txt('#whValue'));
  ok(txt('#whPill')==='Cabin OK','wh pill ok');
  set('#mah','30000'); // 111Wh approval
  ok(txt('#whValue')==='111 Wh','111Wh');
  ok(txt('#whPill')==='Approval needed','approval pill');
  set('#mah','50000'); //185 do not fly
  ok(txt('#whValue')==='185 Wh','185Wh');
  ok(txt('#whPill')==='Do not fly','do not fly pill');
  set('#mah','20000');
  ok(txt('#whValue')==='74 Wh','back to 74');
  // lookup search + filter
  set('#search','scissors');
  ok($$('#lookGrid .look').length===1,'search scissors 1');
  set('#search','battery');
  ok($$('#lookGrid .look').length>=1,'search battery matches');
  set('#search','zzzz');
  ok($$('#lookGrid .look').length===0,'search no match');
  ok(txt('#lookCount').includes('0 of 24'),'count 0 of 24');
  set('#search','');
  click($('[data-look="cabin"]'));
  const cabinCount=$$('#lookGrid .look').length;
  ok(cabinCount===8,'cabin-only items 8 got '+cabinCount);
  click($('[data-look="all"]'));
  ok($$('#lookGrid .look').length===24,'all filter restores 24');
  // checklist
  const first=$('[data-check="0"]');first.checked=true;first.dispatchEvent(new w.Event('change',{bubbles:true}));
  ok(txt('#checkLabel').includes('1 of 10'),'checklist 1 of 10');
  ok(txt('#checkPct')==='10% ready','10 percent');
  // save trip
  set('#tripName','Kochi for Christmas');click($('#saveTrip'));
  ok($$('#tripRows .row').length===1,'trip saved');
  ok(txt('#tripRows').includes('Kochi for Christmas'),'trip name shown');
  click($('[data-del-trip="0"]'));
  ok($$('#tripRows .row').length===0,'trip deleted');
  // clear active bag (check)
  click($('#clearBag'));
  ok(txt('#statCheck')==='3.6 kg','check emptied to empty-bag weight got '+txt('#statCheck'));
  // remove samples
  click($('#removeSamples'));
  ok(txt('#statCabin')==='2.8 kg','cabin emptied by remove samples');
  ok($$('#liquidRows .row').length===0,'liquids cleared');
  click($('#removeSamples'));
  ok(txt('#statCabin')==='2.8 kg','second remove samples no-op');
  // erase two-tap
  click($('#eraseBtn'));ok(txt('#eraseBtn').includes('Tap again'),'erase armed');
  click($('#eraseBtn'));
  ok(txt('#statCabin')==='7.0 kg','erase restores seed cabin');
  ok(txt('#statFlags')==='2','erase restores flags');
  ok(errors.length===0,'zero uncaught errors: '+errors.join(' | '));
 }catch(e){fail++;fails.push('EXCEPTION '+e.stack)}
 console.log('PASS '+pass+' FAIL '+fail);
 fails.forEach(f=>console.log('FAIL:',f));
 process.exit(fail?1:0);
},600);
