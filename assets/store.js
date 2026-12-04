/* Periza Couture storefront (demo). Single-page app on hash routes; data from assets/data.js */
(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const {money,date,dtime,SIZES,CATS,OCCASIONS,STATUSES}=HT;
const WA='919311245297',im=k=>'img/'+k+'.jpg',still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const app=$('#app');
let cart=HT.read(HT.K.cart,[]),wish=HT.read(HT.K.wish,[]),user=HT.read(HT.K.user,null),recent=HT.read('pz3_recent',[]);
const saveCart=()=>{HT.write(HT.K.cart,cart);badges()};
const saveWish=()=>{HT.write(HT.K.wish,wish);badges()};
const allP=()=>HT.products();const livP=()=>allP().filter(p=>p.published!==false);
const byId=id=>allP().find(p=>p.id===id),bySlug=s=>allP().find(p=>p.slug===s);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const stockOf=(p,s)=>p.mto?999:((p.stock&&p.stock[s])||0);
function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('on'),2600)}
window.toast=toast;
const mdl=(html)=>{const m=$('#mdl');m.innerHTML=`<div class="in"><button class="x" data-closem aria-label="Close">×</button>${html}</div>`;m.classList.add('on');document.body.style.overflow='hidden'};
const closeM=()=>{$('#mdl').classList.remove('on');if(!$('#bag').classList.contains('on'))document.body.style.overflow=''};

/* ---------- pricing ---------- */
function lines(){return cart.map(c=>{const p=byId(c.pid);return p?{...c,p,line:p.price*c.qty}:null}).filter(Boolean)}
function calc(o={}){const L=lines(),S=HT.settings(),sub=L.reduce((a,b)=>a+b.line,0);
 let disc=0,code=(o.code||'').toUpperCase(),cp=null,msg='';
 if(code){cp=HT.coupons().find(c=>c.code===code&&c.active);if(!cp)msg='This code is not valid.';else if(sub<cp.min){msg='Add '+money(cp.min-sub)+' more to use '+code+'.';cp=null}else{disc=cp.type==='percent'?Math.round(sub*cp.value/100):cp.type==='flat'?cp.value:0}}
 const intl=o.country&&o.country!=='India',method=o.method||(intl?'International':'Standard');
 let fee=0;if(method==='Standard')fee=sub-disc>=S.ship.freeAbove||(cp&&cp.type==='ship')?0:S.ship.standard;if(method==='Express')fee=S.ship.express;
 const total=sub-disc+fee;const mtoN=L.filter(x=>x.p.mto).length;
 return {L,sub,disc,fee,total,cp,code,msg,method,intl,mto:mtoN>0,free:S.ship.freeAbove,S,count:L.reduce((a,b)=>a+b.qty,0)}}

/* ---------- badges ---------- */
function badges(){const n=cart.reduce((a,b)=>a+b.qty,0);const b=$('#bagCount');b.hidden=!n;b.textContent=n;const w=$('#wishCount');w.hidden=!wish.length;w.textContent=wish.length;$('#mbBag').textContent=n?'Bag ('+n+')':'Bag'}

/* ---------- product card ---------- */
function card(p){const out=!HT.inStock(p),w=wish.includes(p.id);
 return `<article class="card"><a class="ph" href="#/product/${p.slug}" aria-label="${esc(p.name)}"><img src="${im(p.a)}" alt="${esc(p.name)}" loading="lazy">${p.b?`<img class="b" src="${im(p.b)}" alt="" loading="lazy">`:''}${p.v?`<video data-hover="media/${p.v}.mp4" muted loop playsinline preload="none" aria-hidden="true"></video>`:''}<span class="tag">${out?'Sold out':p.compareAt?'Sale':p.tag}</span>
  <button class="wish" data-wish="${p.id}" aria-pressed="${w}" aria-label="Save ${esc(p.name)}"><svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg></button>
  <span class="qa"><button type="button" data-quick="${p.id}">Quick add</button></span></a>
  <a href="#/product/${p.slug}"><h4>${esc(p.name)}</h4></a><div class="pr"><b>${money(p.price)}</b>${p.compareAt?`<s>${money(p.compareAt)}</s>`:''}</div><span class="sw">${esc(p.colour)}</span></article>`}

/* hover a card to see the piece move (mouse only) */
if(matchMedia('(hover: hover)').matches&&!still){document.addEventListener('pointerover',e=>{const c=e.target.closest('.card');const v=c&&c.querySelector('video[data-hover]');if(!v||v._on)return;v._on=1;if(!v.src)v.src=v.dataset.hover;v.play().then(()=>v._on&&v.classList.add('on')).catch(()=>{});c.addEventListener('pointerleave',()=>{v._on=0;v.classList.remove('on');v.pause()},{once:true})})}

/* ---------- global click handling ---------- */
document.addEventListener('click',e=>{
 const w=e.target.closest('[data-wish]');if(w){e.preventDefault();e.stopPropagation();const id=+w.dataset.wish;wish=wish.includes(id)?wish.filter(x=>x!==id):[...wish,id];saveWish();$$(`[data-wish="${id}"]`).forEach(b=>b.setAttribute('aria-pressed',wish.includes(id)));toast(wish.includes(id)?'Saved to your wishlist':'Removed from wishlist');if(location.hash.startsWith('#/wishlist'))render();return}
 const q=e.target.closest('[data-quick]');if(q){e.preventDefault();e.stopPropagation();quick(+q.dataset.quick);return}
 if(e.target.closest('[data-closem]')||e.target===$('#mdl')){closeM();return}
 if(e.target.closest('[data-close]')||e.target.id==='scrim'){closeLayers();return}
 const a=e.target.closest('a[href^="#/"]');if(a){closeLayers();closeM()}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeLayers();closeM()}});
function closeLayers(){['#bag','#search'].forEach(s=>{$(s).classList.remove('on');$(s).setAttribute('aria-hidden','true')});$('#scrim').classList.remove('on');if(!$('#mdl').classList.contains('on'))document.body.style.overflow=''}
function openLayer(s){$(s).classList.add('on');$(s).setAttribute('aria-hidden','false');$('#scrim').classList.add('on');document.body.style.overflow='hidden'}

/* ---------- cart ops ---------- */
function addToCart(pid,size,qty=1){const p=byId(pid);const ex=cart.find(c=>c.pid===pid&&c.size===size);const have=ex?ex.qty:0;
 if(!p.mto&&have+qty>stockOf(p,size)){toast('Only '+stockOf(p,size)+' left in size '+size);return false}
 ex?ex.qty+=qty:cart.push({pid,size,qty});saveCart();return true}
function quick(id){const p=byId(id);if(p.mto||HT.inStock(p)){mdl(`<h3>${esc(p.name)}</h3><p style="color:var(--muted)">${money(p.price)} · choose your size</p><div class="szrow" id="qsz" style="margin:18px 0">${p.sizes.map(s=>{const o=stockOf(p,s)<1;return `<button class="sz${o?' out':''}" ${o?'disabled':''} data-s="${s}">${s}</button>`}).join('')}</div><button class="btn dark" id="qadd" style="width:100%">Add to bag</button><a class="link" style="display:inline-block;margin-top:16px" href="#/product/${p.slug}">View full details</a>`);
  let sel='';$$('#qsz .sz').forEach(b=>b.onclick=()=>{sel=b.dataset.s;$$('#qsz .sz').forEach(x=>x.setAttribute('aria-pressed',x===b))});
  $('#qadd').onclick=()=>{if(!sel){toast('Please choose a size');return}if(addToCart(id,sel)){closeM();openBag()}}}else toast('This piece is sold out')}

/* ---------- bag drawer ---------- */
function bagHTML(){const t=calc();if(!t.L.length)return {items:'<div class="bagempty"><span class="ser">Your bag is empty</span>Find a piece you love and it will wait for you here.<br><a class="btn dark" style="margin-top:22px" href="#/shop">Shop new arrivals</a></div>',foot:''};
 const left=Math.max(0,t.free-t.sub),pct=Math.min(100,t.sub/t.free*100);
 return {items:`<div style="padding:14px 0 6px;font-size:12.5px;color:var(--muted)">${left>0?`Add <b style="color:var(--ink);font-weight:500">${money(left)}</b> more for free shipping in India`:'You have free shipping in India'}<div class="freebar"><i style="width:${pct}%"></i></div></div>`+t.L.map((l,i)=>`<div class="it"><a href="#/product/${l.p.slug}"><img src="${im(l.p.a)}" alt=""></a><div><h4>${esc(l.p.name)}</h4><small>Size ${l.size} · ${l.p.mto?'Made to order':'Ready to ship'}</small><div class="qty"><button data-bq="${i}" data-d="-1" aria-label="Less">−</button><span>${l.qty}</span><button data-bq="${i}" data-d="1" aria-label="More">+</button></div></div><div style="text-align:right"><div>${money(l.line)}</div><button class="rm" data-brm="${i}">Remove</button></div></div>`).join(''),
  foot:`<div class="row"><span>Subtotal</span><span>${money(t.sub)}</span></div><div class="row"><span>Shipping</span><span>Calculated at checkout</span></div><a class="btn dark" href="#/checkout">Checkout</a><a class="btn ghost" style="margin-top:8px" href="#/cart">View bag</a>`}}
function renderBag(){const h=bagHTML();$('#bagItems').innerHTML=h.items;$('#bagFoot').innerHTML=h.foot;$('#bagFoot').style.display=h.foot?'':'none';
 $$('[data-bq]').forEach(b=>b.onclick=()=>{const c=cart[+b.dataset.bq],p=byId(c.pid),n=c.qty+ +b.dataset.d;if(n<1)return;if(!p.mto&&n>stockOf(p,c.size)){toast('Only '+stockOf(p,c.size)+' left');return}c.qty=n;saveCart();renderBag()});
 $$('[data-brm]').forEach(b=>b.onclick=()=>{cart.splice(+b.dataset.brm,1);saveCart();renderBag()})}
function openBag(){renderBag();openLayer('#bag')}
$('#openBag').onclick=openBag;$('#mbBag').onclick=e=>{e.preventDefault();openBag()};

/* ---------- search ---------- */
function doSearch(){const v=$('#q').value.toLowerCase().trim();const r=livP().filter(p=>!v||(p.name+' '+HT.catName(p.cat)+' '+p.colour+' '+p.occ.join(' ')).toLowerCase().includes(v)).slice(0,6);
 $('#sres').innerHTML=r.map(p=>`<a href="#/product/${p.slug}"><img src="${im(p.a)}" alt=""><span>${esc(p.name)}</span><small style="color:var(--muted)">${money(p.price)}</small></a>`).join('')||'<p class="note">No pieces match. Try "lehenga" or "drape".</p>'}
$('#openSearch').onclick=()=>{openLayer('#search');setTimeout(()=>$('#q').focus(),300);doSearch()};$('#closeSearch').onclick=closeLayers;$('#q').oninput=doSearch;
$('#q').addEventListener('keydown',e=>{if(e.key==='Enter'&&$('#q').value.trim()){closeLayers();location.hash='#/search?q='+encodeURIComponent($('#q').value.trim())}});
$('#wishBtn').onclick=()=>{location.hash='#/wishlist'};
$('#acctBtn').onclick=()=>{location.hash=user?'#/account':'#/account'};

/* ---------- shared bits ---------- */
const crumbs=a=>`<nav class="crumbs wrap" aria-label="Breadcrumb"><a href="#/">Home</a>${a.map(([t,h])=>`<span>/</span>${h?`<a href="${h}">${t}</a>`:t}`).join('')}</nav>`;
function stitle(k,h,p){return `<div class="stitle"><p class="caps gold">${k}</p><h2>${h}</h2>${p?`<p>${p}</p>`:''}</div>`}
function stats(){}
function apptForm(){return `<form id="apptForm" class="fgrid" novalidate>
 <div class="f"><label for="an">Your name</label><input id="an" required autocomplete="name"></div>
 <div class="f"><label for="ap">Phone</label><input id="ap" type="tel" inputmode="tel" autocomplete="tel" placeholder="+91"></div>
 <div class="f"><label for="ad">Preferred date</label><input id="ad" type="date" min="${new Date().toISOString().slice(0,10)}"></div>
 <div class="f"><label for="ao">Occasion</label><select id="ao"><option>Wedding / bridal</option><option>Reception</option><option>Sangeet</option><option>Mehendi / Haldi</option><option>Cocktail</option><option>Engagement</option><option>Something else</option></select></div>
 <div class="f full"><label>Time</label><div class="slots" id="slots"><button type="button" aria-pressed="true">12:00</button><button type="button" aria-pressed="false">14:00</button><button type="button" aria-pressed="false">16:00</button><button type="button" aria-pressed="false">18:00</button><button type="button" aria-pressed="false">Video call</button></div></div>
 <div class="f full"><label for="am">Anything we should know?</label><textarea id="am" rows="2" placeholder="Wedding date, colours you love, budget"></textarea></div></form>
 <button class="btn dark" id="apptBtn" type="button">Request appointment</button><p class="note">We confirm every slot on WhatsApp. Time slots are examples <span class="tbd">to confirm</span></p>`}
function bindAppt(){let slot='12:00';$$('#slots button').forEach(b=>b.onclick=()=>{slot=b.textContent;$$('#slots button').forEach(x=>x.setAttribute('aria-pressed',x===b))});
 $('#apptBtn').onclick=()=>{const n=$('#an').value.trim();if(!n){$('#an').focus();toast('Please add your name');return}
  const a={id:'AP-'+(210+HT.appts().length),name:n,phone:$('#ap').value.trim(),date:$('#ad').value,time:slot,occasion:$('#ao').value,note:$('#am').value.trim(),status:'Requested',created:Date.now()};
  const all=HT.appts();all.unshift(a);HT.saveAppts(all);
  const m='Hi Periza Couture, I just requested an appointment on your website ('+a.id+').\nName: '+a.name+'\nDate: '+(a.date||'flexible')+' at '+slot+'\nOccasion: '+a.occasion+(a.note?'\nNote: '+a.note:'');
  $('#apptForm').outerHTML=`<div class="banner" style="margin-top:30px"><b>Request received (${a.id}).</b> The studio will confirm your slot. You can also message us now.</div>`;$('#apptBtn').outerHTML=`<a class="btn dark" target="_blank" rel="noopener" href="https://wa.me/${WA}?text=${encodeURIComponent(m)}">Confirm on WhatsApp</a>`}}
function promises(){return `<section class="prom"><div><b>Made to measure</b><span>Every piece is made to your measurements.</span></div><div><b>By appointment</b><span>Fittings at the Chhatarpur studio.</span></div><div><b>Insured shipping</b><span>Across India and worldwide.</span></div><div><b>Secure payment</b><span>UPI, cards and netbanking <span class="tbd">gateway to connect</span></span></div></section>`}

/* ---------- HOME (assets/home.js) ---------- */
function home(){if(window.__scrubOff){window.__scrubOff();window.__scrubOff=null}window.PZHome({app,livP,money,apptForm,bindAppt,esc,addToCart,openBag,toast})}
function vids(){const vio=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(e.isIntersecting&&!still)v.play().catch(()=>{});else v.pause()}),{threshold:.2});$$('video[data-autoplay]').forEach(v=>vio.observe(v));
 const hv=$('#heroVid');if(hv){if(innerWidth<760){hv.poster='media/hero_m.jpg';hv.src='media/hero_m.mp4';hv.previousElementSibling.src='media/hero_m.jpg'}if(still)hv.pause()}
 $$('video').forEach(v=>v.addEventListener('playing',()=>{const p=v.previousElementSibling;if(p&&p.classList.contains('poster'))p.style.opacity=0}));
 const touch=matchMedia('(hover: none)').matches;$$('.reel').forEach(r=>{const v=r.querySelector('video');if(!touch){r.addEventListener('mouseenter',()=>v.play().catch(()=>{}));r.addEventListener('mouseleave',()=>v.pause())}});
 if(touch){const so=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target.querySelector('video');e.intersectionRatio>.7&&!still?v.play().catch(()=>{}):v.pause()}),{threshold:[0,.7]});$$('.reel').forEach(r=>so.observe(r))}}

/* ---------- COLLECTION ---------- */
const PRICE_BANDS=[['Under ₹30,000',0,30000],['₹30,000 – ₹60,000',30000,60000],['₹60,000 – ₹1,00,000',60000,100000],['Above ₹1,00,000',100000,1e9]];
function shop(cat,q){const all=livP();const cname=cat&&cat!=='all'?HT.catName(cat):'All pieces';document.title=cname+' | Periza Couture';
 const st={cat:cat||'all',sort:q.sort||'featured',occ:q.occ||'',band:q.band==null?'':+q.band,rts:q.rts==='1',sale:q.sale==='1'};
 app.innerHTML=crumbs([['Shop',cat?'#/shop':''],...(cat?[[cname]]:[])])+`<div class="wrap page"><div class="colhead"><div><p class="caps gold">${cat?'Collection':'New arrivals'}</p><h1 class="ptitle">${cname}</h1><p class="psub" id="cnt"></p></div>
 <div class="coltools"><button class="btn ghost fbtn" id="fbtn">Filters</button><select class="sel" id="sort" aria-label="Sort"><option value="featured">Featured</option><option value="new">New first</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option></select></div></div>
 <div class="collayout"><aside class="filters" id="filters"></aside><div><div class="grid colgrid" id="pgrid"></div></div></div></div>`;
 $('#sort').value=st.sort;
 const list=()=>{let r=all.filter(p=>(st.cat==='all'||p.cat===st.cat)&&(!st.occ||p.occ.includes(st.occ))&&(st.band===''||(p.price>=PRICE_BANDS[st.band][1]&&p.price<PRICE_BANDS[st.band][2]))&&(!st.rts||(!p.mto&&HT.inStock(p)))&&(!st.sale||p.compareAt));
  if(st.sort==='price-asc')r.sort((a,b)=>a.price-b.price);if(st.sort==='price-desc')r.sort((a,b)=>b.price-a.price);if(st.sort==='new')r.sort((a,b)=>b.id-a.id);return r};
 const draw=()=>{const r=list();$('#pgrid').innerHTML=r.map(card).join('')||'<div class="nores" style="grid-column:1/-1"><p class="ser" style="font-size:28px;color:var(--ink)">No pieces match these filters</p><p style="margin-top:10px">Try removing a filter.</p></div>';$('#cnt').textContent=r.length+' piece'+(r.length===1?'':'s');
  $('#filters').innerHTML=`<div class="fgroup"><h6>Category</h6>${[['all','All pieces'],...CATS].map(c=>`<a class="fopt" href="#/shop${c[0]==='all'?'':'/'+c[0]}" style="${st.cat===c[0]?'color:var(--w700);font-weight:500':''}">${c[1]}<em>${all.filter(p=>c[0]==='all'||p.cat===c[0]).length}</em></a>`).join('')}</div>
  <div class="fgroup"><h6>Occasion</h6>${OCCASIONS.map(o=>`<label class="fopt"><input type="radio" name="occ" value="${o}" ${st.occ===o?'checked':''}>${o}</label>`).join('')}${st.occ?'<button class="link" id="clrocc" style="margin-top:8px">Clear</button>':''}</div>
  <div class="fgroup"><h6>Price</h6><div class="pricebtns">${PRICE_BANDS.map((b,i)=>`<button data-band="${i}" aria-pressed="${st.band===i}">${b[0]}</button>`).join('')}</div></div>
  <div class="fgroup"><h6>Availability</h6><label class="fopt"><input type="checkbox" id="frts" ${st.rts?'checked':''}>Ready to ship</label><label class="fopt"><input type="checkbox" id="fsale" ${st.sale?'checked':''}>On sale</label></div>`;
  $$('[name=occ]').forEach(i=>i.onchange=()=>{st.occ=i.value;draw()});const c=$('#clrocc');if(c)c.onclick=()=>{st.occ='';draw()};
  $$('[data-band]').forEach(b=>b.onclick=()=>{st.band=st.band===+b.dataset.band?'':+b.dataset.band;draw()});$('#frts').onchange=e=>{st.rts=e.target.checked;draw()};$('#fsale').onchange=e=>{st.sale=e.target.checked;draw()}};
 $('#sort').onchange=e=>{st.sort=e.target.value;draw()};$('#fbtn').onclick=()=>$('#filters').classList.toggle('on');draw()}

/* ---------- SEM0 1 L0 0.34 Q0.0000 0.2680 0.0391 0.2288 Q0.0563 0.1456 0.1412 0.1482 Q0.1879 0.0522 0.2906 0.0816 Q0.3610 0.0000 0.5000 0.0000 Q0.6390 0.0000 0.7094 0.0816 Q0.8121 0.0522 0.8588 0.1482 Q0.9437 0.1456 0.9609 0.2288 Q1.0000 0.2680 1.0000 0.3400 L1 1 Z / WISHLIST ---------- */
function searchPage(_,q){const v=(q.q||'').toLowerCase();const r=livP().filter(p=>(p.name+' '+HT.catName(p.cat)+' '+p.colour+' '+p.occ.join(' ')).toLowerCase().includes(v));document.title='Search | Periza Couture';
 app.innerHTML=crumbs([['Search']])+`<div class="wrap page"><p class="caps gold">Search</p><h1 class="ptitle">Results for “${esc(q.q||'')}”</h1><p class="psub">${r.length} piece${r.length===1?'':'s'}</p><div class="grid colgrid" style="margin-top:36px">${r.map(card).join('')||'<p class="nores" style="grid-column:1/-1">Nothing found. Try “lehenga” or “drape”.</p>'}</div></div>`}
function wishlist(){document.title='Wishlist | Periza Couture';const r=wish.map(byId).filter(Boolean);
 app.innerHTML=crumbs([['Wishlist']])+`<div class="wrap page"><p class="caps gold">Saved</p><h1 class="ptitle">Your wishlist</h1>${r.length?`<div class="grid colgrid" style="margin-top:36px">${r.map(card).join('')}</div>`:'<div class="emptycart"><h2>Nothing saved yet</h2><p class="psub" style="margin:0 auto 22px">Tap the heart on any piece to save it.</p><a class="btn dark" href="#/shop">Browse the collection</a></div>'}</div>`}

/* ---------- PRODUCT ---------- */
function product(slug){const p=bySlug(slug);if(!p||p.published===false){app.innerHTML=`<div class="wrap page nores"><h1 class="ptitle">Piece not found</h1><a class="btn dark" href="#/shop">Back to the collection</a></div>`;return}
 document.title=p.name+' | Periza Couture';recent=[p.id,...recent.filter(x=>x!==p.id)].slice(0,8);HT.write('pz3_recent',recent);
 const imgs=[p.a,p.b].filter(Boolean);let sel=p.sizes.length<2?p.sizes[0]:'',qty=1,cur=0;const out=!HT.inStock(p);
 const sizeBtn=s=>{const n=stockOf(p,s),o=!p.mto&&n<1;return `<button class="sz${o?' out':''}" data-sz="${s}" ${o?'disabled aria-disabled="true"':''} aria-pressed="false">${s}${!p.mto&&n>0&&n<=2?`<small>${n} left</small>`:''}</button>`};
 const rel=livP().filter(x=>x.id!==p.id&&(x.cat===p.cat||x.occ.some(o=>p.occ.includes(o)))).slice(0,4);const rv=recent.filter(x=>x!==p.id).map(byId).filter(Boolean).slice(0,4);
 app.innerHTML=crumbs([['Shop','#/shop'],[HT.catName(p.cat),'#/shop/'+p.cat],[esc(p.name)]])+`<div class="wrap"><div class="pdp"><div class="gal"><div class="thumbs">${imgs.map((k,i)=>`<button data-th="${i}" aria-current="${i===0}" aria-label="Photo ${i+1}"><img src="${im(k)}" alt=""></button>`).join('')}</div><div class="main" id="main"><span class="tag">${out?'Sold out':p.compareAt?'Sale':p.tag}</span><img id="mainimg" src="${im(p.a)}" alt="${esc(p.name)}"></div></div>
 <div class="info"><p class="caps gold">${HT.catName(p.cat)} · ${esc(p.colour)}</p><h1>${esc(p.name)}</h1><div class="price"><b style="font-weight:400">${money(p.price)}</b>${p.compareAt?`<s>${money(p.compareAt)}</s><span class="pill warn">Save ${money(p.compareAt-p.price)}</span>`:''}<small>Inclusive of taxes <span class="tbd">to confirm</span></small></div>
 <p class="lead">${esc(p.blurb)}</p>
 <div class="opt"><div class="lbl"><span>Size</span><a data-sg>Size guide</a></div><div class="szrow" id="szrow">${p.sizes.map(sizeBtn).join('')}${p.mto?'<button class="sz" data-sz="Custom" aria-pressed="false">Custom</button>':''}</div><p class="note" id="szmsg" style="margin-top:8px"></p></div>
 ${p.mto?`<div class="mto"><b>Made to order.</b> Stitched to your measurements in about <b>${p.weeks} weeks</b>. We confirm your measurements on WhatsApp after you order. <span class="tbd">timeline to confirm</span></div>`:`<div class="mto"><b>Ready to ship.</b> Dispatched in 2 to 3 working days from Delhi. <span class="tbd">to confirm</span></div>`}
 <div class="buy"><div class="qtyb"><button id="qm" aria-label="Less">−</button><span id="qn">1</span><button id="qp" aria-label="More">+</button></div><button class="btn dark" id="addb" ${out?'disabled':''}>${out?'Sold out':'Add to bag'}</button></div>
 <div class="buy2"><button class="btn ghost" id="buynow" ${out?'disabled':''}>Buy it now</button><a class="btn ghost" target="_blank" rel="noopener" href="https://wa.me/${WA}?text=${encodeURIComponent('Hi Periza Couture, I am interested in: '+p.name+' ('+p.sku+')')}">Ask the studio on WhatsApp</a></div>
 <div class="opt"><div class="lbl"><span>Delivery estimate</span></div><div class="pin"><input id="pin" inputmode="numeric" maxlength="6" placeholder="Enter pincode" aria-label="Pincode"><button class="btn ghost" id="pinb">Check</button></div><div class="pinres" id="pinres"></div></div>
 <div class="trust"><div>Ships worldwide</div><div>Made to measure</div><div>Secure checkout</div></div>
 <div class="acc"><details open><summary>Details</summary><ul><li>Colour: ${esc(p.colour)}</li><li>SKU: ${p.sku}</li><li>Occasion: ${p.occ.join(', ')}</li><li>${p.mto?'Made to order':'Ready to ship'}</li></ul></details><details><summary>Fabric &amp; care</summary><p>Fabric and care details are shared by the studio at order. <span class="tbd">to confirm</span></p></details><details><summary>Shipping</summary><p>Ships worldwide. Standard delivery within India is free above ${money(HT.settings().ship.freeAbove)}. International rates are quoted by the studio.</p></details><details><summary>Returns &amp; exchanges</summary><p>Made-to-order pieces are customised. Exchange and return terms are shared at order. <span class="tbd">policy to confirm</span></p></details></div></div></div>
 ${p.v?`<div class="pfilm"><div class="arch"><div class="clip">${PZFilms.film(p.v,'',p.name+' in motion')}</div><svg viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true"><path d="M0 1 L0 0.34 Q0.0000 0.2680 0.0391 0.2288 Q0.0563 0.1456 0.1412 0.1482 Q0.1879 0.0522 0.2906 0.0816 Q0.3610 0.0000 0.5000 0.0000 Q0.6390 0.0000 0.7094 0.0816 Q0.8121 0.0522 0.8588 0.1482 Q0.9437 0.1456 0.9609 0.2288 Q1.0000 0.2680 1.0000 0.3400 L1 1 Z"/></svg></div><div><p class="eyebrow">In motion</p><h2>See it <em>turn</em></h2><p>The film from the label's own shoot, so you can judge the fall, the flare and the work before you visit.</p><a class="btn lt" href="#/appointment">Try it at the studio</a></div></div>`:''}
 ${rel.length?`<div class="rel">${stitle('You may also love','Complete the look')}<div class="grid">${rel.map(card).join('')}</div></div>`:''}${rv.length?`<div class="rel">${stitle('Recently viewed','Pick up where you left off')}<div class="grid">${rv.map(card).join('')}</div></div>`:''}</div>
 <div class="stickybuy"><b>${money(p.price)}</b><button class="btn dark" id="addb2" ${out?'disabled':''}>${out?'Sold out':'Add to bag'}</button></div>`;
 document.body.classList.add('pdpm');PZFilms.films(app);
 $$('[data-th]').forEach(b=>b.onclick=()=>{cur=+b.dataset.th;$('#mainimg').src=im(imgs[cur]);$$('[data-th]').forEach(x=>x.setAttribute('aria-current',x===b))});
 const mn=$('#main');mn.onmousemove=e=>{if(innerWidth<900)return;const r=mn.getBoundingClientRect(),i=$('#mainimg');mn.classList.add('zoom');i.style.transformOrigin=((e.clientX-r.left)/r.width*100)+'% '+((e.clientY-r.top)/r.height*100)+'%'};mn.onmouseleave=()=>mn.classList.remove('zoom');
 $$('[data-sz]').forEach(b=>b.onclick=()=>{if(b.disabled)return;sel=b.dataset.sz;$$('[data-sz]').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#szmsg').textContent=sel==='Custom'?'We will take your measurements on WhatsApp after you order.':''});
 $('#qm').onclick=()=>{qty=Math.max(1,qty-1);$('#qn').textContent=qty};$('#qp').onclick=()=>{qty=Math.min(5,qty+1);$('#qn').textContent=qty};
 const need=()=>{if(!sel){$('#szmsg').textContent='Please choose a size.';$('#szmsg').style.color='#c0392b';$('#szrow').scrollIntoView({block:'center',behavior:'smooth'});return false}return true};
 const add=go=>{if(!need())return;if(addToCart(p.id,sel,qty)){go?location.hash='#/checkout':openBag()}};
 $('#addb').onclick=()=>add(false);$('#addb2').onclick=()=>add(false);$('#buynow').onclick=()=>add(true);
 $('[data-sg]').onclick=sizeGuide;
 $('#pinb').onclick=()=>{const v=$('#pin').value.trim();const r=$('#pinres');if(!/^\d{6}$/.test(v)){r.style.color='#c0392b';r.textContent='Enter a valid 6-digit pincode.';return}r.style.color='#2c6b43';const ncr=/^(110|122|201)/.test(v);
  r.textContent=p.mto?'Delivery in about '+p.weeks+' weeks after you order, then '+(ncr?'2 to 3':'4 to 6')+' days in transit.':'Delivery in '+(ncr?'3 to 5':'5 to 8')+' working days to '+v+'.'};
 vids()}
function sizeGuide(){mdl(`<h3>Size guide</h3><p class="note" style="margin-bottom:14px">Sample chart in inches. <span class="tbd">studio to confirm</span> Every made-to-order piece is stitched to your own measurements.</p><table class="sizes"><tr><th>Size</th><th>Bust</th><th>Waist</th><th>Hip</th></tr>${[['XS',32,26,35],['S',34,28,37],['M',36,30,39],['L',38,32,41],['XL',40,34,43],['XXL',42,36,45]].map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('')}</table><a class="btn dark" style="width:100%;margin-top:22px" target="_blank" rel="noopener" href="https://wa.me/${WA}?text=${encodeURIComponent('Hi Periza Couture, can you help me with my size?')}">Ask the studio for help</a>`)}

/* ---------- CART PAGE ---------- */
let cartCode='';
function cartPage(){document.title='Your bag | Periza Couture';document.body.classList.remove('pdpm');const t=calc({code:cartCode});
 if(!t.L.length){app.innerHTML=crumbs([['Bag']])+`<div class="wrap page"><div class="emptycart"><h2>Your bag is empty</h2><p class="psub" style="margin:0 auto 24px">Find a piece you love and it will wait for you here.</p><a class="btn dark" href="#/shop">Shop new arrivals</a></div></div>`;return}
 const left=Math.max(0,t.free-t.sub);
 app.innerHTML=crumbs([['Bag']])+`<div class="wrap page"><p class="caps gold">Shopping bag</p><h1 class="ptitle">Your bag <span style="color:var(--muted);font-size:.5em">(${t.count})</span></h1><div class="cartgrid"><div>
 <div style="font-size:13px;color:var(--muted);padding:6px 0">${left>0?`Add <b style="color:var(--ink);font-weight:500">${money(left)}</b> more for free shipping in India`:'You have free shipping in India'}<div class="freebar"><i style="width:${Math.min(100,t.sub/t.free*100)}%"></i></div></div>
 ${t.L.map((l,i)=>`<div class="line"><a href="#/product/${l.p.slug}"><img src="${im(l.p.a)}" alt=""></a><div><h4>${esc(l.p.name)}</h4><small>${esc(l.p.colour)} · Size ${l.size}<br>${l.p.mto?'Made to order · about '+l.p.weeks+' weeks':'Ready to ship'}</small><div class="qty" style="margin-top:14px"><button data-cq="${i}" data-d="-1" aria-label="Less">−</button><span>${l.qty}</span><button data-cq="${i}" data-d="1" aria-label="More">+</button></div><button class="rm" data-crm="${i}">Remove</button></div><div style="text-align:right;font-size:16px">${money(l.line)}${l.qty>1?`<small>${money(l.p.price)} each</small>`:''}</div></div>`).join('')}
 <div class="f" style="margin-top:26px"><label for="onote" style="font-size:10px;letter-spacing:.22em;text-transform:uppercase;color:var(--muted)">Order note (event date, measurements, gift message)</label><textarea id="onote" rows="3" style="border:1px solid var(--line);padding:12px;font-size:15px;outline:none;width:100%;margin-top:8px">${esc(HT.read('pz3_note',''))}</textarea></div></div>
 <aside class="box"><h3>Order summary</h3><div class="sumrow"><span>Subtotal</span><span>${money(t.sub)}</span></div>${t.disc?`<div class="sumrow dis"><span>Discount (${t.code})</span><span>− ${money(t.disc)}</span></div>`:''}<div class="sumrow"><span>Shipping</span><span>Calculated at checkout</span></div>
 <div class="coupon"><input id="cc" placeholder="Discount code" value="${esc(cartCode)}" aria-label="Discount code"><button class="btn ghost" id="ca">Apply</button></div>${t.msg?`<p class="note" style="color:#c0392b;margin:-6px 0 10px">${t.msg}</p>`:cartCode&&t.cp?`<p class="note" style="color:#2c6b43;margin:-6px 0 10px">${esc(t.cp.note)}</p>`:`<p class="note" style="margin:-6px 0 10px">Try WELCOME10 on orders above ₹20,000.</p>`}
 <div class="sumrow tot"><span>Estimated total</span><span>${money(t.sub-t.disc)}</span></div>${t.mto?`<p class="note">Made-to-order pieces can be reserved with a ${t.S.advancePct}% advance at checkout.</p>`:''}
 <a class="btn dark" style="width:100%;margin-top:16px" href="#/checkout" id="gco">Proceed to checkout</a><a class="link" style="display:inline-block;margin-top:16px" href="#/shop">Continue shopping</a></aside></div></div>`;
 $$('[data-cq]').forEach(b=>b.onclick=()=>{const c=cart[+b.dataset.cq],p=byId(c.pid),n=c.qty+ +b.dataset.d;if(n<1)return;if(!p.mto&&n>stockOf(p,c.size)){toast('Only '+stockOf(p,c.size)+' left');return}c.qty=n;saveCart();cartPage()});
 $$('[data-crm]').forEach(b=>b.onclick=()=>{cart.splice(+b.dataset.crm,1);saveCart();cartPage()});
 $('#ca').onclick=()=>{cartCode=$('#cc').value.trim().toUpperCase();cartPage()};$('#onote').oninput=e=>HT.write('pz3_note',e.target.value)}

/* ---------- CHECKOUT ---------- */
const STATES=['Delhi','Haryana','Uttar Pradesh','Punjab','Rajasthan','Maharashtra','Karnataka','Gujarat','Uttarakhand','Chandigarh','Himachal Pradesh','Madhya Pradesh','West Bengal','Tamil Nadu','Telangana','Other'];
function checkout(){document.title='Checkout | Periza Couture';document.body.classList.remove('pdpm');
 if(!cart.length){location.hash='#/cart';return}
 const S=HT.settings(),u=user||{};const f={email:u.email||'',phone:'',name:u.name||'',addr:'',city:'',state:'Delhi',pin:'',country:'India',method:'Standard',pay:'upi',advance:false,code:cartCode};
 const draw=()=>{const t=calc({code:f.code,method:f.method,country:f.country});if(f.country!=='India'&&f.method!=='International')f.method='International';if(f.country==='India'&&f.method==='International')f.method='Standard';
  const T=calc({code:f.code,method:f.method,country:f.country}),payNow=T.mto&&f.advance?Math.round(T.total*S.advancePct/100):T.total;
  const ship=T.intl?[['International','International shipping','Quoted by the studio on WhatsApp after you order',0]]:[['Standard','Standard (7 to 10 days after dispatch)','Free above '+money(S.ship.freeAbove),null],['Express','Express (2 to 4 days after dispatch)','Priority courier',S.ship.express],...(f.state==='Delhi'?[['Studio pickup','Collect from the Chhatarpur studio','100 Feet Road',0]]:[])];
  app.innerHTML=`<div class="cohead2"><div class="in"><a class="brand" href="#/"><img src="img/logo.png" alt="Periza Couture" style="height:36px;width:auto"></a><span class="secure">Secure checkout (demo)</span><a class="link" href="#/cart">Back to bag</a></div></div>
  <div class="cogrid2"><form class="coform" id="coform" novalidate><div class="banner"><b>Demo checkout.</b> No real payment is taken. Orders you place here appear in the admin panel.</div>
  <div class="cosec"><h3><i>1</i>Contact</h3><div class="fl"><div class="f full"><input id="em" type="email" placeholder="Email" value="${esc(f.email)}" autocomplete="email"><small>Enter a valid email</small></div><div class="f full"><input id="ph" type="tel" placeholder="Phone (WhatsApp)" value="${esc(f.phone)}" autocomplete="tel"><small>Enter a valid phone number</small></div></div></div>
  <div class="cosec"><h3><i>2</i>Shipping address</h3><div class="fl"><div class="f full"><input id="nm" placeholder="Full name" value="${esc(f.name)}" autocomplete="name"><small>Required</small></div><div class="f full"><input id="ad" placeholder="Address" value="${esc(f.addr)}" autocomplete="street-address"><small>Required</small></div><div class="f"><input id="ct" placeholder="City" value="${esc(f.city)}"><small>Required</small></div><div class="f"><select id="co"><option ${f.country==='India'?'selected':''}>India</option><option ${f.country==='United Arab Emirates'?'selected':''}>United Arab Emirates</option><option ${f.country==='United Kingdom'?'selected':''}>United Kingdom</option><option ${f.country==='United States'?'selected':''}>United States</option><option ${f.country==='Canada'?'selected':''}>Canada</option></select></div>${f.country==='India'?`<div class="f"><select id="st">${STATES.map(s=>`<option ${s===f.state?'selected':''}>${s}</option>`).join('')}</select></div>`:'<div class="f"><input id="st" placeholder="State / region" value="'+esc(f.state==='Delhi'?'':f.state)+'"></div>'}<div class="f"><input id="pn" placeholder="PIN / postal code" value="${esc(f.pin)}"><small>Required</small></div></div></div>
  <div class="cosec"><h3><i>3</i>Delivery</h3><div class="opts">${ship.map(s=>`<label class="optrow"><input type="radio" name="sm" value="${s[0]}" ${f.method===s[0]?'checked':''}><span>${s[1]}<small>${s[2]}</small></span><span class="r">${s[3]===null?(calc({code:f.code,method:'Standard',country:f.country}).fee?money(S.ship.standard):'Free'):(s[3]?money(s[3]):'Free')}</span></label>`).join('')}</div></div>
  <div class="cosec"><h3><i>4</i>Payment</h3><div class="opts">
   <label class="optrow"><input type="radio" name="pm" value="upi" ${f.pay==='upi'?'checked':''}><span>UPI<small>Google Pay, PhonePe, Paytm and any UPI app</small></span></label><div class="payform ${f.pay==='upi'?'on':''}"><div class="f"><input id="vpa" placeholder="yourname@upi" autocomplete="off"></div></div>
   <label class="optrow"><input type="radio" name="pm" value="card" ${f.pay==='card'?'checked':''}><span>Credit or debit card<small>Visa, Mastercard, RuPay, Amex</small></span></label><div class="payform ${f.pay==='card'?'on':''}"><div class="fl"><div class="f full"><input id="cn" placeholder="Card number (demo)" inputmode="numeric" autocomplete="off"></div><div class="f"><input id="cx" placeholder="MM / YY" autocomplete="off"></div><div class="f"><input id="cv" placeholder="CVV" inputmode="numeric" autocomplete="off"></div></div></div>
   <label class="optrow"><input type="radio" name="pm" value="netbanking" ${f.pay==='netbanking'?'checked':''}><span>Netbanking<small>All major Indian banks</small></span></label><div class="payform ${f.pay==='netbanking'?'on':''}"><div class="f"><select id="bk"><option>HDFC Bank</option><option>ICICI Bank</option><option>State Bank of India</option><option>Axis Bank</option><option>Kotak Mahindra Bank</option></select></div></div>
   </div>${T.mto?`<div class="opts" style="margin-top:14px"><label class="optrow"><input type="radio" name="adv" value="0" ${!f.advance?'checked':''}><span>Pay in full<small>Pay the whole amount now</small></span><span class="r">${money(T.total)}</span></label><label class="optrow"><input type="radio" name="adv" value="1" ${f.advance?'checked':''}><span>Reserve with ${S.advancePct}% advance<small>Pay the balance before your made-to-order piece ships</small></span><span class="r">${money(Math.round(T.total*S.advancePct/100))}</span></label></div>`:''}</div>
  <button class="btn dark paybtn" id="paybtn" type="submit">Pay ${money(payNow)}</button><p class="note" style="text-align:center;margin-top:14px">Prefer to talk first? <a class="link" target="_blank" rel="noopener" href="https://wa.me/${WA}?text=${encodeURIComponent('Hi Periza Couture, I would like to place an order and need help.')}">Order on WhatsApp</a></p></form>
  <aside class="cosum">${T.L.map(l=>`<div class="citem"><div class="im"><img src="${im(l.p.a)}" alt=""><span class="q">${l.qty}</span></div><div><h5>${esc(l.p.name)}</h5><small>Size ${l.size}</small></div><div>${money(l.line)}</div></div>`).join('')}
  <div class="coupon"><input id="cc" placeholder="Discount code" value="${esc(f.code)}"><button class="btn ghost" type="button" id="ca">Apply</button></div>${T.msg?`<p class="note" style="color:#c0392b;margin:-6px 0 8px">${T.msg}</p>`:''}
  <div class="sumrow"><span>Subtotal</span><span>${money(T.sub)}</span></div>${T.disc?`<div class="sumrow dis"><span>Discount (${T.code})</span><span>− ${money(T.disc)}</span></div>`:''}<div class="sumrow"><span>Shipping</span><span>${T.intl?'To be quoted':(T.fee?money(T.fee):'Free')}</span></div><div class="sumrow tot"><span>Total</span><span>${money(T.total)}</span></div>${T.mto&&f.advance?`<div class="sumrow"><span>Due now</span><span>${money(payNow)}</span></div><div class="sumrow"><span>Balance later</span><span>${money(T.total-payNow)}</span></div>`:''}<p class="note">${esc(S.gst)}</p></aside></div>`;
  const grab=()=>{f.email=$('#em').value.trim();f.phone=$('#ph').value.trim();f.name=$('#nm').value.trim();f.addr=$('#ad').value.trim();f.city=$('#ct').value.trim();f.country=$('#co').value;f.state=$('#st').value;f.pin=$('#pn').value.trim()};
  $('#co').onchange=()=>{grab();if(f.country!=='India')f.state='';draw()};if($('#st').tagName==='SELECT')$('#st').onchange=()=>{grab();draw()};
  $$('[name=sm]').forEach(r=>r.onchange=()=>{grab();f.method=r.value;draw()});$$('[name=pm]').forEach(r=>r.onchange=()=>{grab();f.pay=r.value;draw()});$$('[name=adv]').forEach(r=>r.onchange=()=>{grab();f.advance=r.value==='1';draw()});
  $('#ca').onclick=()=>{grab();f.code=$('#cc').value.trim().toUpperCase();cartCode=f.code;draw()};
  $('#coform').onsubmit=e=>{e.preventDefault();grab();let ok=true;const bad=(id,c)=>{const el=$('#'+id).closest('.f');el.classList.toggle('err',!c);if(!c)ok=false};
   bad('em',/^\S+@\S+\.\S+$/.test(f.email));bad('ph',f.phone.replace(/\D/g,'').length>=10);bad('nm',f.name.length>1);bad('ad',f.addr.length>3);bad('ct',f.city.length>1);bad('pn',f.pin.length>=4);
   if(f.pay==='upi'&&!/^[\w.\-]+@[\w]+$/.test($('#vpa').value.trim())){ok=false;$('#vpa').closest('.f').classList.add('err');toast('Enter a UPI ID, for example name@upi')}
   if(f.pay==='card'&&($('#cn').value.replace(/\D/g,'').length<12||!$('#cx').value||$('#cv').value.length<3)){ok=false;toast('Enter the card details to continue')}
   if(!ok){const e1=$('.f.err');if(e1)e1.scrollIntoView({block:'center',behavior:'smooth'});return}
   const btn=$('#paybtn');btn.disabled=true;btn.textContent='Processing payment…';setTimeout(()=>place(T,f,payNow),1300)};
 };draw();window.scrollTo(0,0)}
function place(T,f,payNow){const orders=HT.orders(),max=orders.reduce((a,o)=>Math.max(a,+o.id.split('-')[1]||0),1040);const id='PZ-'+(max+1);
 const advance=T.mto&&f.advance;
 const o={id,created:Date.now(),status:'New',items:T.L.map(l=>({pid:l.pid,name:l.p.name,size:l.size,qty:l.qty,price:l.p.price,img:l.p.a,mto:l.p.mto})),customer:{name:f.name,email:f.email,phone:f.phone},
  ship:{addr:f.addr,city:f.city,state:f.state,pin:f.pin,country:f.country,method:T.method,fee:T.fee},subtotal:T.sub,discount:T.disc,code:T.cp?T.code:'',total:T.total,
  pay:{method:{upi:'UPI',card:'Card',netbanking:'Netbanking'}[f.pay],status:advance?'Advance paid':'Paid',paid:payNow,advancePct:advance?HT.settings().advancePct:0},notes:HT.read('pz3_note',''),tracking:'',timeline:[{s:'New',t:Date.now()}]};
 orders.unshift(o);HT.saveOrders(orders);
 const ps=allP();T.L.forEach(l=>{const p=ps.find(x=>x.id===l.pid);if(p&&!p.mto&&p.stock)p.stock[l.size]=Math.max(0,(p.stock[l.size]||0)-l.qty)});HT.saveProducts(ps);
 const cs=HT.customers();if(!cs.some(c=>c.email===f.email)){cs.unshift({email:f.email,name:f.name,phone:f.phone,city:f.city,since:Date.now(),marketing:true});HT.saveCustomers(cs)}
 if(T.cp){const cp=HT.coupons();const c=cp.find(x=>x.code===T.code);if(c)c.uses=(c.uses||0)+1;HT.saveCoupons(cp)}
 cart=[];saveCart();cartCode='';try{localStorage.removeItem('pz3_note')}catch(e){}
 if(!user){user={email:f.email,name:f.name};HT.write(HT.K.user,user)}
 location.hash='#/order/'+id+'?new=1'}

/* ---------- ORDER + TRACK ---------- */
const FLOW=['New','Confirmed','In production','Ready to ship','Shipped','Delivered'];
function timeline(o){if(o.status==='Cancelled')return `<div class="tline">${o.timeline.map(x=>`<div class="tl done"><i>✓</i><div><b>${x.s}</b><small>${dtime(x.t)}</small></div></div>`).join('')}</div>`;
 const flow=o.items.some(i=>i.mto)?FLOW:FLOW.filter(s=>s!=='In production');const idx=flow.indexOf(o.status);
 return `<div class="tline">${flow.map((s,i)=>{const hit=o.timeline.find(x=>x.s===s);const c=i<idx||(i===idx&&s==='Delivered')?'done':i===idx?'cur':'pend';return `<div class="tl ${c}"><i>${c==='done'?'✓':''}</i><div><b>${s}</b><small>${hit?dtime(hit.t):(c==='pend'?'Pending':'')}</small></div></div>`}).join('')}</div>`}
const stPill=s=>`<span class="pill ${({New:'blue',Confirmed:'blue','In production':'warn','Ready to ship':'warn',Shipped:'blue',Delivered:'ok',Cancelled:'bad'})[s]||''}">${s}</span>`;
function orderBody(o){const bal=o.total-o.pay.paid-(o.pay.status==='Refunded'?0:0);
 return `<div style="display:grid;grid-template-columns:1.2fr 1fr;gap:50px;margin-top:20px" class="ordgrid"><div><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">${stPill(o.status)}<span class="pill ${o.pay.status==='Paid'?'ok':o.pay.status==='Refunded'?'bad':'warn'}">${o.pay.status}</span></div>${timeline(o)}${o.tracking?`<p class="note">Tracking number: <b>${o.tracking}</b> (demo)</p>`:''}</div>
 <div class="box" style="position:static"><h3>Order ${o.id}</h3><p class="note" style="margin:-8px 0 14px">Placed ${dtime(o.created)}</p>${o.items.map(i=>`<div class="citem"><div class="im"><img src="${im(i.img)}" alt=""><span class="q">${i.qty}</span></div><div><h5>${esc(i.name)}</h5><small>Size ${i.size} · ${i.mto?'Made to order':'Ready to ship'}</small></div><div>${money(i.price*i.qty)}</div></div>`).join('')}
 <div class="sumrow"><span>Subtotal</span><span>${money(o.subtotal)}</span></div>${o.discount?`<div class="sumrow dis"><span>Discount ${o.code}</span><span>− ${money(o.discount)}</span></div>`:''}<div class="sumrow"><span>Shipping</span><span>${o.ship.fee?money(o.ship.fee):(o.ship.method==='International'?'To be quoted':'Free')}</span></div><div class="sumrow tot"><span>Total</span><span>${money(o.total)}</span></div>
 <div class="sumrow"><span>Paid (${o.pay.method})</span><span>${money(o.pay.paid)}</span></div>${o.pay.status==='Advance paid'?`<div class="sumrow"><span>Balance due</span><span>${money(o.total-o.pay.paid)}</span></div>`:''}
 <hr style="border:0;border-top:1px solid var(--line);margin:16px 0"><p style="font-size:14px;line-height:1.7;color:var(--muted)"><b style="color:var(--ink);font-weight:500">${esc(o.customer.name)}</b><br>${esc(o.ship.addr)}, ${esc(o.ship.city)}${o.ship.state?', '+esc(o.ship.state):''} ${esc(o.ship.pin)}<br>${esc(o.ship.country)} · ${esc(o.ship.method)}</p>
 <a class="btn ghost" style="width:100%;margin-top:14px" target="_blank" rel="noopener" href="https://wa.me/${WA}?text=${encodeURIComponent('Hi Periza Couture, I have a question about order '+o.id)}">Message the studio about this order</a></div></div>`}
function orderPage(id,q){const o=HT.orders().find(x=>x.id===id);document.title='Order '+id+' | Periza Couture';
 if(!o){app.innerHTML=`<div class="wrap page nores"><h1 class="ptitle">Order not found</h1><a class="btn dark" href="#/track">Track an order</a></div>`;return}
 app.innerHTML=crumbs([['Order '+id]])+`<div class="wrap page">${q.new?`<div class="done2"><div class="check">✓</div><p class="caps gold">Order placed</p><h1 class="ptitle">Thank you, ${esc(o.customer.name.split(' ')[0])}</h1><p class="psub" style="margin:0 auto">Your order <b>${o.id}</b> is with the studio. We have sent the details to ${esc(o.customer.email)} and will message you on WhatsApp to confirm ${o.items.some(i=>i.mto)?'your measurements and timeline':'dispatch'}.</p></div><div style="margin-top:40px"></div>`:`<p class="caps gold">Your order</p><h1 class="ptitle">${o.id}</h1>`}${orderBody(o)}<div style="text-align:center;margin-top:50px"><a class="btn ghost" href="#/shop">Continue shopping</a></div></div>`}
function track(){document.title='Track order | Periza Couture';
 app.innerHTML=crumbs([['Track order']])+`<div class="wrap page"><p class="caps gold">Order tracking</p><h1 class="ptitle">Track your order</h1><p class="psub">Enter your order number and the email or phone you ordered with.</p><div class="card2" style="margin-top:30px"><div class="fl"><div class="f full"><input id="to" placeholder="Order number (for example PZ-1050)"></div><div class="f full"><input id="te" placeholder="Email or phone"></div></div><button class="btn dark" id="tg" style="width:100%;margin-top:16px">Track</button><p class="note" style="margin-top:14px">Demo: try an order number from your account page.</p><div id="tres"></div></div></div>`;
 $('#tg').onclick=()=>{const id=$('#to').value.trim().toUpperCase(),c=$('#te').value.trim().toLowerCase();const o=HT.orders().find(x=>x.id===id&&(x.customer.email.toLowerCase()===c||x.customer.phone.replace(/\D/g,'').endsWith(c.replace(/\D/g,'').slice(-10))&&c.replace(/\D/g,'').length>=10));
  $('#tres').innerHTML=o?`<div class="banner" style="margin-top:16px">Found ${o.id}. <a class="link" href="#/order/${o.id}">View order</a></div>`:`<p class="note" style="color:#c0392b;margin-top:14px">We could not find that order. Check the number and email or phone.</p>`}}

/* ---------- ACCOUNT ---------- */
function signin(then){mdl(`<h3>Sign in</h3><p class="note" style="margin-bottom:16px">We will send a one-time code to your email. <span class="tbd">demo</span></p><div class="f"><input id="se" type="email" placeholder="Email" style="border:1px solid var(--line);padding:14px;width:100%;font-size:15px;outline:none"></div><div id="sotp" style="display:none;margin-top:12px"><input id="so" placeholder="6-digit code" inputmode="numeric" style="border:1px solid var(--line);padding:14px;width:100%;font-size:15px;outline:none"></div><button class="btn dark" id="sb" style="width:100%;margin-top:14px">Send code</button><p class="note" style="margin-top:12px">Demo: any email works and the code is <b>123456</b>. Try <b>aanya.kapoor@example.com</b> to see sample orders.</p>`);
 let step=1;$('#sb').onclick=()=>{const e=$('#se').value.trim().toLowerCase();if(!/^\S+@\S+\.\S+$/.test(e)){toast('Enter a valid email');return}
  if(step===1){step=2;$('#sotp').style.display='block';$('#sb').textContent='Verify and sign in';$('#so').focus();return}
  if($('#so').value.trim()!=='123456'){toast('That code is not right');return}
  const c=HT.customers().find(x=>x.email===e);user={email:e,name:c?c.name:e.split('@')[0].replace(/[._]/g,' ').replace(/\b\w/g,m=>m.toUpperCase())};HT.write(HT.K.user,user);closeM();toast('Signed in');account(then||'orders')}}
function account(tab){document.title='My account | Periza Couture';document.body.classList.remove('pdpm');tab=tab||'orders';
 if(!user){app.innerHTML=crumbs([['Account']])+`<div class="wrap page"><p class="caps gold">My account</p><h1 class="ptitle">Welcome back</h1><p class="psub">Sign in to see your orders, wishlist and saved addresses.</p><div style="margin-top:26px;display:flex;gap:10px;flex-wrap:wrap"><button class="btn dark" id="si">Sign in</button><a class="btn ghost" href="#/track">Track an order</a></div></div>`;$('#si').onclick=()=>signin(tab);return}
 const orders=HT.orders().filter(o=>o.customer.email.toLowerCase()===user.email.toLowerCase());
 const tabs=[['orders','Orders'],['wishlist','Wishlist'],['addresses','Addresses'],['profile','Profile']];
 let body='';
 if(tab==='orders')body=orders.length?orders.map(o=>`<div class="ordc"><div class="h"><span><b>${o.id}</b> · ${date(o.created)}</span><span>${stPill(o.status)} <b>${money(o.total)}</b></span></div><div class="b">${o.items.map(i=>`<img src="${im(i.img)}" alt="">`).join('')}<span style="flex:1;color:var(--muted);font-size:13.5px">${o.items.map(i=>esc(i.name)).join(', ')}</span><a class="btn ghost" href="#/order/${o.id}">View order</a></div></div>`).join(''):`<div class="nores"><p class="ser" style="font-size:28px;color:var(--ink)">No orders yet</p><a class="btn dark" style="margin-top:18px" href="#/shop">Start shopping</a></div>`;
 if(tab==='wishlist'){const r=wish.map(byId).filter(Boolean);body=r.length?`<div class="grid colgrid">${r.map(card).join('')}</div>`:'<div class="nores">Your wishlist is empty.</div>'}
 if(tab==='addresses'){const last=orders[0];body=last?`<div class="ordc"><div class="h"><b>Default address</b></div><div class="b" style="line-height:1.7;color:var(--muted)">${esc(last.customer.name)}<br>${esc(last.ship.addr)}, ${esc(last.ship.city)} ${esc(last.ship.pin)}<br>${esc(last.ship.country)}</div></div>`:'<div class="nores">Addresses you use at checkout are saved here.</div>'}
 if(tab==='profile')body=`<div class="card2"><div class="fl"><div class="f full"><input id="pn2" value="${esc(user.name)}" placeholder="Full name"></div><div class="f full"><input value="${esc(user.email)}" disabled></div></div><button class="btn dark" id="ps" style="margin-top:16px">Save</button> <button class="btn ghost" id="so2" style="margin-top:16px">Sign out</button></div>`;
 app.innerHTML=crumbs([['Account']])+`<div class="wrap page"><p class="caps gold">My account</p><h1 class="ptitle">Hello, ${esc(user.name.split(' ')[0])}</h1><div class="acctgrid"><nav class="acctnav">${tabs.map(t=>`<button data-t="${t[0]}" aria-current="${t[0]===tab}">${t[1]}</button>`).join('')}</nav><div>${body}</div></div></div>`;
 $$('[data-t]').forEach(b=>b.onclick=()=>{location.hash='#/account/'+b.dataset.t});
 const ps=$('#ps');if(ps){ps.onclick=()=>{user.name=$('#pn2').value.trim()||user.name;HT.write(HT.K.user,user);toast('Saved')};$('#so2').onclick=()=>{user=null;try{localStorage.removeItem(HT.K.user)}catch(e){}toast('Signed out');location.hash='#/'}}}

/* ---------- INFO PAGES ---------- */
const PAGES={
 about:['Our story',()=>`<div class="atelier" style="margin:30px 0 0"><div class="ph"><img src="${im('safed')}" alt=""></div><div class="attext"><img class="mono" src="img/logo.png" alt="Periza Couture" style="width:170px;height:auto;margin-bottom:22px"><p class="caps gold">Couture, Chhatarpur</p><h2>Made for <em>every celebration</em></h2><p>Periza Couture makes suits, lehengas, drapes and gowns in Delhi, from its studio on 100 Feet Road in Chhatarpur. Embroidery, drape and flow, made for the weddings, sangeets and festivals of your year.</p><p>Every piece is made to your measurements, and photographed in the heritage courtyards that inspire it.</p><a class="btn dark" href="#/appointment">Book an appointment</a></div></div>`],
 shipping:['Shipping',()=>`<div class="richtext"><h2>Within India</h2><ul><li>Standard insured shipping is free on orders above ${money(HT.settings().ship.freeAbove)}, otherwise ${money(HT.settings().ship.standard)}.</li><li>Express insured shipping is ${money(HT.settings().ship.express)}.</li><li>Collecting from the Chhatarpur studio is free.</li></ul><h2>Made to order</h2><p>Each piece is made to your measurements. The timeline is confirmed with you after you order. <span class="tbd">to confirm</span></p><h2>International</h2><p>We ship worldwide. International rates are quoted by the studio after you order.</p></div>`],
 returns:['Returns & exchanges',()=>`<div class="richtext"><p>Our pieces are made to your measurements. Terms for alterations, exchanges and returns are shared at the time of order. <span class="tbd">policy to confirm with the studio</span></p><p>If something is not right when your piece arrives, call or message the studio within 48 hours with photos.</p></div>`],
 'size-guide':['Size guide',()=>`<div class="richtext"><p>Sample chart in inches. <span class="tbd">studio to confirm</span> Every piece is made to your own measurements, taken at the studio or sent to us.</p><table class="sizes"><tr><th>Size</th><th>Bust</th><th>Waist</th><th>Hip</th></tr>${[['XS',32,26,35],['S',34,28,37],['M',36,30,39],['L',38,32,41],['XL',40,34,43],['XXL',42,36,45]].map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('')}</table></div>`],
 contact:['Contact',()=>`<div class="richtext"><p>The studio replies fastest by phone.</p><p><a class="btn dark" href="tel:+919311245297">Call +91 93112 45297</a></p><p><a class="link" target="_blank" rel="noopener" href="https://wa.me/${WA}">WhatsApp</a> <span class="tbd">number to confirm</span></p><p>Studio: 100 Feet Road, Chhatarpur, New Delhi. <span class="tbd">exact address to confirm</span></p></div>`]};
function infoPage(slug){const pg=PAGES[slug];if(!pg){app.innerHTML='<div class="wrap page nores"><h1 class="ptitle">Page not found</h1></div>';return}document.title=pg[0]+' | Periza Couture';
 app.innerHTML=crumbs([[pg[0]]])+`<div class="wrap page"><p class="caps gold">Periza Couture</p><h1 class="ptitle">${pg[0]}</h1>${pg[1]()}</div>`}
function apptPage(){document.title='Book an appointment | Periza Couture';app.innerHTML=`<section class="appt-sec" style="margin-top:0"><div class="form"><p class="caps gold">Private appointment</p><h2>Book an <em>appointment</em></h2><p class="sub">Visit the studio in Chhatarpur, or set up a video call if you're outside Delhi. We confirm every slot on WhatsApp.</p>${apptForm()}</div><div class="ph"><img src="${im('safed')}" alt=""></div></section>`;bindAppt()}

/* ---------- router ---------- */
const routes=[...window.PZ_ROUTES({app,livP,money,apptForm,bindAppt,esc,addToCart,openBag,toast}),[/^\/?$/,home],[/^\/shop(?:\/([\w-]+))?$/,shop],[/^\/product\/([\w-]+)$/,product],[/^\/cart$/,cartPage],[/^\/checkout$/,checkout],[/^\/order\/([\w-]+)$/,orderPage],[/^\/account(?:\/(\w+))?$/,account],[/^\/track$/,track],[/^\/wishlist$/,wishlist],[/^\/search$/,searchPage],[/^\/page\/([\w-]+)$/,infoPage],[/^\/appointment$/,apptPage]];
function render(){closeLayers();closeM();const h=location.hash.slice(1)||'/';const [path,qs]=h.split('?');const q=Object.fromEntries(new URLSearchParams(qs||''));
 document.body.classList.remove('pdpm');document.body.classList.toggle('co-mode',path==='/checkout');if(window.__scrubOff){window.__scrubOff();window.__scrubOff=null}window.__home=(path==='/');document.body.classList.remove('onhero');
 for(const [re,fn] of routes){const m=path.match(re);if(m){try{fn(m[1],q);window.PZ_AFTER(path)}catch(e){console.error(e);app.innerHTML='<div class="wrap page nores"><h1 class="ptitle">Something went wrong</h1><a class="btn dark" href="#/">Back home</a></div>'}if(path!=='/checkout')window.scrollTo(0,0);return}}
 app.innerHTML='<div class="wrap page nores"><h1 class="ptitle">Page not found</h1><a class="btn dark" href="#/">Back home</a></div>'}
window.addEventListener('hashchange',render);
window.addEventListener('storage',()=>{cart=HT.read(HT.K.cart,[]);wish=HT.read(HT.K.wish,[]);badges()});
badges();renderBag();render();
})();
