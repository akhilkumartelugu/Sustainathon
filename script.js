const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const ZONES=[{n:"North Ridge",e:"🌲",c:"#2f6d4d"},{n:"River Valley",e:"💧",c:"#2b7fb8"},{n:"Dry Hills",e:"⛰️",c:"#b9770e"}];
const RANK={LOW:1,MODERATE:2,HIGH:3};
const cls=(t,h,w)=>h<0||h>100||w<0||w>200?"INVALID INPUT":t>=35&&h<=30&&w>=20?"HIGH":t>=30&&h<=40?"MODERATE":"LOW";
const iso=d=>d.toLocaleDateString("en-CA");
let S={log:[],user:"",goal:3,theme:"light"},undo=[],page=1,signup=false;
try{Object.assign(S,JSON.parse(localStorage.ffrc||"{}"))}catch(e){}
const save=()=>{try{localStorage.ffrc=JSON.stringify(S);const b=JSON.parse(localStorage.ffrc_bk||"[]");b.unshift(JSON.stringify(S));localStorage.ffrc_bk=JSON.stringify(b.slice(0,3))}catch(e){}};
const mutate=fn=>{undo.push(JSON.stringify(S));if(undo.length>20)undo.shift();fn();save();renderAll()};
function toast(m){const d=document.createElement("div");d.textContent=m;$("#toasts").append(d);setTimeout(()=>d.remove(),2600)}
function ask(html,ok,hideCancel){$("#db").innerHTML=html;$("#dn").hidden=!!hideCancel;const d=$("#dlg");d.onclose=()=>{if(d.returnValue=="ok"&&ok)ok()};d.showModal()}
function dl(n,data,type){const a=document.createElement("a");a.href=data.startsWith("data:")?data:URL.createObjectURL(new Blob([data],{type}));a.download=n;a.click()}

/* classifier demo */
function demo(){const t=parseFloat($("#t").value),h=parseFloat($("#h").value),w=parseFloat($("#w").value),b=$("#res"),l=$("#tr");l.innerHTML="";
 if([t,h,w].some(isNaN)){$("#vd").textContent="Enter all values";b.className="result INVALID";plan();return}
 const r=cls(t,h,w);$("#vd").textContent=r;b.className="result "+r.split(" ")[0];
 const st=[["Invalid input?",r=="INVALID INPUT"],["HIGH rule?",r=="HIGH"],["MODERATE rule?",r=="MODERATE"]];let done=false;
 st.forEach(([n,y])=>{const li=document.createElement("li");li.className=done?"s":y?"y":"n";li.textContent=n;if(y)done=true;l.append(li)});
 if(r=="LOW"){const li=document.createElement("li");li.className="y";li.textContent="Everything else";l.append(li)}plan()}
function plan(){const t=+$("#t").value,h=+$("#h").value,w=+$("#w").value,r=cls(t,h,w),f=x=>Math.max(0,x).toFixed(1),p=$("#plan");
 if(r=="INVALID INPUT")p.textContent="Fix the invalid reading first.";
 else if(r=="HIGH")p.textContent="Already HIGH. Lower temp below 35, or raise humidity above 30, or drop wind below 20.";
 else p.textContent=`To reach HIGH: +${f(35-t)}°C, −${f(h-30)}% humidity, +${f(20-w)} km/h wind.`+(r=="LOW"?` To reach MODERATE: +${f(30-t)}°C, −${f(h-40)}% humidity.`:"")}
["t","h","w"].forEach(i=>$("#"+i).oninput=demo);
$$("[data-v]").forEach(b=>b.onclick=()=>{[$("#t").value,$("#h").value,$("#w").value]=b.dataset.v.split(" ");demo();scrollTo({top:0})});

/* log entry with validation */
$("#add").onclick=()=>{const t=$("#t").value,h=$("#h").value,w=$("#w").value,d=$("#dt").value,e=$("#er");e.textContent="";
 if([t,h,w,d].some(v=>v===""))return e.textContent="Fill temperature, humidity, wind and date.";
 if(+h<0||+h>100)return e.textContent="Humidity must be 0–100. Not logged.";
 if(+w<0||+w>200)return e.textContent="Wind must be 0–200. Not logged.";
 if(+t<-50||+t>60)return e.textContent="Temperature must be −50 to 60.";
 const lvl=cls(+t,+h,+w),go=()=>mutate(()=>{S.log.push({id:Date.now(),date:d,zone:+$("#zn").value,t:+t,h:+h,w:+w,lvl,fav:false});toast("Logged "+lvl)});
 lvl=="HIGH"?ask("<h3>HIGH risk day</h3><p>Log this HIGH reading?</p>",go):go()};

/* log table */
function view(){const q=$("#q").value.toLowerCase(),lv=$("#fl").value,z=$("#fz").value,so=$("#so").value,fv=$("#ff").checked;
 const a=S.log.filter(r=>(!lv||r.lvl==lv)&&(z===""||r.zone==z)&&(!fv||r.fav)&&(!q||(r.date+r.lvl+ZONES[r.zone].n).toLowerCase().includes(q)));
 a.sort(so=="d"?(x,y)=>y.date.localeCompare(x.date)||y.id-x.id:so=="a"?(x,y)=>x.date.localeCompare(y.date)||x.id-y.id:so=="t"?(x,y)=>y.t-x.t:(x,y)=>RANK[y.lvl]-RANK[x.lvl]);return a}
function renderLog(){const a=view(),n=Math.max(1,Math.ceil(a.length/5));page=Math.min(page,n);
 $("#tb").innerHTML=a.slice((page-1)*5,page*5).map(r=>{const z=ZONES[r.zone];return`<tr><td><button class="ic" data-f="${r.id}" aria-label="Bookmark">${r.fav?"★":"☆"}</button></td><td>${r.date}</td><td><span class="dot" style="background:${z.c}"></span>${z.e} ${z.n}</td><td>${r.t} / ${r.h} / ${r.w}</td><td><span class="tag t-${r.lvl}">${r.lvl}</span></td><td><button class="ic" data-x="${r.id}" aria-label="Delete">🗑</button></td></tr>`}).join("")||'<tr><td colspan="6">No readings. Log one above.</td></tr>';
 $("#pg").textContent=`Page ${page} / ${n}`;$("#pv").disabled=page<=1;$("#nx").disabled=page>=n}
$("#tb").onclick=e=>{const f=e.target.dataset.f,x=e.target.dataset.x;
 if(f)mutate(()=>{const r=S.log.find(r=>r.id==f);r.fav=!r.fav});
 if(x)mutate(()=>{S.log=S.log.filter(r=>r.id!=x)})};
["q","fl","fz","so","ff"].forEach(i=>$("#"+i).oninput=()=>{page=1;renderLog()});
$("#pv").onclick=()=>{page--;renderLog()};$("#nx").onclick=()=>{page++;renderLog()};
const doUndo=()=>{if(!undo.length)return toast("Nothing to undo");S=JSON.parse(undo.pop());save();renderAll();toast("Undone")};
$("#un").onclick=doUndo;

/* export / import / backup / share */
$("#ex").onclick=()=>dl("fire-log.csv","date,zone,temp,humidity,wind,level\n"+S.log.map(r=>[r.date,ZONES[r.zone].n,r.t,r.h,r.w,r.lvl].join(",")).join("\n"),"text/csv");
const rd=(el,fn)=>el.onchange=()=>{const f=el.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{fn(r.result)}catch(e){toast("Could not read file")}el.value=""};r.readAsText(f)};
rd($("#im"),txt=>{let n=0;const rows=[];txt.trim().split(/\r?\n/).slice(1).forEach((l,i)=>{const[d,zn,t,h,w]=l.split(",");const z=ZONES.findIndex(z=>z.n==zn);
 if(/^\d{4}-\d\d-\d\d$/.test(d)&&z>=0&&[t,h,w].every(v=>v!==undefined&&v.trim()!==""&&!isNaN(v))&&cls(+t,+h,+w)!="INVALID INPUT"){rows.push({id:Date.now()+i,date:d,zone:z,t:+t,h:+h,w:+w,lvl:cls(+t,+h,+w),fav:false});n++}});
 mutate(()=>{S.log.push(...rows)});toast(`Imported ${n} rows`)});
$("#bk").onclick=()=>dl("fire-backup.json",JSON.stringify(S),"application/json");
rd($("#rs"),txt=>{const o=JSON.parse(txt);if(!Array.isArray(o.log))throw 0;mutate(()=>{S=Object.assign(S,o)});toast("Restored")});
$("#rb").onclick=()=>{try{const b=JSON.parse(localStorage.ffrc_bk||"[]");if(b.length<2)return toast("No earlier version");mutate(()=>{S=JSON.parse(b[1])})}catch(e){}};
$("#pd").onclick=()=>print();
$("#sn").onclick=()=>{const c=document.createElement("canvas");c.width=600;c.height=300;const g=c.getContext("2d");g.fillStyle="#1f4a34";g.fillRect(0,0,600,300);g.fillStyle="#fff";
 g.font="bold 28px Georgia";g.fillText("Forest Fire Risk Snapshot",30,60);g.font="20px Arial";const hi=new Set(S.log.filter(r=>r.lvl=="HIGH").map(r=>r.date)).size;
 [`Readings: ${S.log.length}`,`HIGH days: ${hi}`,`Calm-day streak: ${streak()}`,`Date: ${iso(new Date())}`].forEach((l,i)=>g.fillText(l,30,120+i*38));dl("fire-snapshot.png",c.toDataURL("image/png"))};

/* insights */
function streak(){const m={};S.log.forEach(r=>m[r.date]=Math.max(m[r.date]||0,RANK[r.lvl]));const ds=Object.keys(m).sort().reverse();if(!ds.length)return 0;
 let n=0,d=new Date(ds[0]+"T00:00");while(m[iso(d)]===1){n++;d.setDate(d.getDate()-1)}return n}
function renderStats(){const hi=new Set(S.log.filter(r=>r.lvl=="HIGH").map(r=>r.date)).size;[[ "#c1",S.log.length],["#c2",hi],["#c3",streak()]].forEach(([s,v])=>count($(s),v))}
function count(el,v){const a=+el.textContent,t0=performance.now();const f=t=>{const k=Math.min(1,(t-t0)/600);el.textContent=Math.round(a+(v-a)*k);if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
function renderHeat(){const m={},now=new Date();S.log.forEach(r=>m[r.date]=Math.max(m[r.date]||0,RANK[r.lvl]));let h="";
 for(let i=34;i>=0;i--){const d=new Date(now);d.setDate(now.getDate()-i);const k=iso(d),v=m[k]||0;h+=`<i class="h${v}" title="${k}: ${["no data","LOW","MODERATE","HIGH"][v]}"></i>`}$("#hm").innerHTML=h}
function renderChart(){const a=[...S.log].sort((x,y)=>x.date.localeCompare(y.date)||x.id-y.id).slice(-14),s=$("#ch");if(a.length<2){s.innerHTML='<text x="10" y="50" fill="currentColor">Log 2+ readings</text>';return}
 const lo=Math.min(...a.map(r=>r.t)),hi=Math.max(...a.map(r=>r.t)),sp=hi-lo||1;
 const p=a.map((r,i)=>`${10+i*280/(a.length-1)},${90-(r.t-lo)/sp*80}`).join(" ");s.innerHTML=`<polyline points="${p}" fill="none" stroke="#e4572e" stroke-width="2"/>`+a.map((r,i)=>`<circle cx="${10+i*280/(a.length-1)}" cy="${90-(r.t-lo)/sp*80}" r="3" fill="#e4572e"><title>${r.date}: ${r.t}°C</title></circle>`).join("")}
function renderInsights(){const n=S.log.length,now=new Date(),mk=iso(now).slice(0,7),hm=new Set(S.log.filter(r=>r.lvl=="HIGH"&&r.date.startsWith(mk)).map(r=>r.date)).size;
 $("#gl").value=S.goal;$("#gb").style.width=Math.min(100,S.goal?hm/S.goal*100:hm?100:0)+"%";
 const dim=new Date(now.getFullYear(),now.getMonth()+1,0).getDate(),pr=Math.round(hm/now.getDate()*dim);
 $("#gt").textContent=`${hm} HIGH days so far. Projected month end: ${pr}. ${pr>S.goal?"Over goal.":"On track."}`;
 const L=[];if(n){const hot=S.log.reduce((a,r)=>r.t>a.t?r:a),zc={};S.log.forEach(r=>zc[r.zone]=(zc[r.zone]||0)+1);const tz=Object.keys(zc).sort((a,b)=>zc[b]-zc[a])[0];
  L.push(`${Math.round(S.log.filter(r=>r.lvl=="HIGH").length/n*100)}% of readings are HIGH`,`Hottest: ${hot.t}°C on ${hot.date}`,`Most logged zone: ${ZONES[tz].n}`)}else L.push("No data yet");
 $("#in").innerHTML=L.map(x=>`<li>${x}</li>`).join("");
 const st=streak();$("#bd").textContent=[[n>=1,"🌱 First log"],[n>=10,"🔟 10 logs"],[st>=3,"🍃 3 calm days"],[st>=7,"🛡️ 7 calm days"]].filter(b=>b[0]).map(b=>b[1]).join("  ")||"Log readings to earn badges";
 const la=[...S.log].sort((x,y)=>y.date.localeCompare(x.date)||y.id-x.id)[0],al=$("#al");
 al.textContent=la?`Latest alert level: ${la.lvl} (${la.date})`:"No readings yet";al.style.background=la?{HIGH:"#e4572e",MODERATE:"#b9770e",LOW:"#2f6d4d"}[la.lvl]:"#2f6d4d";
 $("#pf").textContent=S.user?`Welcome, ${S.user}. ${n} readings, ${hm} HIGH days this month.`:"Log in to see your dashboard.";$("#lg").textContent=S.user?"Log out":"Log in"}
$("#gl").oninput=()=>{S.goal=Math.max(0,+$("#gl").value||0);save();renderInsights()};
function renderAll(){renderLog();renderStats();renderHeat();renderChart();renderInsights()}

/* auth (demo: stored in this browser only) */
$("#lg").onclick=()=>{if(S.user){mutate(()=>{S.user=""});return toast("Logged out")}
 const form=()=>{ask(`<h3>${signup?"Sign up":"Log in"}</h3><label>Name<input id="un1" autocomplete="username"></label><label>Password<input id="pw" type="password" autocomplete="current-password"></label><label><input id="sp" type="checkbox" style="width:auto"> Show password</label><p id="ae" class="bad"></p><button type="button" class="b" id="sw">${signup?"Have an account? Log in":"New here? Sign up"}</button>`,null);
  $("#sp").onchange=e=>$("#pw").type=e.target.checked?"text":"password";$("#sw").onclick=()=>{signup=!signup;$("#dlg").close();form()};
  $("#dk").onclick=e=>{const n=$("#un1").value.trim(),p=$("#pw").value;if(!n||p.length<6){e.preventDefault();$("#ae").textContent="Enter a name and a password of 6+ characters.";return}mutate(()=>{S.user=n});toast("Welcome, "+n)}};form()};

/* tools */
$("#ti").onkeydown=e=>{if(e.key!="Enter")return;const v=e.target.value.trim(),o=$("#term");e.target.value="";o.textContent+="$ "+v+"\n";
 if(v=="clear"){o.textContent="";return}const p=v.split(/\s+/).map(Number);o.textContent+=(p.length==3&&!p.some(isNaN)?cls(...p):"usage: temp humidity wind")+"\n";o.scrollTop=1e5};
const CASES=[[36,25,25,"HIGH"],[35,30,20,"HIGH"],[32,40,5,"MODERATE"],[30,40,0,"MODERATE"],[34.9,30,20,"MODERATE"],[25,60,10,"LOW"],[30,101,10,"INVALID INPUT"],[30,-1,10,"INVALID INPUT"],[30,40,-5,"INVALID INPUT"],[40,20,201,"INVALID INPUT"],[40,120,30,"INVALID INPUT"]];
$("#rt").onclick=()=>{$("#tl").innerHTML=CASES.map(([t,h,w,x])=>{const r=cls(t,h,w);return`<li class="${r==x?"ok":"bad"}">${r==x?"✔":"✘"} ${t} ${h} ${w} → ${r}</li>`}).join("")};
$("#rmb").onclick=async()=>{const m=Math.max(1,+$("#rm").value||60);try{if("Notification"in window&&Notification.permission=="default")await Notification.requestPermission()}catch(e){}
 setTimeout(()=>{toast("Reminder: log today's weather");try{if(Notification.permission=="granted")new Notification("Log today's weather")}catch(e){}},m*60000);toast(`Reminder in ${m} min (keep this tab open)`)};

/* ui */
const setTheme=t=>{S.theme=t;document.documentElement.dataset.theme=t;save()};
$("#th").onclick=()=>setTheme(S.theme=="dark"?"light":"dark");
$("#mb").onclick=()=>{const o=$("#menu").classList.toggle("open");$("#mb").setAttribute("aria-expanded",o)};
$("#dd").onclick=e=>{e.stopPropagation();const o=$("#dd").parentNode.classList.toggle("open");$("#dd").setAttribute("aria-expanded",o)};
document.onclick=()=>{$(".dd").classList.remove("open");$("#menu").classList.remove("open")};
$$(".tabs button").forEach(b=>b.onclick=()=>{$$(".tabs button").forEach(x=>x.setAttribute("aria-selected",x==b));$$(".pn").forEach(p=>p.hidden=p.id!=b.dataset.p)});
$("#cp").onclick=()=>navigator.clipboard.writeText($("#code").textContent).then(()=>toast("Code copied"),()=>toast("Copy failed"));
$("#up").onclick=()=>scrollTo({top:0});onscroll=()=>$("#up").style.display=scrollY>400?"block":"none";
onkeydown=e=>{if(e.target.matches("input,select,textarea"))return;if(e.key=="/"){e.preventDefault();$("#q").focus()}
 else if(e.key=="d")$("#th").click();else if((e.ctrlKey||e.metaKey)&&e.key=="z"){e.preventDefault();doUndo()}else if(e.key=="?")toast("/ search · d dark mode · Ctrl+Z undo")};
const nf=()=>{const h=location.hash.slice(1);$("#nf").style.display=h&&!document.getElementById(h)?"grid":"none"};onhashchange=nf;nf();
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");const s=e.target.closest("[data-n]");if(s){$$("nav [data-s]").forEach(a=>a.classList.toggle("on",a.dataset.s==s.id));$("#bc").textContent="Home / "+s.dataset.n}}}),{rootMargin:"-40% 0px -50% 0px"});
$$(".rv,[data-n]").forEach(e=>io.observe(e));
const rv=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&e.target.classList.add("in")),{threshold:.1});$$(".rv").forEach(e=>rv.observe(e));

/* init */
$("#zn").innerHTML=ZONES.map((z,i)=>`<option value="${i}">${z.e} ${z.n}</option>`).join("");
$("#fz").innerHTML='<option value="">All zones</option>'+ZONES.map((z,i)=>`<option value="${i}">${z.e} ${z.n}</option>`).join("");
$("#dt").value=iso(new Date());document.documentElement.dataset.theme=S.theme;demo();$("#rt").click();
addEventListener("load",()=>setTimeout(()=>{$("#ld").classList.add("x");renderAll()},500));
