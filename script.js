const $=id=>document.getElementById(id),U=(id,w)=>`https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`,FB=(k,n,w=900,h=700)=>`https://loremflickr.com/${w}/${h}/${k}?lock=${n}`;
// photo fails -> backup photo once -> hidden (dark tile stays)
document.addEventListener("error",e=>{const t=e.target;if(!t||t.tagName!=="IMG")return;if(t.dataset.fb&&!t.dataset.tried){t.dataset.tried=1;t.src=t.dataset.fb}else t.style.visibility="hidden"},true);

const SV=[["Design","Lighting design consulting that turns your vision into a plan.","1513506003901-1e6a229e2d15","pendant,lighting"],["Custom fixtures","One-of-a-kind fixtures made to fit your space and story.","1507473885765-e6ed057f782c","lamp,fixture"],["Sales","Quality luminaires and controls from brands we trust.","1550985616-10810253b84d","lightbulbs"],["Automation","Smart scenes and controls that adapt light to the moment.","1558002038-1055907df827","smarthome"],["Projects","See how our work comes to life across spaces.","1486406146926-c627a92ad1ab","architecture,night"]];
$("svc").innerHTML=SV.map((s,i)=>`<article class="sv rv"><img src="${U(s[2],900)}" data-fb="${FB(s[3],i+20)}" alt="${s[0]}" loading="lazy" width="900" height="700"><div><h3>${s[0]}</h3><p>${s[1]}</p></div></article>`).join("");

const PJ=[["Hotel lobby","Hospitality","1566073771259-6a8506099945","hotel,lobby"],["Fine dining room","Hospitality","1517248135467-4c7edcad34c4","restaurant,interior"],["Family living room","Residential","1513694203232-719a280e022f","livingroom"],["Pendant feature wall","Residential","1513506003901-1e6a229e2d15","pendant,lights"],["Modern workspace","Commercial","1497366216548-37526070297c","office,interior"],["Façade at night","Commercial","1486406146926-c627a92ad1ab","building,night"]];
const cats=["All",...new Set(PJ.map(p=>p[1]))];let cur="All";
function pj(){$("pg").innerHTML="";PJ.filter(p=>cur=="All"||p[1]==cur).forEach((p,i)=>{const b=document.createElement("button");b.className="pj";b.innerHTML=`<img src="${U(p[2],800)}" data-fb="${FB(p[3],i+40)}" alt="${p[0]}" loading="lazy" width="800" height="1000"><span><small>${p[1]}</small>${p[0]}</span>`;b.onclick=()=>{$("li").src=U(p[2],1600);$("li").dataset.fb=FB(p[3],i+40,1600,1000);delete $("li").dataset.tried;$("li").alt=p[0];$("lc").textContent=p[0]+" · "+p[1];$("lb").classList.add("on")};$("pg").appendChild(b)})}
$("chips").innerHTML="";cats.forEach(c=>{const b=document.createElement("button");b.textContent=c;b.className=c==cur?"on":"";b.onclick=()=>{cur=c;[...$("chips").children].forEach(x=>x.classList.toggle("on",x==b));pj()};$("chips").appendChild(b)});pj();
$("lb").onclick=e=>{if(e.target.id!="li")$("lb").classList.remove("on")};document.addEventListener("keydown",e=>{if(e.key=="Escape")$("lb").classList.remove("on")});

// clients: names + logos come from data/companies.json (logo file missing -> company name text)
fetch("data/companies.json").then(r=>r.json()).then(d=>{
  const tile=c=>`<span class="cli"><img src="${c.logo}" alt="${c.name}" draggable="false" loading="lazy" onerror="this.outerHTML='<span class=&quot;cl&quot;>${c.name.replace(/'/g,"")}</span>'"></span>`;
  const L=d.companies;
  $("mq").innerHTML=[...L,...L].map(tile).join("");
  $("cg").innerHTML=L.map(c=>`<div class="rv">${tile(c)}</div>`).join("");
  document.querySelectorAll("#cg .rv").forEach(e=>io.observe(e));
}).catch(e=>console.error("[clients]",e));

// header + mobile menu
const hd=$("top"),mn=$("menu"),bg=$("bg");addEventListener("scroll",()=>hd.classList.toggle("sc",scrollY>40),{passive:true});
bg.onclick=()=>{const o=mn.classList.toggle("on");hd.classList.toggle("open",o);bg.setAttribute("aria-expanded",o)};mn.querySelectorAll("a").forEach(a=>a.onclick=()=>{mn.classList.remove("on");hd.classList.remove("open")});

// hero spotlight follows cursor (drifts on its own when idle or on touch)
const hero=$("hero"),calm=matchMedia("(prefers-reduced-motion:reduce)").matches;let px=null,t0=0;
hero.addEventListener("pointermove",e=>{const r=hero.getBoundingClientRect();px=[e.clientX-r.left,e.clientY-r.top];hero.style.setProperty("--x",px[0]+"px");hero.style.setProperty("--y",px[1]+"px")});
hero.addEventListener("pointerleave",()=>px=null);
(function drift(t){if(!px&&!calm){hero.style.setProperty("--x",(62+14*Math.sin(t/2600))+"%");hero.style.setProperty("--y",(42+12*Math.cos(t/3200))+"%")}requestAnimationFrame(drift)})(0);

// reveal on scroll + counters
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;e.target.classList.add("in");io.unobserve(e.target);e.target.querySelectorAll("[data-n]").forEach(c=>{const n=+c.dataset.n,s=c.dataset.s||"";let v=0;const st=performance.now();(function f(t){v=Math.min(1,(t-st)/1400);c.textContent=Math.round(n*(1-Math.pow(1-v,3)))+(v>=1?s:"");if(v<1)requestAnimationFrame(f)})(st)})}),{threshold:.15});
document.querySelectorAll(".rv").forEach(e=>io.observe(e));

// light lab
const KT=[[2200,[255,140,40]],[2700,[255,169,87]],[3500,[255,196,137]],[4500,[255,222,186]],[5500,[255,240,226]],[6500,[200,224,255]]];
const col=k=>{for(let i=1;i<KT.length;i++)if(k<=KT[i][0]){const a=KT[i-1],b=KT[i],f=(k-a[0])/(b[0]-a[0]);return a[1].map((v,j)=>Math.round(v+(b[1][j]-v)*f))}return KT.at(-1)[1]};
const MD=k=>k<=2700?["Warm white","Cosy homes, restaurants and lounges"]:k<=3500?["Soft white","Hotels, boutiques and hospitality"]:k<=4500?["Neutral white","Retail, showrooms and galleries"]:k<=5500?["Cool white","Offices and studios"]:["Daylight","Workshops, labs and healthcare"];
function lab(){const k=+$("kt").value,b=+$("br").value,m=MD(k);$("kv").textContent=k+"K";$("bv").textContent=b+"%";$("tint").style.setProperty("--tint","rgb("+col(k)+")");$("dim").style.opacity=((100-b)/100*.85).toFixed(2);$("mood").innerHTML=`<b>${m[0]}</b>${m[1]}`}
["kt","br"].forEach(i=>$(i).oninput=lab);document.querySelectorAll(".pre button").forEach(b=>b.onclick=()=>{$("kt").value=b.dataset.k;$("br").value=b.dataset.b;lab()});lab();

// contact form (demo: connect to your backend or a form service to actually send)
$("go").onclick=()=>{const n=$("n").value.trim(),e=$("e").value.trim(),p=$("p").value.trim(),m=$("m").value.trim();
 if(n.length<2||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)||(p&&!/^\d{10}$/.test(p))||m.length<10){$("er").textContent="Please enter your name, a valid email, a 10-digit phone (if given) and a short message.";$("ok").hidden=true;return}
 $("er").textContent="";$("ok").hidden=false;["n","e","p","m"].forEach(i=>$(i).value="")};
$("yr").textContent=new Date().getFullYear();