(function(){
var C=window.LUMA_CONFIG||{};var CUR=C.CURRENCY||"ج.م";
var SAMPLE=[
["سيروم فيتامين سي","العناية بالبشرة",450,550,"سيروم مضيء بتركيز 15% لإشراقة يومية. 30 مل","#F4B860","نعم"],
["كريم ترطيب بحمض الهيالورونيك","العناية بالبشرة",380,0,"ترطيب عميق 24 ساعة بتركيبة خفيفة. 50 مل","#8EC9D6","نعم"],
["غسول لطيف للوجه","العناية بالبشرة",220,0,"غسول يومي خالي من الصابون للبشرة الحساسة. 150 مل","#A8D5BA","نعم"],
["واقي شمس SPF50","العناية بالبشرة",320,390,"حماية عالية من UVA/UVB بدون أثر أبيض. 50 مل","#F7D774","نعم"],
["أحمر شفاه مطفي - وردي","المكياج",260,0,"لون ثابت وملمس مخملي مريح","#D9667F","نعم"],
["أحمر شفاه مطفي - نبيتي","المكياج",260,0,"درجة نبيتي عميقة للسهرات","#8B2D4A","نعم"],
["كونسيلر عالي التغطية","المكياج",240,300,"تغطية كاملة بدون تشقق. متوفر بدرجات متعددة","#E8C4A0","نعم"],
["ماسكارا بلاك فولوم","المكياج",210,0,"رموش كثيفة وطويلة بدون تكتل","#3A3A3A","نعم"],
["شامبو بالكيراتين","العناية بالشعر",280,0,"تقوية وتنعيم للشعر الجاف والمتقصف. 400 مل","#C9A27A","نعم"],
["زيت شعر طبيعي","العناية بالشعر",190,0,"مزيج زيوت لتغذية الجذور ولمعان الأطراف. 100 مل","#7FA66B","نعم"],
["ماسك شعر مرمم","العناية بالشعر",310,360,"ماسك أسبوعي لإصلاح التلف. 250 مل","#B78DB5","لا"],
["عطر ورد وعنبر","العطور",720,850,"عطر نسائي بنفحات الورد والعنبر. 50 مل","#E3A6B5","نعم"],
["بخاخ جسم برائحة الفانيليا","العطور",240,0,"انتعاش خفيف طوال اليوم. 200 مل","#F2DDB0","نعم"],
["لوشن ترطيب للجسم","العناية بالجسم",260,0,"يرطب لمدة 24 ساعة بزبدة الشيا. 300 مل","#F0CBA8","نعم"],
["سكراب سكر للجسم","العناية بالجسم",230,0,"تقشير لطيف لبشرة ناعمة. 250 جم","#E9A58B","نعم"]
].map(function(r,i){return {id:String(i+1),name:r[0],category:r[1],price:r[2],old:r[3],desc:r[4],color:r[5],available:r[6]!=="لا"}});


var DEF=["serum","moisturizer","cleanser","sunscreen","lipstick-pink","lipstick-burgundy","concealer","mascara","shampoo","hairoil","hairmask","perfume","bodymist","lotion","scrub"];
var $=function(i){return document.getElementById(i)};
var AR=function(n){return Number(n).toLocaleString("ar-EG")};
var products=[],flat=[],cart={},mode="توصيل";
function toNum(s){
  s=String(s==null?"":s).replace(/[٠-٩]/g,function(d){return "٠١٢٣٤٥٦٧٨٩".indexOf(d)}).replace(/[,،\s]/g,"").replace(/[^\d.]/g,"");
  var n=parseFloat(s);return isNaN(n)?0:n;
}
// CSV parser يدعم علامات الاقتباس والأسطر داخل الخلية
function parseCSV(t){
  t=t.replace(/^\uFEFF/,"");var rows=[],row=[],f="",q=false;
  for(var i=0;i<t.length;i++){var c=t[i];
    if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=c}
    else if(c==='"')q=true;
    else if(c===","){row.push(f);f=""}
    else if(c==="\n"||c==="\r"){if(c==="\r"&&t[i+1]==="\n")i++;row.push(f);rows.push(row);row=[];f=""}
    else f+=c}
  if(f!==""||row.length){row.push(f);rows.push(row)}
  return rows.filter(function(r){return r.some(function(x){return x.trim()!==""})});
}
var ALIAS={id:["id","كود","رقم"],name:["name","الاسم","اسم المنتج","المنتج"],category:["category","القسم","الفئة","التصنيف"],price:["price","السعر"],old:["old_price","السعر القديم","السعر قبل الخصم"],desc:["desc","description","الوصف"],color:["color","اللون"],image:["image","images","الصورة","صورة","صوره"],available:["available","متوفر","المتاح","الحالة"]};
function imgUrl(v){
  v=(v||"").trim();if(!v)return "";
  if(/^https?:\/\//i.test(v))return v;
  if(/^[\w\-. \u0600-\u06FF]+$/.test(v))return "images/"+encodeURIComponent(v);
  return "";
}
function mapRows(rows){
  var h=rows[0].map(function(x){return x.trim().toLowerCase()});var idx={};
  Object.keys(ALIAS).forEach(function(k){idx[k]=-1;ALIAS[k].forEach(function(a){var j=h.indexOf(a.toLowerCase());if(idx[k]<0&&j>=0)idx[k]=j})});
  if(idx.name<0||idx.price<0)throw new Error("أعمدة ناقصة");
  var out=[];
  rows.slice(1).forEach(function(r,n){
    var g=function(k){return idx[k]>=0?(r[idx[k]]||"").trim():""};
    if(!g("name"))return;
    var av=g("available");
    out.push({id:g("id")||String(n+1),name:g("name"),category:g("category")||"منتجات",price:toNum(g("price")),old:toNum(g("old")),desc:g("desc"),
      image:imgUrl(g("image")),color:/^#[0-9a-f]{3,8}$/i.test(g("color"))?g("color"):"#E8C4A0",
      available:!/^(لا|no|false|0|نفد|نفذ|غير متوفر)$/i.test(av)});
  });
  if(!out.length)throw new Error("جدول فاضي");
  return out;
}

function fmt(n){return AR(n)+" "+CUR}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function bottle(c){return '<svg viewBox="0 0 92 128" aria-hidden="true"><rect x="30" y="4" width="32" height="20" rx="5" fill="#2a1520"/><rect x="38" y="22" width="16" height="10" fill="#d8b36a"/><rect x="14" y="30" width="64" height="94" rx="18" fill="'+c+'"/><rect x="24" y="46" width="44" height="40" rx="8" fill="#ffffffcc"/></svg>'}
var statusText="";function setStatus(t){statusText=t}
function load(){
  var done=function(p,msg){products=p;setStatus(msg);render()};
  if(!C.SHEET_CSV_URL){done(SAMPLE,"بيانات تجريبية مدمجة");return}
  var sep=C.SHEET_CSV_URL.indexOf("?")>=0?"&":"?";
  fetch(C.SHEET_CSV_URL+sep+"_="+Date.now(),{cache:"no-store"}).then(function(r){if(!r.ok)throw new Error(r.status);return r.text()})
  .then(function(t){done(mapRows(parseCSV(t)),"الأسعار والمنتجات محدّثة من الجدول")})
  .catch(function(){done(SAMPLE,"تعذر قراءة الجدول، بيانات تجريبية")});
}
function imgFor(p,i){
  if(p.image)return p.image;
  var k=parseInt(p.id,10);var d=DEF[(isNaN(k)?i+1:k)-1];
  return d?((window.LUMA_IMG||{})[d]||""):"";
}
function card(p,i,id){
  var d=el("article","card reveal");d.id="i"+id;
  var ph=el("div","ph");ph.style.background=p.color+"33";ph.innerHTML=bottle(p.color);
  var src=imgFor(p,i);
  if(src){var im=document.createElement("img");im.alt=p.name;im.decoding="async";
    im.onload=function(){var s=ph.querySelector("svg");if(s)s.remove()};
    im.onerror=function(){im.remove()};im.src=src;ph.insertBefore(im,ph.firstChild)}
  if(!p.available)ph.appendChild(el("span","badge out","غير متوفر"));
  else if(p.old>p.price)ph.appendChild(el("span","badge","خصم "+AR(Math.round((1-p.price/p.old)*100))+"%"));
  d.appendChild(ph);
  var b=el("div","bd");b.appendChild(el("b",null,p.name));b.appendChild(el("p",null,p.desc));
  var pr=el("div","pr");pr.appendChild(el("span","price",fmt(p.price)));if(p.old>p.price)pr.appendChild(el("s",null,fmt(p.old)));b.appendChild(pr);
  var a=el("button","add",p.available?"+ أضف للسلة":"غير متوفر");a.disabled=!p.available;
  a.onclick=function(){chg(id,1);a.classList.add("done");a.textContent="تمت الإضافة ✓";setTimeout(function(){a.classList.remove("done");a.textContent="+ أضف للسلة"},1200)};
  b.appendChild(a);d.appendChild(b);return d;
}
function render(){
  var m=$("menu");m.innerHTML='<div id="menuTop"></div>';flat=[];
  var cats=[];products.forEach(function(p,i){var j=cats.indexOf(p.category);if(j<0){cats.push(p.category)}});
  cats.forEach(function(c,ci){
    var s=el("section","sec");s.id="c"+ci;s.appendChild(el("h2",null,c));var g=el("div","grid");
    products.forEach(function(p,i){if(p.category===c){g.appendChild(card(p,i,flat.push(p)-1))}});
    s.appendChild(g);m.appendChild(s)});
  var st=el("div","status",statusText);st.id="status";m.appendChild(st);
  $("tabs").innerHTML="";
  cats.forEach(function(c,i){var t=el("button","tab"+(i?"":" on"),c);t.onclick=function(){var e=$("c"+i);if(e)e.scrollIntoView({behavior:"smooth"})};$("tabs").appendChild(t)});
  $("chipN").textContent=AR(products.length)+" منتج";$("chipC").textContent=AR(cats.length)+" أقسام";
  io=null;document.querySelectorAll(".reveal").forEach(observe);
  scrollSpy(cats.length);upd();
}
var io=null;
function observe(e){
  if(!("IntersectionObserver" in window)){e.classList.add("in");return}
  if(!io)io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add("in");io.unobserve(x.target)}})},{threshold:.1});
  io.observe(e)}
var spyOn=false,nCats=0;
function scrollSpy(n){nCats=n;if(spyOn)return;spyOn=true;
  addEventListener("scroll",function(){var secs=[].slice.call(document.querySelectorAll(".sec")),tabs=[].slice.call(document.querySelectorAll(".tab")),k=0;
    secs.forEach(function(s,i){if(s.getBoundingClientRect().top<140)k=i});
    tabs.forEach(function(t,i){t.classList.toggle("on",i==k)});if(tabs[k])tabs[k].scrollIntoView({inline:"center",block:"nearest"});
    $("tabs").classList.toggle("stuck",$("tabs").getBoundingClientRect().top<=1)},{passive:true})}
setInterval(function(){var h=innerHeight*1.2;document.querySelectorAll(".reveal:not(.in)").forEach(function(e){if(e.getBoundingClientRect().top<h)e.classList.add("in")})},800);
function save(){try{localStorage.setItem("luma_cart2",JSON.stringify(cart))}catch(e){}}
try{cart=JSON.parse(localStorage.getItem("luma_cart2")||"{}")}catch(e){}
function chg(id,d){var p=flat[id];if(!p)return;cart[p.id]=Math.max(0,(cart[p.id]||0)+d);if(!cart[p.id])delete cart[p.id];save();upd(true)}
function upd(b){
  var c=0,t=0,ls="";
  flat.forEach(function(p,i){var q=cart[p.id]||0;if(!q||!p.available)return;c+=q;t+=q*p.price;
    ls+='<div class="li"><span>'+p.name.replace(/</g,"&lt;")+'</span><div style="display:flex;align-items:center;gap:12px"><div class="qty"><button onclick="window.__chg('+i+',-1)">−</button><span>'+AR(q)+'</span><button onclick="window.__chg('+i+',1)">+</button></div><span style="min-width:70px;text-align:left">'+fmt(q*p.price)+'</span></div></div>'});
  $("bar").classList.toggle("show",c>0);$("cnt").textContent=AR(c);$("total").textContent=fmt(t);$("sum").textContent=fmt(t);
  if(b){var o=$("openCart");o.classList.remove("bump");void o.offsetWidth;o.classList.add("bump")}
  $("lines").innerHTML=ls||'<div class="empty">السلة فاضية</div>';if(!c)closeCart();
}
window.__chg=chg;
var MODES=[["توصيل","توصيل","العنوان بالتفصيل"],["استلام","استلام","وقت الاستلام"]];
$("seg").innerHTML="";MODES.forEach(function(m,i){var b=el("button",i?"":"on",m[1]);b.onclick=function(){mode=m[0];[].forEach.call($("seg").children,function(x,k){x.classList.toggle("on",k==i)});$("cExtra").placeholder=m[2]};$("seg").appendChild(b)});
function openCart(){$("ov").classList.add("show");$("sheet").classList.add("show")}
function closeCart(){$("ov").classList.remove("show");$("sheet").classList.remove("show")}
$("openCart").onclick=openCart;$("ov").onclick=closeCart;
$("send").onclick=function(){
  var t=0,l=[];flat.forEach(function(p){var q=cart[p.id];if(q&&p.available){l.push("• "+p.name+" × "+AR(q)+" = "+fmt(q*p.price));t+=q*p.price}});
  if(!l.length)return;
  var x=MODES.filter(function(m){return m[0]==mode})[0];
  var msg="أهلاً "+(C.BRAND||"لُمى")+" 👋\nعايز أطلب:\n"+l.join("\n")+"\n\nالإجمالي: "+fmt(t)+"\nنوع الطلب: "+x[1]+"\n"+($("cName").value?"الاسم: "+$("cName").value+"\n":"")+($("cExtra").value?x[2]+": "+$("cExtra").value+"\n":"")+($("cNote").value?"ملاحظات: "+$("cNote").value:"");
  var num=String(C.WHATSAPP_NUMBER||"").replace(/\D/g,"");
  location.href="https://wa.me/"+num+"?text="+encodeURIComponent(msg.trim())};
var hb=document.querySelector(".hero .bg");if(hb&&window.LUMA_HERO)hb.style.backgroundImage="url("+window.LUMA_HERO+")";
load();
})();
