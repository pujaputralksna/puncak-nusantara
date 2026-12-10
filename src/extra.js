/* ---------- rapor: right/total per category, kept on this device ---------- */
function recordCat(c,ok){var s=store.get("cat",{}),v=s[c]||[0,0];v[1]++;if(ok)v[0]++;s[c]=v;store.set("cat",s);}
var MIN_N=5,WEAK=60,STRONG=80;
function catRows(){
  var s=store.get("cat",{});
  return Object.keys(s).map(function(c){return {c:c,r:s[c][0],n:s[c][1],p:Math.round(s[c][0]/s[c][1]*100)};})
    .sort(function(a,b){var ea=a.n>=MIN_N,eb=b.n>=MIN_N;if(ea!==eb)return ea?-1:1;return ea?a.p-b.p:b.n-a.n;});
}
function sbar(name,pct,mark,detail){
  return '<div class="sbar"><div class="sbar-h"><b>'+esc(name)+'</b><span>'+detail+'</span></div><div class="track"><i style="width:'+Math.max(pct,1)+'%"></i><s style="left:'+mark+'%"></s></div></div>';
}
function raporTeaser(){
  var rows=catRows().filter(function(r){return r.n>=MIN_N;});
  var top=rows.length&&rows[rows.length-1].p>=WEAK&&rows.length>1?rows[rows.length-1]:null;
  $("raporTeaser").textContent=rows.length?"Paling perlu dilatih: "+rows[0].c+" ("+rows[0].p+"% benar)."+(top?" Paling kuat: "+top.c+" ("+top.p+"%).":""):"Persentase jawaban benar per kategori, dari semua perjalanan dan latihan ujian di HP ini.";
}
function renderRapor(){
  var rows=catRows(),ex=store.get("exams",[]),h="";
  $("raporClear").hidden=!rows.length&&!ex.length;$("raporClear").textContent="Hapus catatan";$("raporClear").dataset.arm="";
  if(!rows.length&&!ex.length){$("raporBody").innerHTML='<p>Belum ada catatan. Setelah beberapa kali main, di sini kelihatan kategori yang paling kuat dan yang perlu dilatih.</p>';return;}
  var rated=rows.filter(function(r){return r.n>=MIN_N;});
  if(rated.length){
    var weak=rated[0].p<WEAK?rated[0]:null,top=rated[rated.length-1],strong=top.p>=WEAK&&top!==weak?top:null;
    if(weak||strong)h+='<p class="rsum">'+(weak?'Perlu dilatih: <b>'+esc(weak.c)+'</b>. ':'')+(strong?'Paling kuat: <b>'+esc(strong.c)+'</b>.':'')+'</p>';
  }
  h+='<div class="sbars">';
  rows.forEach(function(r){
    var tag=r.n<MIN_N?"belum cukup data":r.p<WEAK?"perlu latihan":r.p>=STRONG?"kuat":"";var aj=adjOf(r.c);if(aj)tag+=(tag?", ":"")+(aj>0?"soal dinaikkan":"soal diturunkan");
    h+=sbar(r.c,r.p,WEAK,'<b>'+r.p+'%</b> · '+r.r+' dari '+r.n+(tag?' · <em class="t-'+(r.n<MIN_N?"na":r.p<WEAK?"weak":"ok")+'">'+tag+'</em>':''));
  });
  h+='</div><p class="note">Garis tipis menandai '+WEAK+'%. Kategori dengan kurang dari '+MIN_N+' jawaban belum dinilai.'+(SET.adapt?' Kategori yang 85% benar atau lebih dari minimal 8 jawaban mendapat soal satu tingkat lebih sulit, yang 45% atau kurang satu tingkat lebih mudah.':'')+'</p>';
  if(ex.length){
    h+='<h3>Latihan ujian terakhir</h3><ol class="exhist">';
    ex.slice(-5).reverse().forEach(function(x){h+='<li><span>'+new Date(x.d).toLocaleDateString("id-ID",{day:"numeric",month:"short"})+'</span><span>Wawasan '+x.w+', Nalar '+x.n+', Sikap '+x.s+'</span><b>'+(x.w+x.n+x.s)+'</b><span class="'+(x.pass?"r-ok":"r-bad")+'">'+(x.pass?"Lulus":"Belum lulus")+'</span></li>';});
    h+='</ol>';
  }
  $("raporBody").innerHTML=h;
}
function openRapor(){renderRapor();openDlg("raporDlg");}
function clearRapor(){
  var b=$("raporClear");
  if(!b.dataset.arm){b.dataset.arm="1";b.textContent="Ketuk lagi untuk menghapus";return;}
  store.set("cat",{});store.set("exams",[]);renderRapor();raporTeaser();announce("Catatan rapor dihapus.");
}

/* ---------- share: a result card drawn on canvas, plus a plain text line for WhatsApp ---------- */
var shareFile=null,shareURL=null,shareBlob=null,shareImg=null,shareIdx=0;
var INK={paper:"#0A6E7A",card:"#FFFFFF",ink:"#14171F",muted:"#4A5160",rule:"#D9DDE5",sogan:"#FFC53D",merah:"#D7263D",merahT:"#B8172C",nila:"#2F4BC7",ok:"#17803F",wash:"#F3F4F7",kunyit:"#FFC53D"};
function rrect(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
function wrapText(g,text,x,y,maxW,lh){
  var words=String(text).split(" "),line="";
  for(var i=0;i<words.length;i++){var t=line?line+" "+words[i]:words[i];if(g.measureText(t).width>maxW&&line){g.fillText(line,x,y);y+=lh;line=words[i];}else line=t;}
  if(line){g.fillText(line,x,y);y+=lh;}return y;
}
function F_(w,s){return w+" "+s+'px Gabarito, system-ui, sans-serif';}
function frame(g,W,H){
  g.fillStyle=INK.paper;g.fillRect(0,0,W,H);
  var x=60,y=60,w=W-120,h=H-120;
  rrect(g,x,y,w,h,22);g.fillStyle=INK.card;g.fill();g.lineWidth=5;g.strokeStyle=INK.ink;g.stroke();
  g.save();rrect(g,x,y,w,h,22);g.clip();
  g.fillStyle=INK.paper;g.fillRect(x,y,w,40);
  g.fillStyle=INK.kunyit;
  for(var k=x;k<x+w;k+=40){[[11,11,1],[29,29,1],[29,11,-1],[11,29,-1]].forEach(function(o){g.save();g.translate(k+o[0],y+10+o[1]-10);g.rotate(o[2]*Math.PI/4);g.beginPath();g.ellipse(0,0,10,6.6,0,0,Math.PI*2);g.fill();g.restore();});}
  g.restore();
  g.fillStyle=INK.ink;g.fillRect(x,y+40,w,5);
  /* wordmark with the flag */
  var fy=y+100;g.fillStyle="#C8231B";g.fillRect(x+50,fy,44,15);g.fillStyle="#FFFFFF";g.fillRect(x+50,fy+15,44,15);g.lineWidth=3;g.strokeStyle=INK.ink;g.strokeRect(x+50,fy,44,30);
  g.fillStyle=INK.ink;g.font=F_(800,38);g.textBaseline="middle";g.fillText("Puncak Nusantara",x+110,fy+16);g.textBaseline="alphabetic";
  return {x:x+50,w:w-100,top:fy+90,bottom:y+h};
}
/* the brand font's contextual alternates turn "7x2" into "7×2"; drawing each "x" in its own call keeps the link literal */
function plainText(g,s,x,y){s.split(/(x)/).forEach(function(part){if(!part)return;g.fillText(part,x,y);x+=g.measureText(part).width;});}
function footer(g,b){
  g.strokeStyle=INK.ink;g.lineWidth=3;g.beginPath();g.moveTo(b.x,b.bottom-110);g.lineTo(b.x+b.w,b.bottom-110);g.stroke();
  g.fillStyle=INK.muted;g.font=F_(600,26);g.fillText("Main juga:",b.x,b.bottom-66);
  g.fillStyle=INK.ink;g.font=F_(800,28);plainText(g,GAME_URL.replace("https://","").replace(/\/$/,""),b.x,b.bottom-30);
}
function stampAt(g,text,x,y,color){
  g.save();g.translate(x,y);g.rotate(-8*Math.PI/180);g.font=F_(800,40);var w=g.measureText(text.toUpperCase()).width+40;
  g.strokeStyle=color;g.lineWidth=4;rrect(g,-w/2,-36,w,72,10);g.stroke();rrect(g,-w/2+8,-28,w-16,56,6);g.stroke();
  g.fillStyle=color;g.textAlign="center";g.fillText(text.toUpperCase(),0,14);g.restore();
}
function drawGame(){
  var R=S.result,W=1080,H=1350,c=document.createElement("canvas");c.width=W;c.height=H;var g=c.getContext("2d"),b=frame(g,W,H),y=b.top;
  g.fillStyle=INK.muted;g.font=F_(700,28);g.fillText("Cek hadiah · "+new Date().toLocaleDateString("id-ID",{day:"numeric",month:"long",year:"numeric"}),b.x,y);y+=70;
  g.font=F_(600,28);g.fillText("Bayarlah kepada",b.x,y);y+=70;
  g.fillStyle=INK.ink;g.font=F_(800,64);g.fillText(playerName(),b.x,y);y+=26;
  g.strokeStyle=INK.rule;g.setLineDash([6,8]);g.lineWidth=3;g.beginPath();g.moveTo(b.x,y);g.lineTo(b.x+b.w,y);g.stroke();g.setLineDash([]);y+=50;
  g.font=F_(800,104);var amt=rp(R.prize),aw=g.measureText(amt).width+56;
  rrect(g,b.x,y,aw,140,16);g.fillStyle=INK.kunyit;g.fill();g.lineWidth=4;g.strokeStyle=INK.ink;g.stroke();
  g.fillStyle=INK.ink;g.fillText(amt,b.x+28,y+106);y+=196;
  g.fillStyle=INK.ink;g.font="italic "+F_(500,34);y=wrapText(g,terbilang(R.prize),b.x,y,b.w,46)+30;
  /* the trip: 15 stops */
  var n=15,gap=b.w/(n-1);
  g.strokeStyle=INK.rule;g.lineWidth=4;g.setLineDash([4,8]);g.beginPath();g.moveTo(b.x,y);g.lineTo(b.x+b.w,y);g.stroke();g.setLineDash([]);
  for(var i=0;i<n;i++){var v=R.trip[i];g.beginPath();g.arc(b.x+i*gap,y,13,0,Math.PI*2);g.fillStyle=v===true?INK.ok:v===false?INK.merah:INK.card;g.fill();g.lineWidth=4;g.strokeStyle=v===true?INK.ok:v===false?INK.merah:INK.rule;g.stroke();}
  y+=52;g.font=F_(700,24);g.fillStyle=INK.muted;g.fillText(place(1),b.x,y);g.textAlign="right";g.fillText(place(15),b.x+b.w,y);g.textAlign="left";y+=70;
  g.fillStyle=INK.ink;g.font=F_(700,32);
  y=wrapText(g,(R.kind==="win"?"Sampai di "+place(15)+".":R.kind==="quit"?"Turun di "+R.reached+".":"Perjalanan terhenti di "+R.reached+".")+" Benar "+R.correct+" dari "+R.answered+", bantuan terpakai "+R.lifelines+".",b.x,y,b.w,44);
  /* the photo of the stop where the trip ended fills the space above the footer */
  var top=y+20,bot=b.bottom-140;
  if(shareImg&&shareImg.complete&&shareImg.naturalWidth&&bot-top>120){
    var bw=b.w,bh=bot-top,iw=shareImg.naturalWidth,ih=shareImg.naturalHeight,sc=Math.max(bw/iw,bh/ih),sw=bw/sc,sh=bh/sc;
    g.save();rrect(g,b.x,top,bw,bh,18);g.clip();g.drawImage(shareImg,(iw-sw)/2,(ih-sh)/2,sw,sh,b.x,top,bw,bh);g.restore();
    rrect(g,b.x,top,bw,bh,18);g.lineWidth=4;g.strokeStyle=INK.ink;g.stroke();
    var cap=CRED[shareIdx]?CRED[shareIdx].cap:R.reached;g.font=F_(700,24);var cw=g.measureText(cap).width+28;
    rrect(g,b.x+16,bot-56,cw,40,20);g.fillStyle="rgba(10,14,20,.72)";g.fill();g.fillStyle="#fff";g.fillText(cap,b.x+30,bot-28);
  }
  stampAt(g,R.kind==="win"?"Puncak":R.prize>0?"Sah":"Nihil",b.x+b.w-110,b.top+150,R.kind==="win"||R.prize>0?INK.ok:INK.merahT);
  footer(g,b);return c;
}
function drawExam(){
  var X=E.score,W=1080,H=1350,c=document.createElement("canvas");c.width=W;c.height=H;var g=c.getContext("2d"),b=frame(g,W,H),y=b.top;
  g.fillStyle=INK.muted;g.font=F_(700,28);g.fillText("Latihan Ujian · "+new Date().toLocaleDateString("id-ID",{day:"numeric",month:"long",year:"numeric"}),b.x,y);y+=80;
  g.fillStyle=INK.ink;g.font=F_(800,60);g.fillText(playerName(),b.x,y);y+=90;
  g.font=F_(800,130);g.fillStyle=INK.merahT;g.fillText(String(X.total),b.x,y);var tw=g.measureText(String(X.total)).width;
  g.font=F_(700,40);g.fillStyle=INK.muted;g.fillText("dari 150",b.x+tw+20,y);y+=80;
  SECTIONS.forEach(function(s){
    var v=X[s.k],ok=v>=PASS[s.k];
    g.fillStyle=INK.ink;g.font=F_(800,34);g.fillText(s.name,b.x,y);
    g.textAlign="right";g.font=F_(700,30);g.fillStyle=ok?INK.ok:INK.merahT;g.fillText(v+" dari 50 · "+(ok?"lulus":"belum lulus"),b.x+b.w,y);g.textAlign="left";y+=24;
    rrect(g,b.x,y,b.w,26,6);g.fillStyle=INK.wash;g.fill();
    if(v>0){rrect(g,b.x,y,b.w*v/50,26,6);g.fillStyle=INK.nila;g.fill();}
    g.fillStyle=INK.ink;g.fillRect(b.x+b.w*PASS[s.k]/50-2,y-8,4,42);y+=96;
  });
  g.fillStyle=INK.muted;g.font=F_(600,26);g.fillText("Garis hitam: batas lulus tiap bagian.",b.x,y-30);
  stampAt(g,X.pass?"Lulus":"Belum lulus",b.x+b.w-150,b.top+150,X.pass?INK.ok:INK.merahT);
  footer(g,b);return c;
}
function prepareShare(kind){
  shareFile=null;if(shareURL){try{URL.revokeObjectURL(shareURL);}catch(e){}shareURL=null;}
  var go=function(){
    try{var c=kind==="exam"?drawExam():drawGame();
      c.toBlob(function(bl){if(!bl)return;shareBlob=bl;shareURL=URL.createObjectURL(bl);try{shareFile=new File([bl],"puncak-nusantara.png",{type:"image/png"});}catch(e){shareFile=null;}},"image/png");
    }catch(e){}
  };
  var ready=function(){if(document.fonts&&document.fonts.load)document.fonts.load('800 40px Gabarito').then(go,go);else go();};
  if(kind!=="exam"&&S&&S.result){shareIdx=Math.max(0,PLACES.indexOf(S.result.reached));shareImg=new Image();shareImg.onload=ready;shareImg.onerror=ready;shareImg.src=IMG[shareIdx]||"";if(!IMG[shareIdx])ready();}
  else ready();
}
function gameText(){
  var R=S.result,where=R.kind==="win"?"sampai di "+R.reached:R.kind==="quit"?"turun di "+R.reached:"berhenti di "+R.reached;
  return "Aku "+where+" di Puncak Nusantara dan membawa pulang "+rp(R.prize)+". Benar "+R.correct+" dari "+R.answered+", bantuan terpakai "+R.lifelines+". Coba kalahkan: "+GAME_URL;
}
function examText(){
  var X=E.score;
  return "Latihan Ujian Puncak Nusantara: Wawasan "+X.w+", Nalar "+X.n+", Sikap "+X.s+". Total "+X.total+" dari 150, "+(X.pass?"lulus":"belum lulus")+". Coba juga: "+GAME_URL;
}
/* share must start inside the tap, so the image is drawn beforehand (prepareShare) and sent here without waiting */
function shareNow(text){
  /* fallback: WhatsApp's own share link in a new tab; the game page stays where it is */
  var wa=function(){var u="https://wa.me/?text="+encodeURIComponent(text),w=window.open(u,"_blank");if(w){try{w.opener=null;}catch(e){}}else{var a=document.createElement("a");a.href=u;a.target="_blank";a.rel="noopener";document.body.appendChild(a);a.click();a.remove();}};
  try{
    if(shareFile&&navigator.canShare&&navigator.canShare({files:[shareFile]})){navigator.share({files:[shareFile],text:text}).catch(function(e){if(!e||e.name!=="AbortError")wa();});return;}
    if(navigator.share){navigator.share({text:text}).catch(function(e){if(!e||e.name!=="AbortError")wa();});return;}
  }catch(e){}
  wa();
}
/* inside the Claude artifact viewer a plain download link does nothing; the downloads capability saves instead.
   Outside it (the installed web app) window.claude is absent and the normal link stays. */
var dlNS=null,inViewer=!!(window.claude&&window.claude.use);
if(inViewer){window.claude.use("downloads").then(function(d){dlNS=d;}).catch(function(){});}
function saveImage(e){
  if(!inViewer)return;
  e.preventDefault();
  if(!dlNS||!shareBlob){announce("Unduhan tidak tersedia di sini. Tekan lama gambarnya untuk menyimpan.");return;}
  dlNS.save({filename:"puncak-nusantara.png",data:shareBlob}).then(function(){announce("Gambar disimpan.");},function(err){
    var c=err&&err.code;if(c==="declined"||c==="rate_limited")return;
    $("imgDl").hidden=true;announce("Unduhan tidak tersedia di sini. Tekan lama gambarnya untuk menyimpan.");
  });
}
function showImage(){
  if(!shareURL){prepareShare($("end").hidden?"exam":"game");setTimeout(function(){if(shareURL)showImage();},400);return;}
  $("imgOut").src=shareURL;$("imgOut").alt=$("end").hidden?"Gambar hasil latihan ujian":"Gambar cek hadiah "+rp(S.result.prize)+" untuk "+playerName();$("imgDl").href=shareURL;$("imgDl").hidden=inViewer&&!dlNS;
  openDlg("imgDlg");
}

/* ---------- latihan ujian: three sections, 10 questions each, one clock ---------- */
var E=null,EXAM_MIN=25,PASS={w:30,n:30,s:35};
var SECTIONS=[{k:"w",name:"Wawasan"},{k:"n",name:"Nalar"},{k:"s",name:"Sikap"}];
function secName(k){for(var i=0;i<SECTIONS.length;i++)if(SECTIONS[i].k===k)return SECTIONS[i].name;return "";}
function mm(sec){sec=Math.max(0,sec);return Math.floor(sec/60)+":"+String(sec%60).padStart(2,"0");}
function startExam(){
  var byT=function(a,b){return a.t-b.t;};
  var w=freshest(BANK.filter(function(q){return (q.c==="Kebangsaan"||q.c==="Kenegaraan")&&q.t>=2;}),10).sort(byT);
  var n=freshest(BANK.filter(function(q){return q.c==="Nalar"&&q.t>=2;}),10).sort(byT);
  var sm=store.get("seenSikap",{});
  var s=shuffle(SIKAP.map(function(x,i){return {x:x,i:i};})).sort(function(a,b){return (sm[a.i]||0)-(sm[b.i]||0);}).slice(0,10);
  var items=[];
  var mc=function(sec){return function(q){items.push({sec:sec,q:q,opts:shuffle(q.o.map(function(t,i){return {text:t,score:i===0?5:0,best:i===0};})),pick:-1});};};
  w.forEach(mc("w"));n.forEach(mc("n"));
  s.forEach(function(o){items.push({sec:"s",sk:o.i,q:{q:o.x.q,f:o.x.f,c:"Sikap",o:o.x.o},opts:shuffle(o.x.o.map(function(t,i){return {text:t,score:5-i,best:i===0};})),pick:-1});});
  E={items:items,i:0,deadline:Date.now()+EXAM_MIN*60000,paused:false,left:EXAM_MIN*60,timer:null,done:false,started:Date.now()};
  show("exam");renderExam(true);exDraw();E.timer=setInterval(exTick,250);SFX.go();
  announce("Latihan ujian dimulai. 30 soal, "+EXAM_MIN+" menit.");
}
function exTick(){
  if(!E||E.paused||E.done)return;
  var left=Math.ceil((E.deadline-Date.now())/1000);
  if(left!==E.left){E.left=left;exDraw();if(left===300)announce("Sisa lima menit.");if(left===60)announce("Sisa satu menit.");}
  if(left<=0){closeDlg("exListDlg");closeDlg("exSubmitDlg");submitExam(true);}
}
function exDraw(){$("exTime").textContent=mm(E.left);$("exTime").classList.toggle("low",E.left<=60);}
function exPause(){if(E&&!E.paused&&!E.done){E.paused=true;E.pausedLeft=E.deadline-Date.now();}}
function exResume(){if(E&&E.paused&&!E.done){E.paused=false;E.deadline=Date.now()+E.pausedLeft;}}
function renderExam(focus){
  var it=E.items[E.i],within=E.items.filter(function(x,j){return x.sec===it.sec&&j<=E.i;}).length;
  $("exSection").textContent="Bagian "+secName(it.sec)+", "+within+" dari 10";
  $("exCount").textContent="Soal "+(E.i+1)+" dari "+E.items.length;
  catChip($("exCat"),it.sec==="s"?"Sikap":it.q.c);qPhoto("ex",it.sec==="s"?null:it.q);
  $("exText").textContent=it.q.q;
  var box=$("exOpts");box.innerHTML="";
  it.opts.forEach(function(o,k){
    var b=document.createElement("button");b.type="button";b.className="ans"+(it.pick===k?" sel":"");b.setAttribute("role","radio");b.setAttribute("aria-checked",String(it.pick===k));
    b.innerHTML='<span class="key" aria-hidden="true">'+"ABCDE"[k]+'</span><span class="txt"></span>';b.querySelector(".txt").textContent=o.text;
    b.addEventListener("click",function(){exPick(k);});box.appendChild(b);
  });
  $("exPrev").disabled=E.i===0;
  $("exNext").textContent=E.i===E.items.length-1?"Kumpulkan":"Berikutnya";
  var bar="";E.items.forEach(function(x,j){bar+='<i class="'+(x.pick>=0?"on":"")+(j===E.i?" now":"")+(j===10||j===20?" gap":"")+'"></i>';});$("exBar").innerHTML=bar;
  if(focus){$("exText").focus({preventScroll:true});window.scrollTo(0,0);}
}
function exPick(k){if(E.done)return;var it=E.items[E.i];it.pick=k;SFX.select();renderExam(false);var b=$("exOpts").children[k];if(b)b.focus({preventScroll:true});}
function exGo(i){if(!E||E.done||i<0||i>=E.items.length)return;E.i=i;renderExam(true);}
function answeredN(){return E.items.filter(function(x){return x.pick>=0;}).length;}
function openExList(){
  exPause();
  var h="";
  SECTIONS.forEach(function(s){
    h+='<div class="exgroup"><b>'+s.name+'</b><div>';
    E.items.forEach(function(x,j){if(x.sec!==s.k)return;h+='<button type="button" class="exnum'+(x.pick>=0?" on":"")+(j===E.i?" now":"")+'" data-j="'+j+'" aria-label="Soal '+(j+1)+(x.pick>=0?", sudah dijawab":", belum dijawab")+'">'+(j+1)+'</button>';});
    h+='</div></div>';
  });
  $("exGrid").innerHTML=h;
  $("exListInfo").textContent="Sudah dijawab "+answeredN()+" dari "+E.items.length+". Sisa waktu "+mm(Math.ceil(E.pausedLeft/1000))+", jam berhenti selama daftar ini terbuka.";
  [].forEach.call($("exGrid").querySelectorAll(".exnum"),function(b){b.addEventListener("click",function(){closeDlg("exListDlg");exGo(+b.dataset.j);});});
  openDlg("exListDlg");
}
function openSubmit(){
  exPause();var empty=E.items.length-answeredN();
  $("exSubBody").textContent=empty?"Masih ada "+empty+" soal kosong. Soal kosong bernilai 0.":"Semua soal sudah dijawab. Jawaban tidak bisa diubah lagi setelah dikumpulkan.";
  openDlg("exSubmitDlg");
}
function submitExam(timeUp){
  if(!E||E.done)return;E.done=true;clearInterval(E.timer);E.timer=null;
  var X={w:0,n:0,s:0};
  var sm=store.get("seenSikap",{}),stamp=store.get("seenN",0)+1;
  E.items.forEach(function(x){
    if(x.pick>=0)X[x.sec]+=x.opts[x.pick].score;
    if(x.sec==="s")sm[x.sk]=stamp;else{markSeen(x.q);if(x.pick>=0){recordCat(x.q.c,x.opts[x.pick].best);noteWrong(x.q,x.opts[x.pick].best);}}
  });
  store.set("seenSikap",sm);
  X.total=X.w+X.n+X.s;X.pass=X.w>=PASS.w&&X.n>=PASS.n&&X.s>=PASS.s;E.score=X;
  var hist=store.get("exams",[]);hist.push({d:Date.now(),w:X.w,n:X.n,s:X.s,pass:X.pass});store.set("exams",hist.slice(-20));
  var failed=SECTIONS.filter(function(s){return X[s.k]<PASS[s.k];}).map(function(s){return s.name;});
  $("exEndTitle").textContent=(timeUp?"Waktu habis. ":"")+(X.pass?"Lulus di ketiga bagian.":"Belum lulus di bagian "+(failed.length>1?failed.slice(0,-1).join(", ")+" dan "+failed[failed.length-1]:failed[0])+".");
  stamp_(X.pass);
  var h="";
  SECTIONS.forEach(function(s){var v=X[s.k],ok=v>=PASS[s.k];h+=sbar(s.name,v*2,PASS[s.k]*2,'<b>'+v+'</b> dari 50 · batas '+PASS[s.k]+' · <em class="'+(ok?"t-ok":"t-weak")+'">'+(ok?"lulus":"belum lulus")+'</em>');});
  var used=Math.min(EXAM_MIN*60,Math.round((EXAM_MIN*60000-(E.deadline-Date.now()))/1000));
  h+='<p class="extotal">Total <b>'+X.total+'</b> dari 150 · dijawab '+answeredN()+' dari 30 · waktu '+mm(used)+'</p>';
  $("exScores").innerHTML='<div class="sbars">'+h+'</div>';
  var r='<h2>Pembahasan</h2>';
  E.items.forEach(function(x,j){
    var pick=x.pick>=0?x.opts[x.pick]:null,best=x.opts.filter(function(o){return o.best;})[0];
    var st=!pick?'<span class="r-bad">Kosong</span>':x.sec==="s"?'<span class="'+(pick.score>=4?"r-ok":"r-bad")+'">Nilai '+pick.score+' dari 5</span>':pick.best?'<span class="r-ok">Benar</span>':'<span class="r-bad">Salah</span>';
    r+='<div class="ritem"><div class="meta"><span>Soal '+(j+1)+'</span><span>'+secName(x.sec)+(x.sec==="s"?"":" · "+esc(x.q.c))+'</span>'+st+'</div><div><p class="q">'+esc(x.q.q)+'</p>'+(pick&&!pick.best?'<p>Jawabanmu: '+esc(pick.text)+'</p>':'')+'<p>'+(x.sec==="s"?"Jawaban terbaik":"Jawaban")+': <b>'+esc(best.text)+'</b></p><p class="f">'+esc(x.q.f)+'</p></div></div>';
  });
  $("exReview").innerHTML=r;reviewFilter($("exReview"));wrongButtons();
  prepareShare("exam");
  show("examEnd");$("exEndTitle").focus({preventScroll:true});
  if(X.pass)SFX.gong();else SFX.miss();
  announce($("exEndTitle").textContent+" Total "+X.total+" dari 150.");
}
function stamp_(pass){stamp($("exStamp"),pass?"Lulus":"Belum lulus",pass?"":"bad");}

/* ---------- installable app (only in the hosted build, which links a manifest) ---------- */
var installEvt=null;
function setupInstall(){
  var pwa=!!document.querySelector('link[rel="manifest"]');if(!pwa)return;
  if("serviceWorker" in navigator){window.addEventListener("load",function(){navigator.serviceWorker.register("sw.js").then(watchUpdate).catch(function(){});});}
  var standalone=(window.matchMedia&&matchMedia("(display-mode: standalone)").matches)||navigator.standalone;
  if(standalone)return;
  var ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
  if(ios){$("installCard").hidden=false;$("installText").textContent="Di Safari, ketuk tombol Bagikan, lalu pilih Tambahkan ke Layar Utama. Setelah itu game bisa dibuka tanpa sinyal.";}
  window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();installEvt=e;$("installCard").hidden=false;$("installBtn").hidden=false;});
  window.addEventListener("appinstalled",function(){$("installCard").hidden=true;});
}
