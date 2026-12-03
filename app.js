(function(){
var C=window.LUMA_CONFIG||{};
var CUR=C.CURRENCY||"ج.م";
// بيانات تجريبية تُعرض لو الجدول مش متاح
var SAMPLE_CSV=null; // يتم تحميلها من SAMPLE أدناه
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

var $=function(id){return document.getElementById(id)};
var products=[],cat="الكل",query="";
var cart={};try{cart=JSON.parse(localStorage.getItem("luma_cart")||"{}")}catch(e){}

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
function setStatus(cls,txt){var s=$("status");s.className="status "+cls;s.textContent=txt}
function load(){
  if(!C.SHEET_CSV_URL){products=SAMPLE;setStatus("demo","بيانات تجريبية مدمجة");render();return}
  var sep=C.SHEET_CSV_URL.indexOf("?")>=0?"&":"?";
  fetch(C.SHEET_CSV_URL+sep+"_="+Date.now(),{cache:"no-store"}).then(function(r){if(!r.ok)throw new Error(r.status);return r.text()})
  .then(function(t){products=mapRows(parseCSV(t));setStatus("live","الأسعار محدّثة من الجدول");render()})
  .catch(function(){products=SAMPLE;setStatus("demo","تعذر قراءة الجدول، بيانات تجريبية");render()});
}
function fmt(n){return n.toLocaleString("ar-EG")+" "+CUR}
function bottle(c){
  var s='<svg viewBox="0 0 92 128" aria-hidden="true"><rect x="30" y="4" width="32" height="20" rx="5" fill="#2b1d22"/><rect x="38" y="22" width="16" height="10" fill="#d8b36a"/><rect x="14" y="30" width="64" height="94" rx="18" fill="'+c+'"/><rect x="24" y="46" width="44" height="40" rx="8" fill="#ffffffcc"/><rect x="30" y="56" width="32" height="4" rx="2" fill="#2b1d22" opacity=".6"/><rect x="34" y="66" width="24" height="4" rx="2" fill="#2b1d22" opacity=".3"/></svg>';
  return s;
}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function render(){
  var cats=["الكل"];products.forEach(function(p){if(cats.indexOf(p.category)<0)cats.push(p.category)});
  if(cats.indexOf(cat)<0)cat="الكل";
  var ch=$("chips");ch.innerHTML="";
  cats.forEach(function(c){var b=el("button","chip"+(c===cat?" on":""),c);b.onclick=function(){cat=c;render()};ch.appendChild(b)});
  var sp=$("sp"),sc=$("sc2");if(sp)sp.textContent=products.length.toLocaleString("ar-EG");if(sc)sc.textContent=(cats.length-1).toLocaleString("ar-EG");
  var g=$("grid");g.innerHTML="";var n=0;
  products.forEach(function(p){
    if(cat!=="الكل"&&p.category!==cat)return;
    if(query&&(p.name+" "+p.desc+" "+p.category).toLowerCase().indexOf(query)<0)return;
    n++;var cd=el("article","card rv");var im=el("div","img");im.style.background=p.color+"33";im.innerHTML=bottle(p.color);
    if(p.image){var pic=document.createElement("img");pic.alt=p.name;pic.decoding="async";pic.className="ph";
      pic.onload=function(){pic.classList.add("ok");im.classList.add("hasimg");var sv=im.querySelector("svg");if(sv)sv.style.opacity="0"};
      pic.onerror=function(){pic.remove()};im.insertBefore(pic,im.firstChild);pic.src=p.image}
    cd.style.transitionDelay=(Math.min(n-1,5)*60)+"ms";
    if(!p.available)im.appendChild(el("span","tag out","غير متوفر"));
    else if(p.old>p.price)im.appendChild(el("span","tag","خصم "+Math.round((1-p.price/p.old)*100)+"%"));
    cd.appendChild(im);var b=el("div","cb");
    b.appendChild(el("span","cat",p.category));b.appendChild(el("h3",null,p.name));b.appendChild(el("p",null,p.desc));
    var pr=el("div","pr");pr.appendChild(el("b",null,fmt(p.price)));if(p.old>p.price)pr.appendChild(el("s",null,fmt(p.old)));b.appendChild(pr);
    var a=el("button","add",p.available?"أضف للسلة":"غير متوفر");a.disabled=!p.available;a.onclick=function(){add(p);a.classList.add("done");a.textContent="تمت الإضافة ✓";setTimeout(function(){a.classList.remove("done");a.textContent="أضف للسلة"},1200)};b.appendChild(a);
    cd.appendChild(b);g.appendChild(cd);observe(cd)});
  $("empty").hidden=n>0;
  renderCart();
}
function save(){try{localStorage.setItem("luma_cart",JSON.stringify(cart))}catch(e){}}
function add(p){cart[p.id]=(cart[p.id]||0)+1;save();renderCart();bump();toast("أضفنا "+p.name+" للسلة")}
function bump(){var b=$("cartCount");b.classList.remove("bump");void b.offsetWidth;b.classList.add("bump")}
var tt;function toast(m){var t=$("toast");t.textContent=m;t.classList.add("show");clearTimeout(tt);tt=setTimeout(function(){t.classList.remove("show")},1800)}
function lines(){
  var out=[],total=0;
  Object.keys(cart).forEach(function(id){
    var p=products.filter(function(x){return x.id===id})[0];
    if(!p||!p.available){return}
    out.push({p:p,q:cart[id]});total+=p.price*cart[id]});
  return {out:out,total:total};
}
function renderCart(){
  var L=lines(),c=0;L.out.forEach(function(l){c+=l.q});$("cartCount").textContent=c.toLocaleString("ar-EG");
  var it=$("items");it.innerHTML="";
  if(!L.out.length)it.appendChild(el("div","mt","السلة فاضية"));
  L.out.forEach(function(l){
    var r=el("div","it");var d=el("div","dot");d.style.background=l.p.color;r.appendChild(d);
    var n=el("div","n",l.p.name);n.appendChild(el("small",null,fmt(l.p.price)));r.appendChild(n);
    var q=el("div","qty");var m=el("button",null,"−"),pl=el("button",null,"+");
    m.onclick=function(){cart[l.p.id]--;if(cart[l.p.id]<=0)delete cart[l.p.id];save();renderCart()};
    pl.onclick=function(){cart[l.p.id]++;save();renderCart()};
    q.appendChild(pl);q.appendChild(el("span",null,l.q.toLocaleString("ar-EG")));q.appendChild(m);r.appendChild(q);it.appendChild(r)});
  $("total").textContent=fmt(L.total);
}
function openCart(){$("drawer").classList.add("open");$("overlay").hidden=false;$("drawer").setAttribute("aria-hidden","false")}
function closeCart(){$("drawer").classList.remove("open");$("overlay").hidden=true;$("drawer").setAttribute("aria-hidden","true")}
$("openCart").onclick=openCart;$("closeCart").onclick=closeCart;$("overlay").onclick=closeCart;
$("clear").onclick=function(){cart={};save();renderCart()};
$("q").oninput=function(){query=this.value.trim().toLowerCase();render()};
$("send").onclick=function(){
  var L=lines();if(!L.out.length){alert("السلة فاضية");return}
  var m="أهلا "+(C.BRAND||"لُمى")+"، عايز أطلب:\n";
  L.out.forEach(function(l){m+="- "+l.p.name+" × "+l.q+" = "+(l.p.price*l.q)+" "+CUR+"\n"});
  m+="الإجمالي: "+L.total+" "+CUR+"\n";
  var n=$("cname").value.trim(),a=$("caddr").value.trim();
  if(n)m+="الاسم: "+n+"\n";if(a)m+="العنوان: "+a+"\n";
  var num=String(C.WHATSAPP_NUMBER||"").replace(/\D/g,"");
  window.open("https://wa.me/"+num+"?text="+encodeURIComponent(m),"_blank","noopener");
};
var cio=null;
function observe(e){
  if(!("IntersectionObserver" in window)){e.classList.add("in");return}
  if(!cio)cio=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add("in");cio.unobserve(x.target)}})},{threshold:.08,rootMargin:"0px 0px -30px 0px"});
  cio.observe(e);
}
function skeleton(){var g=$("grid");for(var i=0;i<8;i++){var s=el("div","card sk");s.innerHTML='<div class="img"></div><div class="cb"><i></i><i></i><i class="s"></i></div>';g.appendChild(s)}}
function reveal(){
  var els=document.querySelectorAll(".why div,.how li,.head");
  if(!("IntersectionObserver" in window)){return}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}})},{threshold:.15});
  els.forEach(function(x,i){x.classList.add("rv");x.style.transitionDelay=(i%3)*90+"ms";io.observe(x)});
}
reveal();
skeleton();
setInterval(function(){var h=window.innerHeight*1.3;document.querySelectorAll(".rv:not(.in)").forEach(function(e){if(e.getBoundingClientRect().top<h)e.classList.add("in")})},700);
window.addEventListener("scroll",function(){document.querySelector(".top").classList.toggle("sc",window.scrollY>10)},{passive:true});
load();
})();
