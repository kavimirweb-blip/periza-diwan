/* Periza Couture (v2): shared data layer for the website, the app and the admin panel.
   Everything lives in localStorage so an order placed on the shop or in the app shows up in the admin (same origin). Keys are prefixed "pz3_".
   DATA NOTES: the photographs come from the label's own Instagram. Piece NAMES and PRICES are concept values written for this demo (lehengas Rs 62,000 to Rs 1,45,000, kurta sets from Rs 32,000, gowns and drapes from Rs 46,000, set against nearby designer labels) and are NOT Periza's real catalogue; their captions only say "DM for details". Lead times, shipping, stock policy and the seed orders / customers are made up for the demo. */
(function(){
const K={products:'pz3_products',orders:'pz3_orders',customers:'pz3_customers',appts:'pz3_appts',coupons:'pz3_coupons',settings:'pz3_settings',news:'pz3_news',cart:'pz3_cart',wish:'pz3_wish',user:'pz3_user',seeded:'pz3_seed_v1',notes:'pz3_notes'};
const read=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const SIZES=['XS','S','M','L','XL','XXL'];
const CATS=[['suits','Suits & shararas'],['lehengas','Lehengas'],['drapes','Modern drapes'],['gowns','Gowns & capes']];
const OCCASIONS=['Wedding','Sangeet','Karwa Chauth','Festive','Cocktail'];
const STATUSES=['New','Confirmed','In production','Ready to ship','Shipped','Delivered','Cancelled'];

const P0=[
 {id:1,slug:'neelam',name:'Neelam',cat:'lehengas',coll:'Bridal & festive lehengas',price:145000,a:'neelam',b:null,colour:'Midnight blue, gold beadwork',occ:['Wedding','Sangeet'],tag:'Bridal',blurb:'A little blue, a little drama and a whole lot of desi grandeur. Intricate beadwork on a deep blue lehenga, finished with a flowing cape.'},
 {id:2,slug:'jheel',name:'Jheel',cat:'lehengas',coll:'Bridal & festive lehengas',price:115000,a:'jheel',b:'jheel_b',colour:'Aqua with floral embroidery',occ:['Wedding','Sangeet'],tag:'New',blurb:'Soft aqua tulle with hand-placed floral embroidery in pink, coral and green. A lehenga that was made to twirl.'},
 {id:3,slug:'surkh',name:'Surkh',cat:'lehengas',coll:'Bridal & festive lehengas',price:95000,a:'surkh',b:'surkh_b',colour:'Deep pink, mirror work',occ:['Wedding','Sangeet'],tag:'Wedding season',blurb:'Ready to twirl through wedding season. A bright pink lehenga with a bold mirror-work pattern and a matching dupatta.'},
 {id:4,slug:'sabz',name:'Sabz',cat:'lehengas',coll:'Bridal & festive lehengas',price:85000,a:'sabz',b:'sabz_b',colour:'Sage green, tonal embroidery',occ:['Wedding','Festive'],tag:'New',blurb:'A quiet sage green with tonal embroidery and a full flare. Soft, rich and easy to wear for a long wedding day.'},
 {id:5,slug:'peela',name:'Peela',cat:'lehengas',coll:'Bridal & festive lehengas',price:62000,a:'peela',b:null,colour:'Marigold yellow, ivory top',occ:['Sangeet','Festive'],tag:'Haldi',blurb:'Marigold yellow ruffles with an embellished ivory top and a sheer dupatta. Made for haldi, mehendi and the mornings of the wedding.'},
 {id:6,slug:'ivory-chikan',name:'Ivory',cat:'suits',coll:'Suits & shararas',price:38000,a:'ivory',b:null,colour:'Ivory, silver embroidery',occ:['Festive','Wedding'],tag:'Signature',blurb:'Where artistry meets timeless elegance. A pristine ivory kurta set with fine silver embroidery and a soft dupatta.'},
 {id:7,slug:'tamra',name:'Tamra',cat:'suits',coll:'Suits & shararas',price:42000,a:'tamra',b:'tamra_b',colour:'Copper, black velvet dupatta',occ:['Karwa Chauth','Festive'],tag:'Karwa Chauth',blurb:'Traditional grace, golden tassels and Karwa Chauth vibes. A copper embroidered kurta with a black velvet dupatta.'},
 {id:8,slug:'gulaab',name:'Gulaab',cat:'suits',coll:'Suits & shararas',price:32000,a:'gulaab',b:'gulaab_b',colour:'Blush peach, floral print',occ:['Festive','Sangeet'],tag:'New',blurb:'A blush kurta set in a soft floral print, with a ruffled dupatta that moves with every step.'},
 {id:9,slug:'safed',name:'Safed',cat:'drapes',coll:'Modern drapes',price:36000,a:'safed',b:null,colour:'White, structured co-ord',occ:['Cocktail','Festive'],tag:'Co-ord',blurb:'Turning moments into magic. A white structured top with a fitted skirt, cut to be seen in an arched doorway.'},
 {id:10,slug:'kaali-cape',name:'Kaali',cat:'gowns',coll:'Gowns & capes',price:54000,a:'kaali',b:null,colour:'Black with antique gold',occ:['Cocktail','Wedding'],tag:'Signature',blurb:'A black gown under a cape worked in antique gold. Drama in the right amount.'},
 {id:11,slug:'sapphire',name:'Sapphire',cat:'drapes',coll:'Modern drapes',price:48000,a:'sapphire',b:'sapphire_b',colour:'Sapphire blue, sequin',occ:['Cocktail','Sangeet'],tag:'New',blurb:'The perfect blend of structure and drape. A sequin bustier on a fluid sapphire drape that elevates cocktail wear.'},
 {id:12,slug:'chandni',name:'Chandni',cat:'drapes',coll:'Modern drapes',price:58000,a:'chandni',b:null,colour:'Silver satin, embroidered jacket',occ:['Cocktail','Festive'],tag:'New',blurb:'Intricate embellishments on a closely fitted bustier, with a silver satin drape and a short jacket.'},
 {id:13,slug:'zamurd',name:'Zamurd',cat:'gowns',coll:'Gowns & capes',price:52000,a:'zamurd',b:null,colour:'Emerald green, cape back',occ:['Cocktail','Wedding'],tag:'New',blurb:'An emerald halter gown with a floating cape back. Simple from the front, all movement from behind.'},
 {id:14,slug:'noir-saree',name:'Noir',cat:'drapes',coll:'Modern drapes',price:46000,a:'noir',b:'noir_b',colour:'Black, embroidered corset',occ:['Cocktail','Sangeet'],tag:'Signature',blurb:'A pre-draped black saree gown with an embroidered corset. Structured on top, fluid below.'},
 {id:15,slug:'mehr',name:'Mehr',cat:'suits',coll:'Suits & shararas',price:44000,a:'mehr',b:'mehr_b',colour:'Blush ivory, coral border',occ:['Festive','Wedding','Karwa Chauth'],tag:'Sharara',blurb:'A blush kurta and sharara with hand-set florals and a coral-edged dupatta that traces every turn.'},
 {id:16,slug:'rajat',name:'Rajat',cat:'drapes',coll:'Modern drapes',price:56000,a:'rajat',b:'rajat_b',colour:'Smoke silver, beaded yoke',occ:['Cocktail','Sangeet'],tag:'Modern',blurb:'A liquid silver drape with a heavily worked yoke and a sheer fall from the shoulder.'},
 {id:17,slug:'dhaari',name:'Dhaari',cat:'drapes',coll:'Modern drapes',price:46000,a:'dhaari',b:'dhaari_b',colour:'Black and white stripe drape',occ:['Cocktail','Festive'],tag:'Modern',blurb:'High contrast stripes on a pre-set drape. Graphic from across the room, soft in the hand.'},
 {id:18,slug:'anaar',name:'Anaar',cat:'gowns',coll:'Gowns & capes',price:62000,a:'anaar',b:'anaar_b',colour:'Pomegranate red, ivory cape',occ:['Cocktail','Wedding','Sangeet'],tag:'Signature',blurb:'A pomegranate red gown under a short embroidered cape. Made to be turned in under an arch.'},
 {id:19,slug:'jamuni',name:'Jamuni',cat:'drapes',coll:'Modern drapes',price:48000,a:'jamuni',b:'jamuni_b',colour:'Plum, metallic pleats',occ:['Cocktail','Sangeet'],tag:'Modern',blurb:'Metallic pleats folded into a sculpted shoulder, falling into a plum drape.'}
];
P0.forEach(p=>{p.sku='PZ-'+String(p.id).padStart(3,'0');p.published=true;p.sizes=SIZES;p.mto=true;p.weeks='3 to 5';p.stock=null;p.v=({'neelam':'neelam','jheel':'jheel','surkh':'surkh','sabz':'sabz','ivory-chikan':'ivory','tamra':'tamra','gulaab':'gulaab','mehr':'mehr','rajat':'rajat','dhaari':'dhaari','jamuni':'jamuni','anaar':'anaar','kaali-cape':'kaali','zamurd':'zamurd','sapphire':'sapphire','noir-saree':'noir'})[p.slug]||''});

const COUPONS0=[
 {code:'WELCOME5',type:'percent',value:5,min:40000,active:true,uses:0,note:'5% off your first piece'},
 {code:'PERIZA2026',type:'flat',value:3000,min:90000,active:true,uses:0,note:'Rs 3,000 off orders above Rs 90,000'},
 {code:'FREESHIP',type:'ship',value:0,min:0,active:false,uses:0,note:'Free shipping'}
];
const SETTINGS0={name:'Periza Couture',email:'orders@perizacouture.demo',phone:'+91 93112 45297',address:'100 Feet Road, Chhatarpur, New Delhi (exact shop number to confirm)',
 ship:{freeAbove:25000,standard:1000,express:2500,pickup:0},advancePct:50,gst:'Prices include GST (to confirm)',currency:'INR',
 payments:{upi:true,card:true,netbanking:true,cod:false},tz:'Asia/Kolkata'};

/* seeded PRNG so the demo data is stable */
function rng(seed){return()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296}}
const NAMES=['Aanya Kapoor','Ishita Malhotra','Meera Sethi','Tanya Arora','Riya Chawla','Simran Bedi','Kritika Anand','Naina Khanna','Prisha Bansal','Avni Gupta','Sara Mehra','Diya Oberoi','Kiara Sood','Mahi Luthra','Anika Dhawan','Zoya Rastogi','Tara Bhasin','Ira Sahni','Vanya Jain','Myra Taneja','Sneha Verma','Pooja Nagpal','Ritika Suri','Jasleen Gill','Aditi Rao'];
const CITIES=[['New Delhi','Delhi','110074'],['Gurugram','Haryana','122001'],['Noida','Uttar Pradesh','201301'],['Jaipur','Rajasthan','302001'],['Chandigarh','Chandigarh','160017'],['Mumbai','Maharashtra','400050'],['Ludhiana','Punjab','141001'],['Kolkata','West Bengal','700019'],['Hyderabad','Telangana','500034'],['Dubai','UAE','00000'],['London','UK','W1U 8EW'],['Toronto','Canada','M5V 2T6']];
function seed(){
 const r=rng(20261202),now=Date.now(),D=864e5,orders=[],cust={};
 let n=1041;
 for(let i=0;i<58;i++){
  const age=Math.floor(Math.pow(r(),.9)*58);               // days ago
  const t=now-age*D-Math.floor(r()*D*.9);
  const nm=NAMES[Math.floor(r()*NAMES.length)],c=CITIES[Math.floor(r()*CITIES.length)];
  const k=1+(r()<.18?1:0),items=[];
  for(let j=0;j<k;j++){const p=P0[Math.floor(r()*P0.length)];if(items.some(x=>x.pid===p.id))continue;
   const size=p.sizes[Math.floor(r()*p.sizes.length)];items.push({pid:p.id,name:p.name,size,qty:1,price:p.price,img:p.a,mto:p.mto})}
  const sub=items.reduce((a,b)=>a+b.price*b.qty,0);
  const intl=['UAE','UK','Canada'].includes(c[1]);
  const method=intl?'International':(r()<.2?'Express':(r()<.15?'Studio pickup':'Standard'));
  const fee=sub>=25000&&method==='Standard'?0:(method==='Express'?2500:method==='Studio pickup'?0:(intl?0:1000));
  const code=r()<.15&&sub>=40000?'WELCOME5':'';const disc=code?Math.round(sub*.05):0;
  const total=sub-disc+fee;
  const hasMto=items.some(x=>x.mto);
  let status;
  if(age>30)status=r()<.08?'Cancelled':'Delivered';
  else if(age>18)status=r()<.7?'Delivered':'Shipped';
  else if(age>10)status=['Shipped','In production','Ready to ship','Delivered'][Math.floor(r()*4)];
  else if(age>3)status=['In production','Confirmed','Ready to ship'][Math.floor(r()*3)];
  else status=['New','New','Confirmed'][Math.floor(r()*3)];
  if(!hasMto&&status==='In production')status='Confirmed';
  const advance=hasMto&&status!=='Delivered'&&status!=='Cancelled'&&status!=='Shipped'&&r()<.7;
  const payStatus=status==='Cancelled'?'Refunded':(advance?'Advance paid':(status==='New'&&r()<.2?'Pending':'Paid'));
  const paid=payStatus==='Paid'?total:payStatus==='Advance paid'?Math.round(total*.5):payStatus==='Refunded'?0:0;
  const method2=['UPI','UPI','Card','Netbanking','Card'][Math.floor(r()*5)];
  const tl=[{s:'New',t}];
  const idx=STATUSES.indexOf(status);
  if(status==='Cancelled'){tl.push({s:'Cancelled',t:t+D*1.2})}
  else for(let q=1;q<=idx;q++)tl.push({s:STATUSES[q],t:t+q*D*(1+r()*2)});
  const email=nm.toLowerCase().replace(' ','.')+'@example.com',phone='+91 9'+String(100000000+Math.floor(r()*899999999)).slice(0,9);
  orders.push({id:'PZ-'+(n+i),created:t,status,items,customer:{name:nm,email,phone},ship:{addr:(10+Math.floor(r()*80))+', Sample Street',city:c[0],state:c[1],pin:c[2],country:intl?c[1]:'India',method,fee},
   subtotal:sub,discount:disc,code,total,pay:{method:method2,status:payStatus,paid,advancePct:advance?50:0},notes:'',tracking:['Shipped','Delivered'].includes(status)?'DEMO'+Math.floor(1e7+r()*9e7):'',timeline:tl,demo:true});
  const c0=cust[email]||(cust[email]={email,name:nm,phone,city:c[0],since:t,marketing:r()<.7,demo:true});
  c0.since=Math.min(c0.since,t);
 }
 orders.sort((a,b)=>b.created-a.created);
 const appts=[];const base=new Date();base.setHours(0,0,0,0);
 [['Aanya Kapoor','Wedding / bridal',1,'12:00'],['Meera Sethi','Reception',2,'14:00'],['Riya Chawla','Sangeet',2,'16:00'],['Naina Khanna','Wedding / bridal',4,'12:00'],['Zoya Rastogi','Video call',5,'18:00'],['Avni Gupta','Engagement',7,'14:00']].forEach(([nm,occ,d,tm],i)=>{
  const dt=new Date(base.getTime()+d*D);appts.push({id:'AP-'+(210+i),name:nm,phone:'+91 98'+(10000000+i*1234567),date:dt.toISOString().slice(0,10),time:tm,occasion:occ,note:'',status:i<3?'Confirmed':'Requested',created:now-i*D*.5,demo:true})});
 write(K.orders,orders);write(K.customers,Object.values(cust));write(K.appts,appts);write(K.products,P0);write(K.coupons,COUPONS0);write(K.settings,SETTINGS0);write(K.news,[{email:'guest1@example.com',t:now-5*D},{email:'guest2@example.com',t:now-2*D}]);write(K.seeded,1);
}
if(!read(K.seeded,0))seed();
const reset=()=>{[K.orders,K.customers,K.appts,K.products,K.coupons,K.settings,K.news,K.cart,K.wish,K.user,K.seeded,K.notes].forEach(k=>{try{localStorage.removeItem(k)}catch(e){}});seed()};
const money=n=>'₹'+Math.round(n).toLocaleString('en-IN');
const date=(t,o)=>new Date(t).toLocaleDateString('en-IN',o||{day:'numeric',month:'short',year:'numeric'});
const dtime=t=>new Date(t).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});
window.HT={K,read,write,SIZES,CATS,OCCASIONS,STATUSES,money,date,dtime,reset,
 products:()=>read(K.products,P0),saveProducts:v=>write(K.products,v),
 orders:()=>read(K.orders,[]),saveOrders:v=>write(K.orders,v),
 customers:()=>read(K.customers,[]),saveCustomers:v=>write(K.customers,v),
 appts:()=>read(K.appts,[]),saveAppts:v=>write(K.appts,v),
 coupons:()=>read(K.coupons,COUPONS0),saveCoupons:v=>write(K.coupons,v),
 settings:()=>read(K.settings,SETTINGS0),saveSettings:v=>write(K.settings,v),
 catName:s=>(CATS.find(c=>c[0]===s)||[0,s])[1],
 inStock:p=>p.mto||Object.values(p.stock||{}).some(v=>v>0)};
})();
