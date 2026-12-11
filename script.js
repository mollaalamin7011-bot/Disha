const $=s=>document.querySelector(s), C=CONFIG;
const bday=$('#bdaySong'), special=$('#specialSong');
let cur=1;
function go(n){document.querySelector('.screen.active').classList.remove('active');$('#s'+n).classList.add('active');cur=n;
  if(n==2) setTimeout(()=>$('.stage').classList.add('show'),300);
  if(n==3) startBday();
  if(n==4) stopBday();
  if(n==5){special.play().catch(()=>{});$('#pp').classList.remove('paused')}}
document.querySelectorAll('[data-next]').forEach(b=>b.onclick=()=>go(cur+1));
// fill text
const t=C.ticket;
$('#tInvite').textContent=t.invite;$('#tName').textContent=C.herName;$('#tRole').textContent=t.role;
$('#tDate').textContent=C.date;$('#tPlace').textContent=t.place;$('#tDress').textContent=t.dress;
$('#tTime1').textContent=t.time1.join(': ');$('#tTime2').textContent=t.time2.join(': ');$('#tFoot').textContent=t.footer;
$('#sNames').innerHTML=C.yourName+'<br>&amp;<br>'+C.herName;
$('#dear').textContent=C.dear;
$('#letterBody').innerHTML=C.letter.map((p,i)=>`<p style="animation-delay:${i*0.9+0.5}s">${p}</p>`).join('')+`<p class="sign" style="animation-delay:${C.letter.length*0.9+0.5}s">${C.signoff}</p>`;
// 1 envelope
function openEnv(){$('#env').classList.add('open');bday.load();setTimeout(()=>go(2),2200)}
$('#env').onclick=$('#openBtn').onclick=openEnv;
// 3 cake
const cw=$('#candles');let lit=0;
for(let i=0;i<C.candles;i++){const c=document.createElement('div');c.className='candle';c.innerHTML='<div class="flame"></div>';
  c.onclick=()=>{if(c.classList.contains('lit'))return;c.classList.add('lit');
    if(++lit==C.candles){$('#cakeHint').textContent='Make a wish, then blow into your phone (or tap the button)';$('#blowBtn').classList.remove('hide');listenBlow()}};
  cw.appendChild(c)}
let done=false;
function blown(){if(done)return;done=true;document.querySelectorAll('.candle').forEach(c=>c.classList.add('out'));
  $('#cakeTitle').textContent='Happy Birthday, '+C.herName+'!';$('#cakeHint').textContent='May every wish come true';
  $('#blowBtn').classList.add('hide');document.querySelector('#s3 .tri').classList.remove('hide');boom();}
$('#blowBtn').onclick=blown;
async function listenBlow(){try{const st=await navigator.mediaDevices.getUserMedia({audio:true});
  const ac=new (window.AudioContext||window.webkitAudioContext)(),an=ac.createAnalyser();an.fftSize=512;
  ac.createMediaStreamSource(st).connect(an);const d=new Uint8Array(an.frequencyBinCount);let hits=0;
  (function loop(){if(done){st.getTracks().forEach(x=>x.stop());return}
    an.getByteFrequencyData(d);let low=0;for(let i=0;i<20;i++)low+=d[i];low/=20;
    hits=low>150?hits+1:0;if(hits>12)return blown();requestAnimationFrame(loop)})()}catch(e){}}
// confetti
const cv=$('#confetti'),cx=cv.getContext('2d');let ps=[];
function size(){cv.width=innerWidth;cv.height=innerHeight}size();addEventListener('resize',size);
function boom(){const col=['#d9b77e','#f6efe4','#b02343','#e8a0b0','#fff'];
  for(let i=0;i<160;i++)ps.push({x:innerWidth/2,y:innerHeight/2,vx:(Math.random()-.5)*14,vy:Math.random()*-14-2,s:Math.random()*7+3,c:col[i%5],r:Math.random()*6});
  (function f(){cx.clearRect(0,0,cv.width,cv.height);ps.forEach(p=>{p.vy+=.25;p.x+=p.vx;p.y+=p.vy;p.r+=.2;cx.fillStyle=p.c;cx.save();cx.translate(p.x,p.y);cx.rotate(p.r);cx.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);cx.restore()});
    ps=ps.filter(p=>p.y<innerHeight+20);if(ps.length)requestAnimationFrame(f)})()}
// birthday song: uses assets/birthday-song.mp3 if present, otherwise a built-in music-box melody with lyrics
let sc=null,synthOn=false,timers=[];
function startBday(){bday.play().catch(playSynth)}
function stopBday(){bday.pause();synthOn=false;timers.forEach(clearTimeout);timers=[];if(sc){sc.close();sc=null}$('#lyric').textContent=''}
function playSynth(){if(synthOn)return;synthOn=true;sc=new (window.AudioContext||window.webkitAudioContext)();
  const G=392,A=440,B=493.88,Cn=523.25,D=587.33,E=659.25,F=698.46,G2=783.99,b=.55;
  const name=C.herName;
  const lines=[["Happy birthday to you",[[G,.75],[G,.25],[A,1],[G,1],[Cn,1],[B,2]]],
   ["Happy birthday to you",[[G,.75],[G,.25],[A,1],[G,1],[D,1],[Cn,2]]],
   ["Happy birthday dear "+name,[[G,.75],[G,.25],[G2,1],[E,1],[Cn,1],[B,1],[A,2]]],
   ["Happy birthday to you",[[F,.75],[F,.25],[E,1],[Cn,1],[D,1],[Cn,2.5]]]];
  function round(){let t=sc.currentTime+.3,ms=300;
    lines.forEach(([txt,notes])=>{timers.push(setTimeout(()=>{$('#lyric').textContent=txt},ms));
      notes.forEach(([f,d])=>{tone(f,t,d*b);t+=d*b;ms+=d*b*1000})});
    timers.push(setTimeout(()=>{if(synthOn)round()},ms+1500))}
  function tone(f,t,d){[[f,'triangle',.25],[f*2,'sine',.08]].forEach(([fr,ty,g])=>{const o=sc.createOscillator(),v=sc.createGain();
    o.type=ty;o.frequency.value=fr;v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.001,t+Math.max(d,.5));
    o.connect(v).connect(sc.destination);o.start(t);o.stop(t+Math.max(d,.5)+.05)})}
  round()}
// 5 player
const fm=s=>isFinite(s)?Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'):'0:00';
special.ontimeupdate=()=>{$('#fill').style.width=special.currentTime/special.duration*100+'%';$('#tc').textContent=fm(special.currentTime);$('#tr').textContent='-'+fm(special.duration-special.currentTime)};
$('#pp').onclick=()=>{if(special.paused){special.play();$('#pp').classList.remove('paused')}else{special.pause();$('#pp').classList.add('paused')}};
$('#bar').onclick=e=>{const r=e.currentTarget.getBoundingClientRect();special.currentTime=(e.clientX-r.left)/r.width*special.duration};
$('#prev').onclick=()=>special.currentTime=0;$('#next').onclick=()=>special.currentTime+=15;
