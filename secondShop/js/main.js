const rooms={
"2_00":{name:"入口",forward:"2_10",door:[50,55]},
"2_10":{name:"入口から最初の部屋",left:"2_11",forward:"2_20",back:"2_00",door:[40,44],shift:{forward:[0,2],left:[0,2]}},  // 奥へ・左へボタンを2個分下へ
"2_11":{name:"左隣の部屋",right:"2_10",shift:{right:[0,1.5]}},   // 右へボタンを1.5個分下へ
"2_20":{name:"奥の部屋",left:"2_21",right:"2_22",forward:"2_30",back:"2_10",door:[50,55]},
"2_21":{name:"左の部屋",right:"2_20",cave:true,shift:{cave:[1,0]}},      // 洞窟へボタンをボタン1個分右へ
"2_22":{name:"右の部屋",left:"2_20",shift:{left:[-1.8,3]}},              // 左ボタンを左へ1.8個分、下へ3個分
"2_30":{name:"奥の通路",forward:"2_40",back:"2_20",door:[50,60]},
"2_40":{name:"奥の部屋",back:"2_30"}
};
let cur="2_00";
const img=document.getElementById('img');
// 画像名ガイド(#label)と、音楽の選択/再生UI(#music)は使わないので取り除く
for(const id of["label","music"]){const e=document.getElementById(id);if(e)e.remove();}
// ボタンの基本位置(style.css の transform と同じ)。部屋ごとの shift([横,縦] ボタン何個分)を足して動かす
const BASE={forward:"translate(-50%,-50%)",left:"translateY(-50%)",right:"translateY(-50%)",back:"translateX(-50%)",cave:"translate(-50%,-50%)"};
// 画面に表示される写真の大きさに合わせた、ボタンの縮小率(PCは1、スマホは最小0.6)
const uiScale=()=>Math.max(.6,Math.min(1,Math.min(innerWidth,innerHeight*1.5)/1000));
function placeButtons(){
 const r=rooms[cur],k=uiScale();
 const view=document.getElementById("view")||document.documentElement;
 const ratio=Math.min(1,view.clientWidth/1000);   // ずらす幅は写真の大きさに比例させる
 document.documentElement.style.setProperty("--ui",k);
 for(const id in BASE){
  const el=document.getElementById(id),s=(r.shift&&r.shift[id])||[0,0];
  let x=s[0]*el.offsetWidth*ratio,y=s[1]*el.offsetHeight*ratio;
  // 端から固定pxで置いているボタン(左右・戻る)は、端との距離も写真に合わせて縮める
  const inset=(edge,size)=>(edge+size/2)*(1-ratio);
  if(id==="left")x-=inset(20,el.offsetWidth);
  if(id==="right")x+=inset(20,el.offsetWidth);
  if(id==="back")y+=inset(24,el.offsetHeight);
  const apply=()=>{el.style.transform=BASE[id]+" translate("+x+"px,"+y+"px) scale("+k+")";};
  apply();
  if(el.style.display==="none"||!view.contains(el))continue;
  // 写真の外にはみ出すボタンは、内側に戻す
  const v=view.getBoundingClientRect(),b=el.getBoundingClientRect(),m=4;
  const dx=Math.max(0,v.left+m-b.left)-Math.max(0,b.right-v.right+m);
  const dy=Math.max(0,v.top+m-b.top)-Math.max(0,b.bottom-v.bottom+m);
  if(dx||dy){x+=dx;y+=dy;apply();}
 }
}
addEventListener("resize",placeButtons);
function render(){
 const r=rooms[cur];
 for(const d of["forward","left","right","back"]){
  document.getElementById(d).style.display=r[d]?"block":"none";
 }
 document.getElementById("cave").style.display=r.cave?"block":"none";
 if(r.door){const f=document.getElementById("forward");f.style.left=r.door[0]+"%";f.style.top=r.door[1]+"%";}
 placeButtons();
 shelf.refresh();
 try{history.replaceState(null,"",location.pathname+"?room="+cur);}catch(e){}
}
function go(d){const n=rooms[cur][d];if(!n)return;img.classList.add('fade');
 setTimeout(()=>{cur=n;img.src="img/"+cur+".jpg";img.onload=()=>img.classList.remove('fade');for(const k in rooms){const i=new Image();i.src="img/"+k+".jpg";}
render();},350);}
for(const d of["forward","left","right","back"])document.getElementById(d).onclick=()=>go(d);
addEventListener('keydown',e=>{
 if(e.key==="ArrowUp")go("forward");
 if(e.key==="ArrowDown")go("back");
 if(e.key==="ArrowLeft")go("left");
 if(e.key==="ArrowRight")go("right");
});
// (画像をクリックして移動する機能は、誤クリックで部屋が動くので廃止。移動はボタンと矢印キーだけ)

// ===== 音楽: 自動再生 + ON/OFF ボタンだけ =====
// music/music.mp4 を自動再生します。ブラウザの仕様で、操作なしの音あり自動再生はブロックされるため、
// ブロックされた場合は、最初のクリック/キー/タッチで再生が始まります。
//const audio=new Audio("music/music.mp4");
const tracks=["music/music1.mp3","music/music2.mp3","music/music3.mp3","music/music4.mp3"];
let lastTrack=-1;
function pickTrack(){
 let i;
 do{i=Math.floor(Math.random()*tracks.length);}while(tracks.length>1&&i===lastTrack);
 lastTrack=i;
 return tracks[i];
}
const audio=new Audio(pickTrack());
audio.addEventListener("ended",()=>{
 audio.src=pickTrack();
 if(musicOn)audio.play().catch(()=>{});
});
audio.loop=true;
let musicOn=true;
function tryPlay(){if(musicOn&&audio.paused&&!audio.error)audio.play().catch(()=>{});}
tryPlay();
["pointerdown","keydown","touchstart"].forEach(t=>addEventListener(t,tryPlay,true));
{
 const st=document.createElement("style");
 st.textContent="#musicBtn{position:fixed;right:16px;bottom:16px;left:auto;top:auto;z-index:6;padding:10px 16px;font-size:16px;transform:scale(var(--ui,1));transform-origin:right bottom}";
 document.head.appendChild(st);
 const b=document.createElement("button");b.id="musicBtn";b.className="btn";b.type="button";
 const upd=()=>{b.textContent=musicOn?"♪ 音楽 ON":"♪ 音楽 OFF";};
 b.onclick=()=>{
  musicOn=!musicOn;
  if(musicOn)audio.play().catch(()=>{});else audio.pause();
  upd();b.blur();   // フォーカスを外して、矢印キーの移動に影響しないようにする
 };
 upd();document.body.appendChild(b);
}
// 移動時に待たないよう、全室の画像を先読みしておく
for(const id of Object.keys(rooms)){const p=new Image();p.src="img/"+id+".jpg";}
// ===== 2_10 の本棚: 背表紙ごとのリンク =====
// 左: after 100 years(0〜25巻)  背表紙をクリックすると、episode と あらすじ のメニューが開きます。0巻は 世界観/キャラ紹介(画像を表示)。
// 右: 新章パレットバトラーズ(0〜29巻)  0〜6巻は各話へ、7巻以降は作品トップへ直接移動します。
// 位置合わせ: ?room=2_10&debug=1 で開くと、赤枠とマウス座標(画像上のピクセル)が表示されます。
const RETORO_IMG="../img/retoro/";   // 世界観・キャラ紹介の画像(ep0_01.png など)があるフォルダ。場所が違う場合はここを直す
const shelf=(()=>{
  const DEBUG=new URLSearchParams(location.search).get("debug")==="1";
  const NOVEL="https://ncode.syosetu.com/n3196lt/";
  const NOTE="https://note.com/real_carp3092/n/";
  const NOTE_KEY="?magazine_key=mdfb952472f02";
  const NOTE_IDS=["na82b3b6853ef", "n06c74f1fa011", "n8e2a78b65eeb", "n7778f776d45e", "n39f18352a31b", "n8e3c530d2138", "n5d33f9e5f2e6", "nf67a219204d5", "nfec290ede851", "n749ddebb4549", "n707941ca9d7f", "nb586e7a0fef2", "na6e38982fd38", "na06389244102", "n53eab89c9c28", "n7a0481a88393", "n2b4987415bfd", "n1f2dbd6516b0", "nf203cb6435b1", "n72836bef14cb", "na1d0d3918a28", "ne09f40d73806", "na5398b4b6bda", "n98d72895c736", "n74f6f73c5dd6"];   // 1〜25話のあらすじ
  const pages=(p,n)=>Array.from({length:n},(_,i)=>RETORO_IMG+p+"_"+String(i+1).padStart(2,"0")+".png");
  const DETAIL={paletteWorld:pages("ep0",8),paletteChars:pages("ep1",8)};

  // 背表紙の位置: 2_10.jpg 上のピクセル座標（画像は 1920×1280）
  // 部屋ごとの画像サイズ(座標を測った画像のピクセル数)
  const SHOP_ROOM="2_40";   // グッズ店(黒い大理石の部屋)の部屋番号
  const DIM={"2_00":[1200,787],"2_10":[1920,1280],"2_11":[1024,683],"2_22":[1297,768],[SHOP_ROOM]:[1920,1280]};
  const NEW_URL="https://ncode.syosetu.com/n2663mz/";
  const STEP=(a,s,n)=>Array.from({length:n+1},(_,i)=>+(a+s*i).toFixed(1));
  // xs=背表紙の境目x / t=[左端の上辺y, 右端の上辺y] / b=[左端の下辺y, 右端の下辺y]
  const ROWS=[
    {first:0, xs:STEP(46,30.9,15), t:[272,272], b:[420,420]},   // 左 上の段 0〜14巻
    {first:15,xs:STEP(45,31.3,11), t:[460,460], b:[598,598]}    // 左 下の段 15〜25巻
  ];
  const NEW_XS=[1345,1372,1398,1425,1453,1482,1512,1543,1574,1606,1638,1673,1707,1742,1778,1815];
  const NEW_ROWS=[
    {first:0, xs:NEW_XS, t:[290,232], b:[426,402]},             // 右 上の段 0〜14巻
    {first:15,xs:NEW_XS, t:[462,450], b:[592,612]}              // 右 下の段 15〜29巻
  ];
  const SPOTS={"2_00":[],"2_10":[],"2_11":[],"2_22":[],[SHOP_ROOM]:[]};
  const lerp=(a,b,k)=>a+(b-a)*k;
  function rowSpots(r,make){
    const x0=r.xs[0],x1=r.xs[r.xs.length-1],cnt=r.xs.length-1;
    for(let i=0;i<cnt;i++){
      const xa=r.xs[i],xb=r.xs[i+1],k=((xa+xb)/2-x0)/(x1-x0);
      const y=lerp(r.t[0],r.t[1],k),y2=lerp(r.b[0],r.b[1],k);
      SPOTS["2_10"].push(Object.assign({x:xa,y:y,w:xb-xa,h:y2-y},make(r.first+i,i,cnt)));
    }
  }
  // 左: after 100 years
  ROWS.forEach(r=>rowSpots(r,(n,i)=>({
    left:i<5,
    label:n===0?"after 100 years":"after 100 years("+n+")",
    menu:n===0?[{t:"世界観",detail:"paletteWorld"},{t:"キャラ紹介",detail:"paletteChars"}]
             :[{t:"episode "+n,href:NOVEL+n+"/"},{t:"あらすじ",href:NOTE+NOTE_IDS[n-1]+NOTE_KEY}]
  })));
  // 右: 新章パレットバトラーズ（0〜6巻は /1/〜/7/、7巻以降は作品トップ）
  NEW_ROWS.forEach(r=>rowSpots(r,(n,i,cnt)=>({
    right:i>=cnt-4,
    label:"新章 パレットバトラーズ("+n+"巻)",
    href:n<=6?NEW_URL+(n+1)+"/":NEW_URL
  })));

  // ===== 2_11 ゲームコーナー(画像 1024×683 上のピクセル座標) =====
  const GAME="https://studioysn-web.github.io/zero/game/";
  const RANKING_URL="../../zero/gameRanking.html";   // 奥の大モニター。リンク先が違う場合はここだけ直す
  const spot=(x1,y1,x2,y2,label,href)=>({x:x1,y:y1,w:x2-x1,h:y2-y1,label:label,href:href});
  SPOTS["2_11"].push(
    spot(537,87,807,265,"ゲームランキング",RANKING_URL),                                   // 大モニター
    // 上段(奥) 左から
    spot(323,288,411,342,"ノヴァギャラクシィ",GAME+"galaxy/galaxyNova.html"),
    spot(462,288,552,340,"襲撃のグラットン",GAME+"destroying/powerGrutton.html"),
    spot(603,288,690,340,"バトラーズ将棋",GAME+"shogi/shogi.html"),
    Object.assign(spot(743,287,833,341,"Coming Soon"),{soon:true}),                       // まだゲームなし
    // 下段(手前) 左から
    spot(108,366,246,447,"バトラーズショット",GAME+"shooting/battleShoot.html"),
    spot(331,368,464,446,"怪盗スプロット",GAME+"theGetSplot/getTheSplot.html"),
    spot(543,368,677,443,"レオンアドベンチャー",GAME+"leonrpg/index.html")
  );

  // ===== グッズ店(画像 1920×1280 上のピクセル座標): パーカーとトートバッグ → minne =====
  const MINNE="https://minne.com/@studioysn/series/167711";
  SPOTS[SHOP_ROOM].push(
    spot(125,485,400,905,"studio Y.S.N パーカー(黒)",MINNE),
    spot(400,495,645,860,"studio Y.S.N パーカー(白)",MINNE),
    spot(745,535,1240,910,"studio Y.S.N トートバッグ",MINNE)
  );

  // ===== 2_22 ミニプラ専用ショップ(画像 1297×768 上のピクセル座標) =====
  const MS="https://minne.com/@studioysn/series/";
  const L=o=>Object.assign(o,{left:true});   // 左端に近い枠は、ラベルが画面外に出ないよう左寄せ
  SPOTS["2_22"].push(
    spot(600,38,940,400,"レオンアドベンチャー公開記念シリーズ",MS+"170972"),     // 紫: 地図
    spot(592,468,748,667,"詰みプラシリーズ",MS+"168835"),                       // 黒: 積まれた箱
    spot(195,48,565,195,"1.5周年記念シリーズ",MS+"167714"),                     // 青: 上段の箱
    spot(22,285,322,392,"2周年記念シリーズ",MS+"167713"),                       // 黄: 白い箱2つ
    L(spot(25,428,165,535,"100円プラモシリーズ",MS+"169002")),                  // 緑: 小さなロボ
    L(spot(12,18,185,172,"てらしちずんずシリーズ",MS+"150695")),                // 赤: キーホルダー
    L(spot(168,413,395,507,"1周年記念シリーズ",MS+"167715")),                  // ピンク: ロボと刀
    // 茶: 組立プラモ全般(3か所とも同じリンク)
    spot(330,295,540,380,"組立プラモ",MS+"178512"),
    spot(229,603,525,742,"組立プラモ",MS+"178512"),
    spot(786,494,1014,650,"組立プラモ",MS+"178512")
  );

  // ===== 2_00 入口の立て看板(画像 1200×787 上のピクセル座標): お知らせの小窓を開く =====
  SPOTS["2_00"].push(
    Object.assign(spot(303,603,415,765,"お知らせ看板"),{action:()=>openBoard()})
  );
  const GREETING_URL="img/greeting.png";   // ご挨拶
  const UPDATE_URL="update.html";          // 活動状況

  const css=document.createElement("style");
  css.textContent=`
#hsLayer{position:fixed;left:0;top:0;width:0;height:0;z-index:5;pointer-events:none;display:none}
.hs{position:absolute;pointer-events:auto;cursor:pointer;border-radius:3px;animation:hsPulse 2.4s infinite ease-in-out;transition:box-shadow .3s,background-color .3s}
@keyframes hsPulse{0%,40%{box-shadow:0 0 0 0 rgba(255,255,255,0);background-color:rgba(255,255,255,0)}60%{box-shadow:0 0 10px 3px rgba(255,255,255,.5);background-color:rgba(255,255,255,.15)}80%,100%{box-shadow:0 0 0 0 rgba(255,255,255,0);background-color:rgba(255,255,255,0)}}
.hs:hover,.hs.on{animation:none;box-shadow:0 0 16px 6px rgba(255,255,255,.8);background-color:rgba(255,255,255,.2)}
.hs::after{content:attr(data-label);position:absolute;bottom:110%;left:50%;transform:translateX(-50%);background:rgba(0,0,0,.85);color:#fff;padding:6px 10px;border-radius:6px;font-size:14px;opacity:0;pointer-events:none;transition:opacity .3s;white-space:nowrap;z-index:10}
.hs.l::after{left:0;transform:none}
.hs.r::after{left:auto;right:0;transform:none}
.hs:hover::after{opacity:1}
#hsMenu{position:fixed;z-index:30;display:none;background:rgba(0,0,0,.9);border:2px solid #ff7eb9;border-radius:8px;width:170px;padding:1px 0}
#hsMenu a{display:block;margin:6px 0;padding:6px 8px;border-radius:4px;color:#fff;text-decoration:none;font-size:13px;cursor:pointer;transition:background .2s}
#hsMenu a:hover{background:#ff7eb9;color:#111}
#hsOverlay{display:none;position:fixed;inset:0;background:rgba(0,0,0,.8);justify-content:center;align-items:center;z-index:9999}
#hsOverlay img{max-width:65%;max-height:92vh;height:auto;display:block;cursor:pointer;user-select:none;-webkit-user-select:none}
#bdBack{display:none;position:fixed;inset:0;z-index:40;background:rgba(2,6,16,.7);justify-content:center;align-items:center}
#bdBox{position:relative;width:calc(320px * max(.7,var(--ui,1)));font-size:calc(16px * max(.7,var(--ui,1)));box-sizing:border-box;padding:1.8em 1.5em 1.5em;color:#eaf6ff;background:linear-gradient(rgba(4,12,30,.55),rgba(4,12,30,.8)),url("img/phantomblue.png") center/cover #07142e;border:1px solid rgba(120,200,255,.6);border-top:3px solid #4fc3ff;box-shadow:0 0 30px rgba(40,140,255,.35),0 16px 40px rgba(0,0,0,.6);font-family:"Helvetica Neue",Arial,"Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif;animation:bdIn .25s ease-out}
@keyframes bdIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
#bdBox h2{margin:0;font-size:1.15em;font-weight:600;letter-spacing:.28em}
#bdBox p{margin:.2em 0 1.2em;font-size:.7em;letter-spacing:.2em;color:#8fd3ff}
#bdBox a{display:flex;justify-content:space-between;margin-top:.8em;padding:.8em 1em;font-size:.95em;letter-spacing:.12em;text-decoration:none;color:#eaf6ff;background:rgba(6,20,45,.65);border:1px solid rgba(143,211,255,.45);transition:background .2s,border-color .2s}
#bdBox a::after{content:"›";color:#4fc3ff}
#bdBox a:hover,#bdBox a:focus-visible{background:rgba(40,130,220,.45);border-color:#8fd3ff}
#bdClose{position:absolute;right:.4em;top:.4em;width:2em;height:2em;padding:0;border:0;background:none;color:#8fd3ff;font-size:1.1em;cursor:pointer}
@media(prefers-reduced-motion:reduce){#bdBox{animation:none}}
@media(max-width:768px){#hsMenu{width:110px}#hsMenu a{font-size:10px;padding:3px 5px}.hs::after{font-size:11px;padding:4px 8px}#hsOverlay img{max-width:92%}}`;
  document.head.appendChild(css);
  const layer=document.createElement("div");layer.id="hsLayer";document.body.appendChild(layer);
  const menu=document.createElement("div");menu.id="hsMenu";document.body.appendChild(menu);
  const ov=document.createElement("div");ov.id="hsOverlay";ov.innerHTML='<img alt="詳細">';document.body.appendChild(ov);
  const ovImg=ov.firstChild;

  // --- 立て看板の小窓 ---
  const board=document.createElement("div");board.id="bdBack";
  board.innerHTML='<div id="bdBox" role="dialog" aria-modal="true" aria-labelledby="bdTitle"><button type="button" id="bdClose" aria-label="閉じる">×</button><h2 id="bdTitle">INFORMATION</h2><p>studio Y.S.N いぐ商店 2号</p><a href="'+GREETING_URL+'">ご挨拶</a><a href="'+UPDATE_URL+'">活動状況</a></div>';
  document.body.appendChild(board);
  const boardOpen=()=>board.style.display==="flex";
  function openBoard(){board.style.display="flex";}
  function closeBoard(){board.style.display="none";}
  board.addEventListener("click",e=>{if(e.target===board||e.target.id==="bdClose")closeBoard();});
  // 小窓を開いている間は矢印キーで部屋が動かないようにする。Esc で閉じる
  addEventListener("keydown",e=>{
    if(!boardOpen())return;
    if(e.key==="Escape")closeBoard();
    else if(!e.key.startsWith("Arrow"))return;
    e.stopPropagation();e.preventDefault();
  },true);

  // 画像が画面のどこに表示されているか(object-fit: cover/contain でも合うように計算する)
  const frac=(v,free)=>{
    if(!v||v==="center")return .5;
    if(v==="left"||v==="top")return 0;
    if(v==="right"||v==="bottom")return 1;
    if(v.endsWith("%"))return parseFloat(v)/100;
    if(v.endsWith("px"))return free?parseFloat(v)/free:0;
    return .5;
  };
  function imageBox(){
    const b=img.getBoundingClientRect(),cs=getComputedStyle(img),nw=img.naturalWidth,nh=img.naturalHeight;
    let l=b.left,t=b.top,w=b.width,h=b.height;
    const fit=cs.objectFit;
    if(nw&&nh&&(fit==="cover"||fit==="contain"||fit==="scale-down")){
      let s=fit==="cover"?Math.max(b.width/nw,b.height/nh):Math.min(b.width/nw,b.height/nh);
      if(fit==="scale-down")s=Math.min(1,s);
      w=nw*s;h=nh*s;
      const p=(cs.objectPosition||"50% 50%").split(" ");
      l=b.left+(b.width-w)*frac(p[0],b.width-w);
      t=b.top+(b.height-h)*frac(p[1],b.height-h);
    }
    return {l,t,w,h};
  }
  let list=[];
  function layout(){
    const ok=list.length&&(img.getAttribute("src")||"").endsWith(cur+".jpg")&&img.naturalWidth>0;
    if(!ok){layer.style.display="none";return;}
    const b=imageBox();
    layer.style.display="block";
    layer.style.left=b.l+"px";layer.style.top=b.t+"px";layer.style.width=b.w+"px";layer.style.height=b.h+"px";
  }

  // --- メニュー ---
  let openEl=null;
  const menuOpen=()=>menu.style.display==="block";
  function closeMenu(){menu.style.display="none";if(openEl)openEl.classList.remove("on");openEl=null;}
  function openMenu(el,s){
    closeMenu();menu.innerHTML="";
    s.menu.forEach(m=>{
      const a=document.createElement("a");a.textContent=m.t;
      if(m.href)a.href=m.href;
      else{a.href="#";a.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();closeMenu();openDetail(m.detail);});}
      menu.appendChild(a);
    });
    menu.style.display="block";
    const r=el.getBoundingClientRect(),mw=menu.offsetWidth,mh=menu.offsetHeight;
    menu.style.left=Math.max(8,Math.min(innerWidth-mw-8,r.left+r.width/2-mw/2))+"px";
    let top=r.bottom+6;if(top+mh>innerHeight-8)top=Math.max(8,r.top-mh-6);
    menu.style.top=top+"px";
    el.classList.add("on");openEl=el;
  }
  // メニューが開いている間の外側クリックは「閉じるだけ」にする(部屋が動かないように)
  document.addEventListener("click",e=>{
    if(menuOpen()&&!menu.contains(e.target)&&!(e.target.closest&&e.target.closest(".hs"))){closeMenu();e.stopPropagation();e.preventDefault();}
  },true);

  // --- 世界観・キャラ紹介(画像を重ねて表示。左右でめくる) ---
  let pg=[],pi=0;
  const ovOpen=()=>ov.style.display==="flex";
  function openDetail(key){const p=DETAIL[key];if(!p)return;pg=p;pi=0;ovImg.src=pg[0];ov.style.display="flex";}
  function closeDetail(){ov.style.display="none";ovImg.removeAttribute("src");}
  function flip(d){const n=pi+d;if(n<0||n>=pg.length)return;pi=n;ovImg.src=pg[pi];}
  ov.addEventListener("click",e=>{if(e.target===ov)closeDetail();});
  ovImg.addEventListener("click",e=>{const r=ovImg.getBoundingClientRect();flip(e.clientX-r.left<r.width/2?-1:1);});
  ovImg.addEventListener("error",()=>{if(window.console)console.warn("[shelf] 画像を読み込めません: "+ovImg.getAttribute("src")+"  (RETORO_IMG の場所を確認してください)");});
  let sx=0;
  ovImg.addEventListener("touchstart",e=>{sx=e.touches[0].clientX;},{passive:true});
  ovImg.addEventListener("touchend",e=>{const d=e.changedTouches[0].clientX-sx;if(d>50)flip(-1);if(d<-50)flip(1);});
  // キー操作: 画像表示中は矢印で めくる/Escで閉じる(部屋の移動は止める)。メニュー中は Esc で閉じる
  addEventListener("keydown",e=>{
    if(ovOpen()){
      if(e.key==="Escape")closeDetail();
      else if(e.key==="ArrowLeft")flip(-1);
      else if(e.key==="ArrowRight")flip(1);
      e.stopPropagation();e.preventDefault();return;
    }
    if(menuOpen()&&(e.key==="Escape"||e.key.startsWith("Arrow"))){closeMenu();e.stopPropagation();e.preventDefault();}
  },true);

  // --- 部屋が変わるたびに作り直す(render() から呼ぶ) ---
  function refresh(){
    closeMenu();closeBoard();layer.innerHTML="";
    list=SPOTS[cur]||[];
    list.forEach(s=>{
      const d=document.createElement("div");
      d.className="hs"+(s.left?" l":"")+(s.right?" r":"");d.dataset.label=s.label;
      const W=(DIM[cur]||DIM["2_10"])[0],H=(DIM[cur]||DIM["2_10"])[1];
      d.style.left=(s.x/W*100)+"%";d.style.top=(s.y/H*100)+"%";
      d.style.width=(s.w/W*100)+"%";d.style.height=(s.h/H*100)+"%";
      if(s.soon)d.style.cursor="default";
      d.addEventListener("click",e=>{
        e.stopPropagation();
        if(s.href){location.href=s.href;return;}
        if(s.action){s.action();return;}
        if(!s.menu)return;
        if(openEl===d)closeMenu();else openMenu(d,s);
      });
      layer.appendChild(d);
    });
    layout();
  }
  img.addEventListener("load",layout);
  // X などのアプリ内ブラウザは、ヘッダの出し入れで resize なしに写真が動くことがあるので、毎フレーム位置を確認して追いかける
  let lastBox="";
  (function follow(){
    const b=img.getBoundingClientRect(),key=[b.left,b.top,b.width,b.height].map(Math.round).join(",");
    if(key!==lastBox){lastBox=key;closeMenu();layout();placeButtons();}
    requestAnimationFrame(follow);
  })();
  addEventListener("resize",()=>{closeMenu();layout();});

  // --- 位置合わせ用(?room=2_10&debug=1 のときだけ有効) ---
  if(DEBUG){
    const st=document.createElement("style");
    st.textContent=".hs{outline:1px solid rgba(255,0,0,.8);animation:none!important}";
    document.head.appendChild(st);
    const hud=document.createElement("div");
    hud.style.cssText="position:fixed;right:8px;top:8px;z-index:99999;background:#000c;color:#0f0;padding:6px 10px;font:14px monospace";
    document.body.appendChild(hud);
    addEventListener("mousemove",e=>{
      const b=imageBox();
      const d=DIM[cur]||DIM["2_10"];
      hud.textContent="x="+Math.round((e.clientX-b.l)/b.w*d[0])+"  y="+Math.round((e.clientY-b.t)/b.h*d[1]);
    });
  }
  return {refresh,layout};
})();

// ?room=2_21 や #2_21 で、その部屋から始める(ダンジョンから戻るときなど)
{const q=new URLSearchParams(location.search).get('room')||decodeURIComponent(location.hash.slice(1));
 if(q&&Object.prototype.hasOwnProperty.call(rooms,q)){cur=q;img.src="img/"+cur+".jpg";}}
render();

document.getElementById("cave").onclick=()=>{
 if(confirm("この先はパレットバトラーズ 邪悪な迷宮 への入り口となっています。心の準備が出来ている方は 入室してください。")){
  location.href="../game/dungeons/dungeons.html";
 }
};
