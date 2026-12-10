
/* ================= more.js: daily challenge, wrong-answer review, duel, badges, settings, update notice ================= */

/* ---------- one line about each stop, shown under the host ---------- */
var CITY=[
  "Tugu Titik Nol Kilometer Indonesia berdiri di Pulau Weh, titik paling barat tempat perjalanan ini dimulai.",
  "Istana Maimun dibangun Kesultanan Deli dan selesai pada 1891. Sampai sekarang masih dihuni kerabat sultan.",
  "Jam Gadang berdiri sejak 1926. Bung Hatta lahir di kota ini pada 1902.",
  "Jembatan Ampera melintasi Sungai Musi sejak 1965. Wilayah ini diyakini pernah menjadi pusat Sriwijaya.",
  "Tugu Monas setinggi 132 meter, puncaknya berupa lidah api berlapis emas.",
  "Gedung Merdeka menjadi tempat Konferensi Asia Afrika pada April 1955.",
  "Sumbu filosofi dari Tugu, Keraton, sampai Panggung Krapyak masuk Warisan Dunia UNESCO pada 2023.",
  "Pertempuran 10 November 1945 di kota ini diperingati setiap tahun sebagai Hari Pahlawan.",
  "Puputan Badung pada 1906 dikenang lewat Monumen Bajra Sandhi di Renon.",
  "Benteng Rotterdam awalnya bernama Benteng Ujung Pandang, dibangun Kerajaan Gowa.",
  "Kota pelabuhan ini menjadi pintu masuk ke Taman Nasional Komodo, Warisan Dunia UNESCO sejak 1991.",
  "Taman Nasional Bunaken di depan kota ini terkenal dengan dinding karangnya yang curam.",
  "UNESCO menetapkan Ambon sebagai Kota Musik pada 2019.",
  "Kota di kaki Pegunungan Sudirman ini menjadi pintu terdekat menuju puncak tertinggi Indonesia.",
  "Puncak Jaya, sekitar 4.884 meter, adalah titik tertinggi Indonesia dan salah satu tujuh puncak benua."
];
/* longitude, latitude of each stop, for the badge map */
var GEO=[[95.32,5.89],[98.67,3.59],[100.37,-0.31],[104.76,-2.99],[106.85,-6.21],[107.61,-6.91],[110.36,-7.80],[112.75,-7.25],[115.22,-8.65],[119.43,-5.15],[119.89,-8.50],[124.84,1.47],[128.18,-3.70],[136.89,-4.55],[137.16,-4.08]];
/* the photo of the current stop, with its credit on a small button */
function cityPhoto(lv){
  var im=$("banImg"),c=CREDITS[lv-1];
  if(IMG[lv-1]){im.src=IMG[lv-1];im.alt=c?c.cap:place(lv);}
  $("banCr").textContent=c?"Foto: "+c.cap:"";$("banCr").dataset.credit=lv;
}
function openCredits(){
  var h="";CREDITS.forEach(function(c){h+='<li><a href="'+esc(c.url)+'" target="_blank" rel="noopener">'+esc(c.cap)+'</a>, oleh '+esc(c.by)+', '+esc(c.lic)+'</li>';});
  $("creditList").innerHTML=h;openDlg("creditDlg");
}
function cityNote(lv){var el=$("cityNote");el.textContent="";var b=document.createElement("b");b.textContent=place(lv)+". ";el.appendChild(b);el.appendChild(document.createTextNode(CITY[lv-1]));}

/* ---------- wrong answers: kept until answered right once, anywhere ---------- */
var BYID={};BANK.forEach(function(q){BYID[q.id]=q;});
function wrongMap(){var m=store.get("wrong",{}),out={};for(var k in m)if(BYID[k])out[k]=m[k];return out;}
function wrongCount(){return Object.keys(wrongMap()).length;}
function noteWrong(q,ok){
  if(!q||!q.id||!BYID[q.id])return;
  var m=store.get("wrong",{});
  if(ok){if(m[q.id]){delete m[q.id];store.set("fixed",store.get("fixed",0)+1);}}
  else m[q.id]=(m[q.id]||0)+1;
  store.set("wrong",m);
}
function wrongButtons(){
  var n=wrongCount();
  ["wrongBtn2","wrongBtn3"].forEach(function(id){$(id).hidden=!n;$(id).textContent="Ulang soal salah ("+n+")";});
}
/* review lists: a toggle to show only the questions that went wrong */
function reviewFilter(box){
  var items=box.querySelectorAll(".ritem"),bad=0;
  [].forEach.call(items,function(it){var b=!!it.querySelector(".r-bad");it.classList.toggle("bad",b);if(b)bad++;});
  box.classList.remove("only-bad");
  if(!bad||bad===items.length)return;
  var row=document.createElement("div");row.className="row rfilter";row.setAttribute("role","group");row.setAttribute("aria-label","Saring pembahasan");
  [["Semua soal",false],["Yang salah saja ("+bad+")",true]].forEach(function(x){
    var b=document.createElement("button");b.type="button";b.className="chip";b.textContent=x[0];b.setAttribute("aria-pressed",String(!x[1]));
    b.addEventListener("click",function(){box.classList.toggle("only-bad",x[1]);[].forEach.call(row.children,function(c){c.setAttribute("aria-pressed",String(c===b));});});
    row.appendChild(b);
  });
  var h=box.querySelector("h2");if(h)h.after(row);else box.prepend(row);
}

/* ---------- badges: one per stop passed in the main game, plus achievements ---------- */
function earnCity(lv){var m=store.get("cities",{});if(m[lv])return false;m[lv]=1;store.set("cities",m);return true;}
function feats(){
  var ff=store.get("ffBest",0),c=store.get("cities",{}),ex=store.get("exams",[]),dl=dailyStore(),done=dl.done||{};
  var perfect=Object.keys(done).some(function(k){return done[k]===5;});
  return [
    {n:"Pos aman pertama",d:"Lolos sampai Jakarta.",ok:!!c[5]},
    {n:"Jari kilat",d:"Menang Jari Tercepat di bawah 8 detik.",ok:ff>0&&ff<8},
    {n:"Lulus latihan",d:"Lulus di ketiga bagian Latihan Ujian.",ok:ex.some(function(x){return x.pass;})},
    {n:"Harian sempurna",d:"Lima dari lima di Tantangan Harian.",ok:perfect},
    {n:"Seminggu penuh",d:"Runtunan Tantangan Harian 7 hari.",ok:(dl.best||0)>=7},
    {n:"Belajar dari salah",d:"Membereskan 20 soal dari daftar soal salah.",ok:store.get("fixed",0)>=20},
    {n:"Duelis",d:"Menyelesaikan satu duel.",ok:store.get("duels",0)>0}
  ];
}
function mapSVG(c){
  var X=function(lon){return 24+(lon-95)/(137.5-95)*592;},Y=function(lat){return 22+(6.5-lat)/16*196;};
  var pts=GEO.map(function(g){return X(g[0]).toFixed(1)+","+Y(g[1]).toFixed(1);}).join(" ");
  var got=PLACES.filter(function(p,i){return c[i+1];}).length;
  var s='<svg class="bmap" viewBox="0 0 640 240" role="img" aria-label="Peta rute: '+got+' dari 15 kota sudah dilewati"><polyline points="'+pts+'" fill="none" class="bm-route"/>';
  GEO.forEach(function(g,i){s+='<circle cx="'+X(g[0]).toFixed(1)+'" cy="'+Y(g[1]).toFixed(1)+'" r="'+(i===14?9:7)+'" class="'+(c[i+1]?"bm-on":"bm-off")+'"><title>'+PLACES[i]+(c[i+1]?", sudah dilewati":", belum")+'</title></circle>';});
  s+='<text x="'+X(GEO[0][0])+'" y="'+(Y(GEO[0][1])-14)+'" class="bm-t">Sabang</text><text x="'+(X(GEO[14][0])-4)+'" y="'+(Y(GEO[14][1])-16)+'" text-anchor="end" class="bm-t">Puncak Jaya</text>';
  return s+'</svg>';
}
function openBadges(){
  var c=store.get("cities",{}),got=0,h="";
  PLACES.forEach(function(p,i){var on=!!c[i+1];if(on)got++;h+='<li class="'+(on?"on":"")+(SAFE[i+1]?" safe":"")+'">'+(IMG[i]?'<img src="'+IMG[i]+'" alt="" loading="lazy">':'')+'<span><i aria-hidden="true">'+(i+1)+'</i>'+p+'<span class="sr">'+(on?", sudah dilewati":", belum")+'</span></span></li>';});
  $("badgeCities").innerHTML=h;$("badgeMap").innerHTML=mapSVG(c);
  var f=feats(),fg=f.filter(function(x){return x.ok;}).length,fh="";
  f.forEach(function(x){fh+='<li class="'+(x.ok?"on":"")+'"><b>'+x.n+'</b><span>'+x.d+'</span><em>'+(x.ok?"Didapat":"Belum")+'</em></li>';});
  $("badgeFeats").innerHTML=fh;
  $("badgeSum").textContent=got+" dari 15 kota sudah dilewati, "+fg+" dari "+f.length+" lencana prestasi. Kota dihitung setelah pertanyaannya dijawab benar di permainan utama.";
  openDlg("badgeDlg");
}

/* ---------- daily challenge: same five questions for everyone on the same date ---------- */
function dkey(d){d=d||new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
function yesterday(){var d=new Date();d.setDate(d.getDate()-1);return dkey(d);}
function seeded(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};}
function dailyQuestions(key){
  var rnd=seeded(parseInt(hid("harian|"+(key||dkey())),36)),out=[];
  for(var t=1;t<=5;t++){var pool=BANK.filter(function(q){return q.t===t;}).sort(function(a,b){return a.id<b.id?-1:1;});out.push(pool[Math.floor(rnd()*pool.length)]);}
  return out;
}
function dailyStore(){return store.get("daily",{});}
function dailyStreak(dl){return dl.last===dkey()||dl.last===yesterday()?(dl.streak||0):0;}
function dateLong(key){var p=key.split("-");return new Date(+p[0],+p[1]-1,+p[2]).toLocaleDateString("id-ID",{day:"numeric",month:"long",year:"numeric"});}
/* once all five are answered, count the day toward the streak (only once per date) */
function dailyClose(){
  var dl=dailyStore();if(!D||D.kind!=="daily"||D.res.length<5||dl.last===D.key)return;
  dl.streak=dl.last===yesterday()?(dl.streak||0)+1:1;dl.last=D.key;dl.best=Math.max(dl.best||0,dl.streak);
  dl.done=dl.done||{};dl.done[D.key]=D.res.filter(function(r){return r.ok;}).length;
  var ks=Object.keys(dl.done).sort();if(ks.length>90)ks.slice(0,ks.length-90).forEach(function(k){delete dl.done[k];});
  store.set("daily",dl);
}
function startDaily(){
  var key=dkey(),dl=dailyStore(),qs=dailyQuestions(key);
  if(dl.date!==key){dl.date=key;dl.res=[];store.set("daily",dl);}
  var res=(dl.res||[]).map(function(r){return {q:BYID[r.id]||qs[0],picked:r.p,ok:r.ok};});
  D={kind:"daily",qs:qs,i:res.length,res:res,score:res.filter(function(r){return r.ok;}).length,key:key};
  if(D.i>=5){drFinish();return;}
  show("drill");drLoad();
}

/* ---------- the drill runner shared by daily, review, category practice and duel ---------- */
var D=null;
var DR_NAME={daily:"Tantangan Harian",wrong:"Ulang soal salah",cat:"Latihan kategori",duel:"Duel"};
function startWrong(){
  var m=wrongMap(),ids=shuffle(Object.keys(m)).slice(0,10);
  if(!ids.length){announce("Daftar soal salah masih kosong.");return;}
  D={kind:"wrong",qs:ids.map(function(k){return BYID[k];}),i:0,res:[],score:0};show("drill");drLoad();
}
function startCat(c){
  var qs=freshest(BANK.filter(function(q){return q.c===c;}),10).sort(function(a,b){return a.t-b.t;});
  if(!qs.length)return;
  D={kind:"cat",cat:c,qs:qs,i:0,res:[],score:0};show("drill");drLoad();
}
function startDuel(a,b){
  var mode=currentMode(),qs=[];
  for(var r=1;r<=5;r++)for(var p=0;p<2;p++){var x=freshest(BANK.filter(function(q){return q.t===r&&qs.indexOf(q)<0&&inMode(q,mode);}),1)[0];if(x)qs.push(x);}
  D={kind:"duel",qs:qs,i:0,res:[],score:0,players:[{name:a,score:0,right:0},{name:b,score:0,right:0}]};
  show("drill");drLoad();
}
function drLoad(){
  var q=D.qs[D.i],n=D.qs.length,duel=D.kind==="duel";
  D.opts=shuffle(q.o.map(function(t,k){return {text:t,correct:k===0};}));D.phase="ask";D.sel=-1;
  $("drKind").textContent=D.kind==="cat"?"Latihan "+D.cat:DR_NAME[D.kind];
  if(duel){var r=Math.floor(D.i/2)+1,pl=D.players[D.i%2];$("drCount").textContent="Giliran "+pl.name;$("drScoreL").textContent="Babak "+r+" dari 5";$("drScore").textContent=r+" poin";}
  else{$("drCount").textContent="Soal "+(D.i+1)+" dari "+n;$("drScoreL").textContent="Benar";$("drScore").textContent=D.score;}
  $("duelBar").hidden=!duel;
  if(duel)$("duelBar").innerHTML=D.players.map(function(p,k){return '<div class="pl'+(k===D.i%2?" now":"")+'"><span>'+esc(p.name)+'</span><b>'+p.score+'</b></div>';}).join("");
  catChip($("drCat"),q.c,", tingkat "+q.t);
  $("drText").textContent=q.q;markSeen(q);
  var box=$("drOpts");box.innerHTML="";
  D.opts.forEach(function(o,k){
    var b=document.createElement("button");b.type="button";b.className="ans";
    b.innerHTML='<span class="key" aria-hidden="true">'+KEYS[k]+'</span><span class="txt"></span>';b.querySelector(".txt").textContent=o.text;
    b.setAttribute("aria-label","Jawaban "+KEYS[k]+": "+o.text);b.addEventListener("click",function(){drPick(k);});box.appendChild(b);
  });
  $("drFb").hidden=true;
  $("drQuit").textContent=duel?"Hentikan duel":D.kind==="daily"?"Lanjutkan nanti":"Selesai";
  drStartTimer();
  $("drText").focus({preventScroll:true});window.scrollTo(0,0);
  announce((duel?"Giliran "+D.players[D.i%2].name+". ":"Soal "+(D.i+1)+". ")+q.q);
}
function drStartTimer(){
  drStopTimer();var el=$("drTime");
  if(D.kind!=="duel"||SET.relax){el.hidden=true;return;}
  D.total=30;D.deadline=Date.now()+30000;D.left=30;D.paused=false;el.hidden=false;drDraw();
  D.timer=setInterval(function(){
    if(D.paused)return;var left=Math.max(0,Math.ceil((D.deadline-Date.now())/1000));
    if(left!==D.left){D.left=left;drDraw();if(left<=5&&left>0)SFX.tick();}
    if(left===0)drPick(-1);
  },200);
}
function drDraw(){var el=$("drTime");el.innerHTML=D.left+'<small>detik</small>';el.classList.toggle("low",D.left<=5);el.setAttribute("aria-label","Sisa waktu "+D.left+" detik");}
function drStopTimer(){if(D&&D.timer){clearInterval(D.timer);D.timer=null;}}
function drPause(){if(D&&D.timer&&!D.paused&&!$("drill").hidden){D.paused=true;D.pausedLeft=D.deadline-Date.now();}}
function drResume(){if(D&&D.timer&&D.paused){D.paused=false;D.deadline=Date.now()+D.pausedLeft;}}
function drPick(k){
  if(!D||D.phase!=="ask")return;D.phase="shown";drStopTimer();
  var q=D.qs[D.i],timedOut=k<0,ok=!timedOut&&D.opts[k].correct,btns=$("drOpts").children;
  for(var j=0;j<btns.length;j++){var b=btns[j];b.disabled=true;if(D.opts[j].correct){b.classList.add("correct");addTag(b,"Benar");}else if(j===k){b.classList.add("wrong");addTag(b,"Jawabanmu");}}
  var picked=timedOut?null:D.opts[k].text;
  D.res.push({q:q,picked:picked,ok:ok,timedOut:timedOut,player:D.kind==="duel"?D.i%2:null});
  recordCat(q.c,ok);noteWrong(q,ok);
  if(ok)D.score++;
  var last=D.i>=D.qs.length-1,title,stampT;
  if(D.kind==="duel"){
    var pl=D.players[D.i%2],pts=q.t;if(ok){pl.score+=pts;pl.right++;}
    title=ok?pl.name+" benar, tambah "+pts+" poin.":timedOut?"Waktu "+pl.name+" habis.":"Belum tepat, "+pl.name+".";
    $("duelBar").innerHTML=D.players.map(function(p,x){return '<div class="pl'+(x===D.i%2?" now":"")+'"><span>'+esc(p.name)+'</span><b>'+p.score+'</b></div>';}).join("");
  }else{title=ok?"Benar.":timedOut?"Waktu habis.":"Belum tepat.";$("drScore").textContent=D.score;}
  if(D.kind==="daily"){var dl=dailyStore();dl.res=D.res.map(function(r){return {id:r.q.id,ok:r.ok,p:r.picked};});store.set("daily",dl);dailyClose();}
  stamp($("drStamp"),ok?"Benar":timedOut?"Waktu habis":"Salah",ok?"":"bad");
  $("drFbTitle").textContent=title;
  $("drFbAnswer").textContent=ok?"":"Jawaban yang benar: "+q.o[0]+".";$("drFbAnswer").hidden=ok;
  $("drFbFact").textContent=q.f;
  $("drNext").textContent=last?"Lihat hasil":D.kind==="duel"?"Giliran "+D.players[(D.i+1)%2].name:"Soal berikutnya";
  $("drFb").hidden=false;
  if(ok){SFX.correct();buzz(30);}else{SFX.wrong();buzz([70,50,70]);}
  announce(title+" "+$("drFbAnswer").textContent);
  $("drNext").focus({preventScroll:true});
  $("drFb").scrollIntoView({block:"nearest",behavior:reduced?"auto":"smooth"});
}
function drNext(){if(!D)return;if(D.i>=D.qs.length-1){drFinish();return;}D.i++;drLoad();}
function drQuit(){
  if(!D)return;drStopTimer();
  if(D.kind==="daily"||!D.res.length||D.kind==="duel"){renderStats();show("start");return;}
  drFinish();
}
function squares(res){return res.map(function(r){return '<i class="'+(r.ok?"ok":"x")+'"></i>';}).join("");}
function drFinish(){
  drStopTimer();
  var K=D.kind,res=D.res,n=res.length,right=res.filter(function(r){return r.ok;}).length,sum="",title="",again=true,share=false;
  if(K==="daily"){
    dailyClose();var dl=dailyStore(),st=dailyStreak(dl);
    title=right===5?"Lima dari lima. Sempurna.":right+" dari 5 benar hari ini.";
    sum='<div class="sq" aria-label="'+res.map(function(r,i){return "soal "+(i+1)+(r.ok?" benar":" salah");}).join(", ")+'" role="img">'+squares(res)+'</div><p>Runtunan <b>'+st+' hari</b> · terbaik '+(dl.best||st)+' hari</p><p class="note">Tantangan berikutnya muncul besok. Semua pemain mendapat lima soal yang sama.</p>';
    again=false;share=true;
  }else if(K==="duel"){
    var a=D.players[0],b=D.players[1];store.set("duels",store.get("duels",0)+1);store.set("duelNames",[a.name,b.name]);
    title=a.score===b.score?"Seri, "+a.score+" lawan "+b.score+".":(a.score>b.score?a.name:b.name)+" menang, "+Math.max(a.score,b.score)+" lawan "+Math.min(a.score,b.score)+".";
    sum='<div class="duelbar">'+D.players.map(function(p){return '<div class="pl"><span>'+esc(p.name)+'</span><b>'+p.score+'</b><small>'+p.right+' dari 5 benar</small></div>';}).join("")+'</div><p class="note">Babak 1 bernilai 1 poin, babak 5 bernilai 5 poin.</p>';
    share=true;
  }else{
    var left=wrongCount();
    title="Benar "+right+" dari "+n+".";
    sum='<div class="sq" role="img" aria-label="'+right+' benar dari '+n+'">'+squares(res)+'</div>'+(K==="wrong"?'<p>Sisa di daftar soal salah: <b>'+left+'</b></p>':'<p>Kategori '+esc(D.cat)+'. Hasilnya masuk ke rapor.</p>');
    again=K==="cat"||left>0;
  }
  $("drEndKind").textContent=K==="cat"?"Latihan "+D.cat:DR_NAME[K]+(K==="daily"?", "+dateLong(D.key):"");
  $("drEndTitle").textContent=title;$("drSum").innerHTML=sum;
  $("drShare").hidden=!share;$("drAgain").hidden=!again;$("drAgain").textContent=K==="duel"?"Duel ulang":K==="wrong"?"Ulang lagi":"Main lagi";
  var r='<h2>Pembahasan</h2>';
  res.forEach(function(h,i){
    var who=K==="duel"?esc(D.players[h.player].name)+" · ":"";
    var st=h.ok?'<span class="r-ok">Benar</span>':h.timedOut?'<span class="r-bad">Waktu habis</span>':'<span class="r-bad">Salah: '+esc(h.picked)+'</span>';
    r+='<div class="ritem"><div class="meta"><span>'+who+'Soal '+(i+1)+'</span><span>'+esc(h.q.c)+' · tingkat '+h.q.t+'</span>'+st+'</div><div><p class="q">'+esc(h.q.q)+'</p><p>Jawaban: <b>'+esc(h.q.o[0])+'</b></p><p class="f">'+esc(h.q.f)+'</p></div></div>';
  });
  $("drReview").innerHTML=r;reviewFilter($("drReview"));
  show("drillEnd");$("drEndTitle").focus({preventScroll:true});
  if(K==="daily"&&right===5||K==="duel")SFX.gong();
  announce(title);
}
function drShareText(){
  if(D.kind==="daily"){var dl=dailyStore();return "Tantangan Harian Puncak Nusantara, "+dateLong(D.key)+": "+D.score+" dari 5\n"+D.res.map(function(r){return r.ok?"🟩":"🟥";}).join("")+"\nRuntunan "+dailyStreak(dl)+" hari. Coba soal yang sama: "+GAME_URL;}
  var a=D.players[0],b=D.players[1];
  return "Duel Puncak Nusantara: "+a.name+" "+a.score+", "+b.name+" "+b.score+". Tantang temanmu: "+GAME_URL;
}
function drAgain(){
  if(D.kind==="duel")startDuel(D.players[0].name,D.players[1].name);
  else if(D.kind==="cat")startCat(D.cat);
  else startWrong();
}

/* ---------- start-screen teasers ---------- */
function moreTeasers(){
  var dl=dailyStore(),key=dkey(),st=dailyStreak(dl),res=dl.date===key?(dl.res||[]):[];
  if(res.length>=5){var r=res.filter(function(x){return x.ok;}).length;$("dailyText").textContent="Hari ini: "+r+" dari 5 benar. Runtunan "+st+" hari. Tantangan baru muncul besok.";$("dailyBtn").textContent="Lihat hasil hari ini";$("dailyBtn").classList.remove("primary");}
  else{$("dailyText").textContent=(res.length?"Kamu berhenti di soal "+(res.length+1)+" dari 5. ":"Lima soal yang sama untuk semua pemain hari ini, dari mudah sampai sulit. ")+(st?"Runtunan "+st+" hari, jangan sampai putus.":"Main tiap hari untuk menjaga runtunan.");$("dailyBtn").textContent=res.length?"Lanjutkan tantangan":"Main tantangan hari ini";$("dailyBtn").classList.add("primary");}
  var n=wrongCount();
  $("wrongText").textContent=n?n+" soal pernah kamu jawab salah. Jawab benar sekali, soal itu keluar dari daftar.":"Belum ada soal salah. Soal yang kamu jawab salah di mode mana pun akan dikumpulkan di sini.";
  $("wrongBtn").disabled=!n;$("wrongBtn").textContent=n?"Ulang soal salah ("+Math.min(n,10)+" soal)":"Ulang soal salah";
  var c=store.get("cities",{}),got=Object.keys(c).length,fg=feats().filter(function(x){return x.ok;}).length;
  $("badgeText").textContent=got||fg?got+" dari 15 kota sudah dilewati, "+fg+" lencana prestasi.":"Satu lencana untuk tiap kota yang berhasil kamu lewati, ditambah lencana prestasi.";
}

/* ---------- rapor additions: practice the weakest category, daily stats, exam trend ---------- */
var renderRaporBase=renderRapor;
renderRapor=function(){
  renderRaporBase();
  var body=$("raporBody"),rows=catRows(),dl=dailyStore(),done=dl.done||{},days=Object.keys(done),add="";
  var weak=rows.filter(function(r){return r.n>=MIN_N;})[0]||rows.slice().sort(function(a,b){return a.p-b.p;})[0];
  if(weak)add+='<div class="rpractice"><p>Latih <b>'+esc(weak.c)+'</b> dengan 10 soal dari kategori ini.</p><button class="btn" type="button" id="raporPractice">Latih '+esc(weak.c)+'</button></div>';
  var n=wrongCount();if(n)add+='<div class="rpractice"><p><b>'+n+'</b> soal masih ada di daftar soal salah.</p><button class="btn" type="button" id="raporWrong">Ulang soal salah</button></div>';
  if(days.length){var tot=0;days.forEach(function(k){tot+=done[k];});
    add+='<h3>Tantangan Harian</h3><p class="rline">Runtunan <b>'+dailyStreak(dl)+'</b> hari · terbaik <b>'+(dl.best||0)+'</b> hari · dimainkan <b>'+days.length+'</b> hari · rata-rata <b>'+(tot/days.length).toFixed(1).replace(".",",")+'</b> dari 5</p>';}
  if(add){var wrap=document.createElement("div");wrap.className="rmore";wrap.innerHTML=add;var h3=body.querySelector("h3");if(h3)body.insertBefore(wrap,h3);else body.appendChild(wrap);}
  var ex=store.get("exams",[]);
  if(ex.length>=2){var list=body.querySelector(".exhist");var fig=document.createElement("figure");fig.className="trend";fig.innerHTML=trendSVG(ex.slice(-10));if(list)body.insertBefore(fig,list);}
  if(n===0&&!rows.length&&!days.length&&!ex.length)$("raporBody").innerHTML='<p>Belum ada catatan. Setelah beberapa kali main, di sini kelihatan kategori yang paling kuat dan yang perlu dilatih.</p>';
  $("raporClear").hidden=!rows.length&&!ex.length;
  var pb=$("raporPractice");if(pb)pb.addEventListener("click",function(){closeDlg("raporDlg");startCat(weak.c);});
  var wb=$("raporWrong");if(wb)wb.addEventListener("click",function(){closeDlg("raporDlg");startWrong();});
};
/* exam totals over time: one hue, thin bars, the latest and the best labelled, the rest on hover */
function trendSVG(ex){
  var W=320,H=132,top=18,bot=22,ph=H-top-bot,n=ex.length,gap=W/n,bw=Math.min(22,gap*0.5),best=0,bi=0;
  ex.forEach(function(x,i){var t=x.w+x.n+x.s;if(t>=best){best=t;bi=i;}});
  var s='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Total nilai '+n+' latihan ujian terakhir, dari '+(ex[0].w+ex[0].n+ex[0].s)+' sampai '+(ex[n-1].w+ex[n-1].n+ex[n-1].s)+'. Terbaik '+best+' dari 150.">';
  [0,75,150].forEach(function(v){var y=top+ph-ph*v/150;s+='<line x1="0" x2="'+W+'" y1="'+y+'" y2="'+y+'" class="tg"/>';});
  ex.forEach(function(x,i){
    var t=x.w+x.n+x.s,h=Math.max(2,ph*t/150),cx=gap*i+gap/2,y=top+ph-h,d=new Date(x.d).toLocaleDateString("id-ID",{day:"numeric",month:"short"});
    s+='<g class="tb"><title>'+d+': total '+t+' dari 150, '+(x.pass?"lulus":"belum lulus")+'</title><rect x="'+(cx-gap/2)+'" y="'+top+'" width="'+gap+'" height="'+ph+'" fill="transparent"/><path d="M'+(cx-bw/2)+','+(top+ph)+'V'+(y+4)+'q0,-4 4,-4h'+(bw-8)+'q4,0 4,4V'+(top+ph)+'Z" class="tf"/></g>';
    if(i===n-1||i===bi)s+='<text x="'+cx+'" y="'+(y-5)+'" text-anchor="middle" class="tl">'+t+'</text>';
  });
  s+='<text x="0" y="'+(H-4)+'" class="tx">Lebih lama</text><text x="'+W+'" y="'+(H-4)+'" text-anchor="end" class="tx">Terbaru</text></svg>';
  return s+'<figcaption class="note">Total nilai tiap latihan, dari 150. Garis tengah 75. Daftar lengkapnya di bawah.</figcaption>';
}

/* ---------- settings ---------- */
function applySettings(){
  var r=document.documentElement;
  if(SET.size)r.setAttribute("data-size",String(SET.size));else r.removeAttribute("data-size");
  if(SET.theme==="auto")r.removeAttribute("data-theme");else r.setAttribute("data-theme",SET.theme);
  r.classList.toggle("calm",!!SET.calm);reduced=reducedOS||SET.calm;
}
function syncSettingsForm(){
  [].forEach.call(document.querySelectorAll('input[name="sSize"]'),function(i){i.checked=+i.value===SET.size;});
  [].forEach.call(document.querySelectorAll('input[name="sTheme"]'),function(i){i.checked=i.value===SET.theme;});
  $("sRelax").checked=SET.relax;$("sCalm").checked=SET.calm;$("sSfx").checked=SET.sfx;$("sTick").checked=SET.tick;$("sDrone").checked=SET.drone;$("sVib").checked=SET.vib;
}
function saveSettings(){
  var sz=document.querySelector('input[name="sSize"]:checked'),th=document.querySelector('input[name="sTheme"]:checked');
  SET.size=sz?+sz.value:0;SET.theme=th?th.value:"auto";
  SET.relax=$("sRelax").checked;SET.calm=$("sCalm").checked;SET.sfx=$("sSfx").checked;SET.tick=$("sTick").checked;SET.drone=$("sDrone").checked;SET.vib=$("sVib").checked;
  store.set("set",SET);applySettings();
  if(!SET.drone)stopDrone();else if(S&&!$("game").hidden&&(S.phase==="answering"||S.phase==="confirm"))startDrone(S.level);
}

/* ---------- small notice at the bottom: new version ready ---------- */
var toastFn=null;
function showToast(text,btn,fn){$("toastText").textContent=text;$("toastBtn").textContent=btn||"";$("toastBtn").hidden=!btn;toastFn=fn||null;$("toast").hidden=false;}
function watchUpdate(reg){
  if(!reg||!navigator.serviceWorker.controller)return;
  var hook=function(w){if(!w)return;w.addEventListener("statechange",function(){if(w.state==="activated")showToast("Versi baru Puncak Nusantara sudah siap.","Muat ulang",function(){location.reload();});});};
  if(reg.installing)hook(reg.installing);
  reg.addEventListener("updatefound",function(){hook(reg.installing);});
}

/* ---------- wiring ---------- */
function wireMore(){
  if(IMG[14]){$("heroImg").src=IMG[14];}
  if(IMG[10]){$("dailyImg").src=IMG[10];}
  $("creditBtn").addEventListener("click",openCredits);
  [].forEach.call(document.querySelectorAll(".photo-cr"),function(b){b.addEventListener("click",openCredits);});
  $("dailyBtn").addEventListener("click",startDaily);
  ["wrongBtn","wrongBtn2","wrongBtn3"].forEach(function(id){$(id).addEventListener("click",startWrong);});
  $("badgeBtn").addEventListener("click",openBadges);
  $("duelBtn").addEventListener("click",function(){var nm=store.get("duelNames",["",""]);$("duelA").value=nm[0]||playerName();$("duelB").value=nm[1]||"";openDlg("duelDlg");});
  $("duelForm").addEventListener("submit",function(e){e.preventDefault();var a=($("duelA").value||"").trim()||"Pemain 1",b=($("duelB").value||"").trim()||"Pemain 2";if(a===b)b=b+" 2";closeDlg("duelDlg");startDuel(a,b);});
  $("drNext").addEventListener("click",drNext);
  $("drQuit").addEventListener("click",drQuit);
  $("drShare").addEventListener("click",function(){shareFile=null;shareNow(drShareText());});
  $("drAgain").addEventListener("click",drAgain);
  $("drHome").addEventListener("click",function(){renderStats();show("start");});
  $("setBtn").addEventListener("click",function(){syncSettingsForm();openDlg("setDlg");});
  [].forEach.call($("setDlg").querySelectorAll("input"),function(i){i.addEventListener("change",saveSettings);});
  $("toastBtn").addEventListener("click",function(){$("toast").hidden=true;if(toastFn)toastFn();});
  $("toastX").addEventListener("click",function(){$("toast").hidden=true;});
}
