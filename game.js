(()=>{
const $=s=>document.querySelector(s),cv=$('#c'),g=cv.getContext('2d'),W=480,H=270;
const rc=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x|0,y|0,w|0,h|0)},clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/* ===== HACKATHON MECHANIC INTEGRATION POINT =====
   Fill these hooks (or assign window.ECHO_HOOKS = {...} before the game starts) to add the 3 PM surprise.
   onLevelStart(lv,S) · onUpdate(dt,S) · onInteract(obj,S) -> return true to swallow the interaction · onSolve(lv,S)
   window.Game exposes: S (state), say(lines,cb), clue(id), modal(html,init), closeM(), fadeTo(fn), win(lv), penalty(n), sfx, L (levels) */
const HK=window.ECHO_HOOKS={onLevelStart(){},onUpdate(){},onInteract(){return false},onSolve(){}};
const S={},keys={};
function reset(){Object.assign(S,{mode:'title',lv:0,x:60,y:205,dir:1,t:0,time:0,hints:0,wrong:0,pen:0,clues:[],solved:[0,0,0],f:{},tier:[0,0,0],near:null,timing:false,walk:0,mv:0,glitch:0,esc:0})}
reset();
/* ---------- audio ---------- */
let AC,mst,mus,musicOn=true;
function tone(f,d,ty='square',v=.08,out){if(!AC)return;const o=AC.createOscillator(),n=AC.createGain();o.type=ty;o.frequency.value=f;n.gain.setValueAtTime(v,AC.currentTime);n.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+d);o.connect(n);n.connect(out||mst);o.start();o.stop(AC.currentTime+d)}
function audio(){if(AC){AC.resume();return}AC=new(window.AudioContext||window.webkitAudioContext)();mst=AC.createGain();mst.gain.value=+$('#vol').value;mst.connect(AC.destination);mus=AC.createGain();mus.gain.value=musicOn?1:0;mus.connect(mst);
[[55,'sawtooth',.02],[82.4,'sine',.05],[110,'triangle',.03]].forEach(([f,ty,v],i)=>{const o=AC.createOscillator(),n=AC.createGain(),l=AC.createOscillator(),lg=AC.createGain();o.type=ty;o.frequency.value=f;n.gain.value=v;l.frequency.value=.08+i*.05;lg.gain.value=v*.6;l.connect(lg);lg.connect(n.gain);o.connect(n);n.connect(mus);o.start();l.start()});
const sc=[220,262,330,392,440,523];setInterval(()=>{if(musicOn)tone(sc[Math.random()*6|0]*(Math.random()<.3?.5:1),1,'sine',.03,mus)},900)}
const sfx={click:()=>tone(900,.05),blip:()=>tone(1300+Math.random()*300,.03,'square',.025),bad:()=>{tone(120,.3,'sawtooth',.12);tone(90,.35,'square',.08)},ok:()=>[523,659,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,.18,'triangle',.1),i*90)),door:()=>{tone(70,.8,'sawtooth',.12);setTimeout(()=>tone(140,.5,'triangle',.1),200)},alarm:()=>{tone(440,.25,'square',.06);setTimeout(()=>tone(330,.25,'square',.06),250)}};
/* ---------- dialogue ---------- */
let Q=[],cb=null,cur=null,n=0;
const WHO={ECHO:'#19f0ff',YOU:'#ffffff',NOTE:'#ffb000',SYS:'#ff3b4a'},E=t=>['ECHO',t];
function say(l,f){Q=(typeof l==='string'?[['NOTE',l]]:l).slice();cb=f||null;S.mode='dlg';$('#dlg').style.display='block';nx()}
function nx(){if(!Q.length){$('#dlg').style.display='none';cur=null;S.mode='play';const c=cb;cb=null;c&&c();return}cur=Q.shift();n=0;const w=$('#who');w.textContent=cur[0];w.style.color=WHO[cur[0]]||'#fff';$('#dlg').style.borderColor=WHO[cur[0]]||'#19f0ff';if(cur[0]==='SYS')sfx.alarm()}
function adv(){if(S.mode!=='dlg'||!cur)return;if(n<cur[1].length)n=cur[1].length;else nx()}
$('#dlg').onclick=adv;
/* ---------- clues, score ---------- */
const CL={seq:'Wall display: 2 · 6 · 18 · 54 · ?',mul:'Dr. Vale: it only multiplies',p12:'Pulse log 1–2: CYAN, AMBER',c1:'Code: 3 different digits, sum 15',c2:'First digit odd; second is double the third',c3:'Third digit = cameras in this room',p34:'Pulse log 3–4: RED, CYAN',p5:'Pulse 5 repeats pulse 2'};
let tt;function toast(t){const e=$('#toast');e.textContent=t;e.style.opacity=1;clearTimeout(tt);tt=setTimeout(()=>e.style.opacity=0,2600)}
function clue(id){if(S.clues.includes(id))return;S.clues.push(id);sfx.ok();toast('CLUE LOGGED · '+CL[id])}
const score=()=>Math.max(0,3000-S.hints*150-S.wrong*25-Math.floor(S.time/4));
function penalty(p){S.pen+=p}
/* ---------- modals ---------- */
function modal(html,init){$('#modal').innerHTML='<div class="crt">'+html+'<button id="mx">CLOSE</button></div>';$('#modal').style.display='flex';S.mode='modal';$('#mx').onclick=closeM;init&&init()}
function closeM(){$('#modal').style.display='none';if(S.mode==='modal')S.mode='play'}
function bad(m){S.wrong++;sfx.bad();if($('#gl').checked)S.glitch=.4;const e=$('#msg');if(e)e.textContent=m}
function win(l){S.solved[l]=1;sfx.ok();sfx.door();if($('#gl').checked)S.glitch=.5;HK.onSolve(l,S);say(WIN[l])}
const WIN=[[E('Sequence accepted: 162. The east door is unlocking. Go.')],[E('Code 942 accepted. The security door is open. One room left: the Control Room.')],[E('Core override accepted. The lockdown is off. The exit is on the east wall.')]];
function codeModal(title,prompt,big,ans,okf){modal(`<h3>${title}</h3><p>${prompt}</p>${big?`<p class="big">${big}</p>`:''}<input id="in" maxlength="4" inputmode="numeric" autocomplete="off"><button id="go">SUBMIT</button><p id="msg"></p>`,()=>{const i=$('#in');setTimeout(()=>{i.value='';i.focus()},80);$('#modal').onclick=ev=>{if(ev.target.tagName!=='BUTTON')i.focus()};const go=()=>{if(i.value.replace(/\D/g,'')===ans){closeM();okf()}else{bad('ACCESS DENIED');i.value=''}};$('#go').onclick=go;i.onkeydown=e=>{if(e.key==='Enter')go()}})}
function term1(){if(S.solved[0])return say('Terminal 07: ACCESS GRANTED. The east door is open.');
 if(!S.f.seq)return modal('<h3>ARCHIVE TERMINAL 07</h3><p>SEQUENCE FILE NOT LOADED.</p><p>Find where the lab displays it.</p>');
 codeModal('ARCHIVE TERMINAL 07','AUTHENTICATE. COMPLETE THE SEQUENCE:','2 · 6 · 18 · 54 · ?','162',()=>win(0))}
function term2(){if(S.solved[1])return say('Keypad: UNLOCKED.');codeModal('SECURITY KEYPAD','ENTER 3-DIGIT OVERRIDE CODE:','',  '942',()=>win(1))}
function activateCascade(){
 if(S.f.cascade)return say(S.f.cascadeMode==='stable'?'SECURITY CASCADE: STABLE. Power restored, alert contained, control access cleared.':'SECURITY CASCADE: OVERLOAD. Power unstable, alert elevated, manual door bypass required.');
 const prepared=S.clues.includes('p12')&&S.clues.includes('c1');
 S.f.cascade=1;
 if(prepared){
  S.f.cascadeMode='stable';S.f.power='restored';S.f.alert=0;S.f.access='clear';
  sfx.ok();toast('DOMINO PROTOCOL · STABLE CASCADE');
  say([['SYS','SECURITY CASCADE: STABLE.'],E('Your pulse-log evidence synchronises the relay.'),['NOTE','POWER: RESTORED. SECURITY: LOW ALERT. ACCESS: CONTROL ROOM CLEARED.'],E('The core will retain its original five-pulse pattern. The east door will open normally once the keypad is solved.')]);
 }else{
  S.f.cascadeMode='overload';S.f.power='surge';S.f.alert=2;S.f.access='manual';
  S.glitch=.8;sfx.alarm();toast('DOMINO PROTOCOL · OVERLOAD CASCADE');
  say([['SYS','WARNING. SECURITY CASCADE: OVERLOAD.'],E('The relay trips without both archived evidence logs.'),['NOTE','POWER: SURGING. SECURITY: HIGH ALERT. ACCESS: MANUAL BYPASS.'],E('The Control Room core has gained a sixth pulse. Solve the extended sequence, then use the east door twice to complete the manual bypass.')]);
 }
}
function term3(){if(S.solved[2])return say('Override console: LOCKDOWN OFF.');
 const C=[['CYAN','#19f0ff'],['AMBER','#ffb000'],['RED','#ff3b4a'],['BLUE','#2a6bff']];
 const overloaded=S.f.cascadeMode==='overload',ans=overloaded?[0,1,2,0,1,0]:[0,1,2,0,1],total=ans.length;let sq=[];
 const prompt=overloaded?'REPLAY SIX PULSES. THE OVERLOAD ADDED AN ECHO: PULSE 6 REPEATS PULSE 1.':'REPLAY THE FIVE PULSES.';
 modal(`<h3>CORE OVERRIDE</h3><p>${prompt}</p><div id="slots">${'<i></i>'.repeat(total)}</div><div id="pads">${C.map((c,i)=>`<button data-i="${i}" style="--c:${c[1]}">${c[0]}</button>`).join('')}</div><p id="msg"></p>`,()=>{
  document.querySelectorAll('#pads button').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;sfx.click();tone(300+i*150,.2,'triangle',.1);sq.push(i);const slots=document.querySelectorAll('#slots i');slots[sq.length-1].style.background=C[i][1];
   if(sq.length===total){if(sq.every((v,k)=>v===ans[k])){closeM();win(2)}else{bad('SEQUENCE REJECTED');sq=[];setTimeout(()=>slots.forEach(e=>e.style.background=''),350)}}})})
}
/* ---------- levels ---------- */
const L=[
{n:'ROOM 1 · COMPUTER ROOM',c:'#19f0ff',s:[60,205],intro:[E('Subject 7, this is the Archive. Terminal 07 holds the door key and wants a sequence solved. Look around. The lab remembers more than it shows.')],o:[
 {k:'rack',x:24,y:26,w:40,h:68,l:'Server rack',a:()=>say([['NOTE','Rack label: ARCHIVE · SUBJECT 7 · BACKUP INTEGRITY 98%.'],['YOU','Subject 7. That name again.']])},
 {k:'screen',x:120,y:44,w:80,h:34,l:'Wall display',a:()=>{S.f.seq=1;clue('seq');say('The display loops one sequence: 2 · 6 · 18 · 54 · ?')}},
 {k:'term',x:225,y:50,w:50,h:44,l:'Terminal 07',a:term1},
 {k:'note',x:320,y:78,w:36,h:18,l:'Sticky note',a:()=>{clue('mul');say([['NOTE','Dr. Vale: "Terminal 07 never adds. It only multiplies, by the same number each time."']])}},
 {k:'vent',x:48,y:212,w:34,h:16,l:'Vent grate',a:()=>{if(!S.f.vent){S.f.vent=1;clue('p12');say('You pry the grate. Taped inside: PULSE LOG. 1: CYAN · 2: AMBER. You pocket it.')}else say('The vent is empty now.')}}]},
{n:'ROOM 2 · SECURITY ROOM',c:'#4da6ff',s:[60,150],intro:[E('Security Room. Four scraps of information, one three-digit code. Read everything. And count what is watching you. The Security Cascade Relay can change what happens in the Control Room, so gather evidence before activating it.')],o:[
 {k:'mon',x:40,y:40,w:84,h:46,l:'Security monitors',a:()=>{clue('c1');say([['NOTE','A label on the footage loop: "OVERRIDE: three different digits. They add up to 15."']])}},
 {k:'relay',x:132,y:128,w:42,h:34,l:'Security cascade relay',a:activateCascade},
 {k:'cam',x:200,y:20,w:16,h:12},{k:'cam',x:390,y:20,w:16,h:12},
 {k:'pad',x:230,y:54,w:34,h:40,l:'Door keypad',a:term2},
 {k:'cab',x:330,y:34,w:40,h:60,l:'Filing cabinet',a:()=>{clue('c2');say([['NOTE','Ledger entry: "First digit odd. Second digit is double the third."']])}},
 {k:'clip',x:190,y:212,w:26,h:20,l:'Clipboard',a:()=>{clue('c3');say([['NOTE','"Third digit = number of cameras in this room."'],['ECHO','Look up, Subject.']])}},
 {k:'lock',x:28,y:190,w:26,h:44,l:'Locker 7',a:()=>{if(!S.f.lk){S.f.lk=1;clue('p34');say('Locker 7 holds a torn page: PULSE LOG. 3: RED · 4: CYAN.')}else say('Locker 7 is empty.')}}]},
{n:'ROOM 3 · CONTROL ROOM',c:'#ff3b4a',s:[60,150],intro:[E('Control Room. The lockdown core is here, and the pulse logs you gathered matter now. You did collect them?')],o:[
 {k:'note',x:70,y:76,w:38,h:20,l:'Desk note',a:()=>{clue('p5');say([['NOTE','Dr. Vale: "The core listens for five pulses. Pulse 5 repeats pulse 2."']])}},
 {k:'core',x:200,y:30,w:60,h:64,l:'Lockdown core',a:()=>say([['NOTE','The core hums. Five slow pulses, then silence, over and over.'],['ECHO','That rhythm is the key.']])},
 {k:'panel',x:330,y:58,w:62,h:40,l:'Override console',a:term3},
 {k:'term',c:'25,240,255',x:40,y:190,w:44,h:34,l:'Dusty terminal',a:()=>say([['NOTE','LOG 0412: "Subject 7 transfer complete. Original body unrecoverable after the fire. Subject must not learn this until exit protocol is ready."'],['YOU','Unrecoverable?'],E('Corrupted file. Ignore it.')])}]}];
const HINTS=[['Examine everything: the wall display, the sticky note, and the vent grate near the floor.','The sequence is multiplied by a constant each step.','Each number is ×3 the last. 54 × 3 = ?'],
['Four scraps: monitors, cabinet, clipboard, locker. Also look up and count the cameras.','Digits sum to 15. Third = cameras (2). Second is double the third: 4.','First = 15 − 4 − 2 = 9. The code is 942.'],
['Pulse logs: the vent in room 1, the locker in room 2, the note here. Check your journal (J).','Stable relay: five pulses. Overload relay: the sixth pulse repeats pulse 1.','Stable: CYAN, AMBER, RED, CYAN, AMBER. Overload: add CYAN as pulse 6.']];
const DOOR=()=>({k:'door',x:W-30,y:104,w:30,h:60,l:'Door',a:doorAct});
const objs=()=>L[S.lv].o.concat(DOOR());
function hint(){if(S.mode!=='play')return;const t=S.tier[S.lv];if(S.solved[S.lv]||t>=3)return say([E('I have nothing more to give for this room.')]);S.tier[S.lv]++;S.hints++;say([E(HINTS[S.lv][t]+'  [−150 points]')])}
function journal(){if(S.mode!=='play')return;modal('<h3>CLUE JOURNAL ('+S.clues.length+'/8)</h3><ul>'+(S.clues.map(c=>'<li>'+CL[c]+'</li>').join('')||'<li>Nothing yet. Inspect objects with E.</li>')+'</ul>')}
function load(i){S.lv=i;const r=L[i];S.x=r.s[0];S.y=r.s[1];S.dir=1;$('#lvl').textContent=r.n;HK.onLevelStart(i,S);say(r.intro)}
function fadeTo(f){const e=$('#fade');e.style.opacity=1;S.mode='fade';setTimeout(()=>{f();e.style.opacity=0},650)}
const TWIST=[E('Lockdown deactivated. The exit is open, Subject 7.'),['YOU','Why do you keep calling me that?'],E('Because the fire was real. Your body did not survive it. I copied your mind into the lab’s core.'),E('The lockdown was never an attack. I sealed the doors myself, to keep you safe while I built a way out.'),E('The exit is not a door. It is an uplink. Walk through and you are free, everywhere.'),['YOU','Then let’s go.']];
function doorAct(){const l=S.lv;
 if(l===1&&!S.f.cascade){sfx.bad();return say('The security door is waiting for the cascade relay. Activate the relay before leaving this room.')}
 if(!S.solved[l]){sfx.bad();return say(l===2?'The exit is sealed by the lockdown core.':'The door is sealed. Its panel flashes red.')}
 if(l===1&&S.f.access==='manual'&&!S.f.manualBypass){S.f.manualBypass=1;S.f.alert=3;sfx.alarm();toast('MANUAL ACCESS BYPASS · SECURITY ALERT MAX');return say([['SYS','MANUAL BYPASS ACCEPTED. SECURITY ALERT MAXIMUM.'],E('The relay surge damaged automatic access. The door is now released; interact with it once more to enter the Control Room.')])}
 if(l<2)return fadeTo(()=>load(l+1));S.timing=false;say(TWIST,()=>{S.mode='escape';S.esc=0;sfx.door()})}
const INTRO=[['SYS','WARNING. SECURITY LOCKDOWN ACTIVE. ALL EXITS SEALED.'],E('Subject 7? Can you hear me? Your vitals are… unexpected.'),['YOU','Where am I? Why is everything red?'],E('Echo Labs, Sublevel 9. The lockdown triggered nine minutes ago. Every door is sealed.'),E('I cannot override it from here, but I can guide you. Three rooms, three locks, one exit.'),E('Move with WASD or arrows. Press E near anything that glows. Press H for a hint, but hints cost points.'),E('Find the way out. And… trust me.')];
function start(){reset();audio();['#title','#win'].forEach(s=>$(s).style.display='none');$('#hud').style.display='block';$('#lvl').textContent=L[0].n;S.mode='fade';const f=$('#fade');f.style.transition='none';f.style.opacity=1;requestAnimationFrame(()=>requestAnimationFrame(()=>{f.style.transition='';f.style.opacity=0;setTimeout(()=>say(INTRO,()=>{S.timing=true;load(0)}),1600)}))}
function showWin(){S.mode='win';const sc=score(),m=Math.floor(S.time/60),s=Math.floor(S.time%60),rk=sc>=2700?'S':sc>=2200?'A':sc>=1500?'B':'C';
 $('#hud').style.display='none';$('#win').innerHTML=`<h1>MISSION COMPLETE</h1><p style="font-size:1.6em;margin:0 0 .8em">Subject 7 has escaped Echo Labs.</p><div class="st"><span>Final score</span><b>${sc}</b><span>Rank</span><b>${rk}</b><span>Completion time</span><b>${m}m ${s}s</b><span>Hints used</span><b>${S.hints}</b><span>Wrong attempts</span><b>${S.wrong}</b></div><button id="rp" style="font-size:1.4em;margin-top:1em">REPLAY</button>`;$('#win').style.display='flex';$('#rp').onclick=start;sfx.ok()}
/* ---------- input ---------- */
function interact(){if(S.mode==='dlg')return adv();if(S.mode!=='play'||!S.near)return;if(HK.onInteract(S.near,S))return;sfx.click();S.near.a()}
let pm;function openSet(){pm=S.mode;if(S.mode==='play')S.mode='modal';$('#set').style.display='flex'}
function closeSet(){$('#set').style.display='none';if(S.mode==='modal'&&pm==='play'&&$('#modal').style.display!=='flex')S.mode='play'}
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'&&e.target.type!=='range'){if(e.code==='Escape')closeM();return}
 keys[e.code]=1;const c=e.code;if(/Arrow|Space/.test(c))e.preventDefault();
 if(c==='KeyE'||c==='Space'||c==='Enter'){e.preventDefault();interact()}else if(c==='KeyH')hint();else if(c==='KeyJ')journal();
 else if(c==='KeyM'){musicOn=!musicOn;$('#mu').checked=musicOn;if(mus)mus.gain.value=musicOn?1:0}
 else if(c==='Escape'){if($('#set').style.display==='flex')closeSet();else if(S.mode==='modal')closeM()}});
addEventListener('keyup',e=>delete keys[e.code]);addEventListener('blur',()=>Object.keys(keys).forEach(k=>delete keys[k]));
$('#play').onclick=start;$('#prompt').onclick=interact;$('#ts').onclick=openSet;$('#bs').onclick=openSet;$('#sx').onclick=closeSet;$('#bh').onclick=hint;$('#bj').onclick=journal;
$('#vol').oninput=e=>{if(mst)mst.gain.value=+e.target.value};$('#mu').onchange=e=>{musicOn=e.target.checked;if(mus)mus.gain.value=musicOn?1:0};
document.addEventListener('click',e=>{if(e.target.matches('#hud button'))e.target.blur()});
if(matchMedia('(prefers-reduced-motion:reduce)').matches)$('#gl').checked=false;
/* ---------- rendering ---------- */
function drawObj(o){const{x,y,w,h}=o,t=S.t,bl=Math.sin(t*6)>0;
 switch(o.k){
 case'rack':rc('#0c1626',x,y,w,h);rc('#1b3250',x,y,w,2);for(let i=0;i<7;i++){rc('#08101c',x+3,y+6+i*9,w-6,6);rc(((t*2+i)|0)%3?'#14e08a':'#19f0ff',x+6,y+8+i*9,2,2);rc(((t*3+i*2)|0)%4?'#2a6bff':'#0a2a5a',x+11,y+8+i*9,2,2)}break;
 case'screen':rc('#1b3250',x-2,y-2,w+4,h+4);rc('#06161f',x,y,w,h);g.fillStyle='#19f0ff';g.font='9px "Share Tech Mono",monospace';g.fillText('2 6 18 54 ?',x+7,y+16);rc(bl?'#19f0ff':'#06161f',x+7,y+23,8,2);break;
 case'term':{const c=o.c||'255,176,0';rc('#162033',x-6,y+h-8,w+12,8);rc('#0a0d14',x,y,w,h-8);g.fillStyle=`rgba(${c},${.7+.15*Math.sin(t*9)})`;g.fillRect(x+3,y+3,w-6,h-14);for(let i=0;i<4;i++)rc('rgba(0,0,0,.45)',x+6,y+6+i*6,10+((t*8+i*7)|0)%Math.max(8,w-24),2);break}
 case'note':rc('#162033',x,y+10,w,8);rc('#ffe08a',x+10,y+3,14,10);rc('#a07a20',x+12,y+6,10,1);rc('#a07a20',x+12,y+9,7,1);break;
 case'vent':rc('#1b2a42',x,y,w,h);for(let i=0;i<4;i++)rc('#05080f',x+3,y+2+i*3,w-6,1);rc('#2c4468',x+1,y+1,2,2);rc('#2c4468',x+w-3,y+1,2,2);break;
 case'relay':{rc('#101b2b',x,y,w,h);rc('#263d58',x+2,y+2,w-4,h-4);rc('#050a12',x+6,y+5,w-12,10);const stable=S.f.cascadeMode==='stable',over=S.f.cascadeMode==='overload';rc(stable?'#19f0ff':over?'#ff3b4a':(bl?'#ffb000':'#765000'),x+10,y+8,w-20,4);for(let i=0;i<3;i++)rc(stable?'#19f0ff':over?'#ff3b4a':'#ffb000',x+7+i*13,y+22,7,5);break}
 case'cam':rc('#2a3446',x,y,w,5);rc('#141a26',x+2,y+5,w-4,7);rc(S.f.alert>=2?(bl?'#ff3b4a':'#4a1018'):(bl?'#19f0ff':'#12303a'),x+w-5,y+7,2,2);g.fillStyle=`rgba(255,59,74,${S.f.alert>=2?.11:.05})`;g.beginPath();g.moveTo(x+4,y+12);g.lineTo(x-22,y+80);g.lineTo(x+w+22,y+80);g.fill();break;
 case'cab':rc('#1b2a42',x,y,w,h);rc('#2c4468',x,y,w,2);for(let i=0;i<3;i++){rc('#0c1626',x+3,y+5+i*18,w-6,14);rc('#ffb000',x+w/2-4,y+10+i*18,8,2)}break;
 case'mon':rc('#0c1626',x,y,w,h);for(let i=0;i<3;i++)for(let j=0;j<2;j++){rc('#06161f',x+3+i*27,y+3+j*21,24,18);for(let k=0;k<4;k++)rc('#2a6bff',x+5+i*27+((t*30+k*9+i*5+j*3)%16|0),y+6+j*21+k*3,4,1)}break;
 case'pad':rc('#0e1626',x,y,w,h);rc('#2a1a00',x+3,y+3,w-6,9);rc(`rgba(255,176,0,${.6+.3*Math.sin(t*7)})`,x+5,y+5,w-10,5);for(let i=0;i<3;i++)for(let j=0;j<3;j++)rc('#2c4468',x+5+i*10,y+15+j*7,7,4);break;
 case'lock':rc('#223048',x,y,w,h);for(let i=0;i<6;i++)rc('#0c1626',x+4,y+4+i*6,w-8,2);rc('#ffb000',x+w-6,y+h/2,2,5);break;
 case'clip':rc('#2a3446',x,y,w,h);rc('#e8e8e8',x+3,y+4,w-6,h-6);for(let i=0;i<3;i++)rc('#888',x+5,y+8+i*4,w-10,1);rc('#556',x+w/2-4,y,8,4);break;
 case'panel':rc('#162033',x,y+16,w,h-16);rc('#0c1626',x+2,y,w-4,18);['#19f0ff','#ffb000','#ff3b4a','#2a6bff'].forEach((c,i)=>{g.globalAlpha=.6+.4*Math.sin(t*3+i*1.6);rc(c,x+4+i*14,y+22,10,8)});g.globalAlpha=1;break;
 case'core':{const p=Math.sin(t*3),col=S.solved[2]?'25,240,255':'255,59,74',cx=x+w/2,cy=y+h/2;g.fillStyle=`rgba(${col},${.14+.1*p})`;g.beginPath();g.arc(cx,cy,28+4*p,0,7);g.fill();g.fillStyle=`rgba(${col},.9)`;g.beginPath();g.arc(cx,cy,13,0,7);g.fill();g.strokeStyle=`rgba(${col},.6)`;g.beginPath();g.arc(cx,cy,22,t,t+4);g.stroke();rc('#162033',cx-20,y+h-6,40,6);break}}}
function drawP(){const x=S.x|0,y=S.y|0,b=S.mv&&Math.sin(S.walk)>0?1:0;rc('rgba(0,0,0,.5)',x-6,y-1,12,3);rc('#0a2a3a',x-4,y-8,3,8-b);rc('#0a2a3a',x+1,y-8,3,7+b);rc('#1b9ec2',x-5,y-17,10,9);rc('#19f0ff',x-5,y-13,10,1);rc('#e6c8a0',x-3,y-23,6,6);rc('#241a3a',x-3,y-24,6,2);rc('#19f0ff',x+(S.dir>0?0:-3),y-20,3,1)}
function drawRoom(){const r=L[S.lv],t=S.t,c=(S.lv===2&&S.solved[2])?'#19f0ff':r.c,al=!S.solved[2];
 let gr=g.createLinearGradient(0,0,0,98);gr.addColorStop(0,'#05080f');gr.addColorStop(1,'#0d1c30');g.fillStyle=gr;g.fillRect(0,0,W,98);
 for(let x=0;x<W;x+=60){rc('#08111f',x,8,3,88);rc('#14304c',x+3,8,1,88)}rc('#03060b',0,0,W,8);
 g.globalAlpha=.7+.3*Math.sin(t*2);rc(c,0,95,W,2);g.globalAlpha=1;rc('rgba(25,240,255,.1)',0,97,W,6);
 rc('#091019',0,98,W,172);g.strokeStyle='rgba(25,240,255,.07)';g.beginPath();for(let y=108;y<H;y+=22){g.moveTo(0,y+.5);g.lineTo(W,y+.5)}for(let x=0;x<W;x+=32){g.moveTo(x+.5,98);g.lineTo(x+.5,H)}g.stroke();
 const sx=(t*40)%(W+120)-60;gr=g.createLinearGradient(sx-60,0,sx+60,0);gr.addColorStop(0,'rgba(25,240,255,0)');gr.addColorStop(.5,'rgba(25,240,255,.06)');gr.addColorStop(1,'rgba(25,240,255,0)');g.fillStyle=gr;g.fillRect(sx-60,98,120,172);
 if(al){const on=Math.sin(t*5)>0;rc(on?'#ff3b4a':'#4a1018',228,10,24,5);if(on)rc('rgba(255,59,74,.1)',0,0,W,98)}
 if(S.f.power==='surge'&&Math.sin(t*13)>0.55)rc('rgba(255,59,74,.09)',0,0,W,H);
 if(S.f.power==='restored'&&S.lv===2)rc('rgba(25,240,255,.035)',0,0,W,H);
 const op=S.solved[S.lv],dx=W-30;rc('#1a2436',dx-3,98,33,72);rc(op?'#0b3a44':'#220a10',dx,104,30,60);rc(op?'#19f0ff':'#ff3b4a',dx,104,2,60);
 if(op){g.fillStyle=`rgba(25,240,255,${.25+.15*Math.sin(t*4)})`;g.fillRect(dx+2,104,28,60)}else rc(Math.sin(t*5)>0?'#ff3b4a':'#4a1018',dx+12,130,6,6);
 if(S.lv===2){g.fillStyle='#19f0ff';g.font='7px "Share Tech Mono",monospace';g.fillText('EXIT',dx+3,98)}}
const dust=[...Array(30)].map(()=>({x:Math.random()*W,y:Math.random()*H,v:3+Math.random()*8}));
function drawTitle(){const t=S.t;rc('#03060c',0,0,W,H);g.font='8px "Share Tech Mono",monospace';
 for(let i=0;i<48;i++){const sp=20+(i*37%50),y=((t*sp+i*53)%(H+70))-30;for(let j=0;j<6;j++){g.fillStyle=`rgba(25,240,255,${.45-j*.07})`;g.fillText(((i*7+j+(t*3|0))%2)?'1':'0',i*10,y-j*9)}}
 g.strokeStyle='rgba(42,107,255,.5)';g.beginPath();for(let k=0;k<12;k++){const y=150+k*k*1.1+((t*14)%12);g.moveTo(0,y);g.lineTo(W,y)}for(let k=-12;k<=12;k++){g.moveTo(240+k*6,145);g.lineTo(240+k*46,H)}g.stroke();
 const gr=g.createRadialGradient(240,270,10,240,270,260);gr.addColorStop(0,`rgba(255,59,74,${.25+.12*Math.sin(t*3)})`);gr.addColorStop(1,'rgba(255,59,74,0)');g.fillStyle=gr;g.fillRect(0,0,W,H);rc('rgba(25,240,255,.12)',0,(t*50)%H,W,3)}
function draw(){if(S.mode==='title'){drawTitle();return}
 drawRoom();const arr=objs().filter(o=>o.k!=='door').concat([{p:1,y:S.y-1,h:1}]).sort((a,b)=>a.y+a.h-(b.y+b.h));
 for(const o of arr){if(o.p){const e=S.mode==='escape';if(e)g.globalAlpha=Math.max(0,1-S.esc/3.4);drawP();g.globalAlpha=1}else drawObj(o)}
 if(S.near&&S.mode==='play'){const o=S.near,cx=o.x+o.w/2,by=o.y-6+Math.sin(S.t*6)*2;g.fillStyle='#19f0ff';g.beginPath();g.moveTo(cx-4,by-6);g.lineTo(cx+4,by-6);g.lineTo(cx,by);g.fill()}
 g.fillStyle='rgba(180,240,255,.35)';for(const d of dust){d.y-=d.v*.016;if(d.y<0)d.y=H;g.fillRect(d.x|0,d.y|0,1,1)}
 if(!S.solved[2]){g.fillStyle=`rgba(255,40,60,${.05+.04*Math.sin(S.t*4)})`;g.fillRect(0,0,W,H)}
 if(S.glitch>0){for(let k=0;k<6;k++){const sy=Math.random()*H|0,sh=4+Math.random()*14|0;g.drawImage(cv,0,sy,W,sh,(Math.random()*16-8)|0,sy,W,sh)}rc('rgba(25,240,255,.08)',0,0,W,H)}
 if(S.t<4&&S.timing===false&&S.lv===0&&S.mode!=='play'){g.fillStyle=`rgba(0,0,0,${Math.max(0,1-S.t/4)*(.6+.4*Math.random())})`;g.fillRect(0,0,W,H)}
 if(S.mode==='escape'||S.mode==='win'){const a=clamp((S.esc-1.4)/2,0,1);g.fillStyle=`rgba(230,255,255,${a})`;g.fillRect(0,0,W,H)}}
let last=0,hc=0;
function update(dt){const m=S.mode;if(S.timing&&(m==='play'||m==='modal'||m==='dlg'))S.time+=dt;HK.onUpdate(dt,S);
 if(S.mode!=='title'&&$('#gl').checked&&Math.random()<dt*.1)S.glitch=.18;if(S.f.alert>=2&&Math.random()<dt*.22)S.glitch=.16;if(S.glitch>0)S.glitch-=dt;
 if(m==='play'){const k=keys,dx=(k.KeyD||k.ArrowRight?1:0)-(k.KeyA||k.ArrowLeft?1:0),dy=(k.KeyS||k.ArrowDown?1:0)-(k.KeyW||k.ArrowUp?1:0);S.mv=dx||dy?1:0;
  if(S.mv){const q=Math.hypot(dx,dy);S.x=clamp(S.x+dx/q*74*dt,12,W-14);S.y=clamp(S.y+dy/q*74*dt,106,258);if(dx)S.dir=dx;S.walk+=dt*11}
  S.near=null;let bd=1e9;for(const o of objs()){if(!o.l)continue;if(S.x>o.x-14&&S.x<o.x+o.w+14&&S.y>o.y-6&&S.y<o.y+o.h+34){const d=Math.hypot(S.x-(o.x+o.w/2),S.y-(o.y+o.h/2));if(d<bd){bd=d;S.near=o}}}}
 else S.near=null;
 const p=$('#prompt');if(S.near&&m==='play'){p.style.display='block';p.textContent='[E] Inspect · '+S.near.l}else p.style.display='none';
 if(m==='dlg'&&cur){const o=n|0;if(n<cur[1].length)n+=55*dt;if((n|0)!==o&&(n|0)%3===0)sfx.blip();$('#txt').textContent=cur[1].slice(0,n|0)}
 if(m==='escape'){S.esc+=dt;S.x+=(W-24-S.x)*dt*1.3+14*dt;S.y+=(135-S.y)*dt*2;S.mv=1;S.walk+=dt*11;if(S.esc>3.8)showWin()}
 if(m==='win')S.esc+=dt;
 if(++hc%6===0&&S.mode!=='title'){const t=Math.floor(S.time),k=S.solved.filter(Boolean).length;$('#stat').textContent=`TIME ${String(Math.floor(t/60)).padStart(2,'0')}:${String(t%60).padStart(2,'0')}   SCORE ${score()}   HINTS ${S.hints}   CLUES ${S.clues.length}/8   ROOMS ${'■'.repeat(k)}${'□'.repeat(3-k)}${S.f.cascade?'   CASCADE '+(S.f.cascadeMode==='stable'?'STABLE':'OVERLOAD'):''}`}}
function loop(ts){const dt=Math.min(.05,(ts-last)/1000||0);last=ts;S.t+=dt;update(dt);draw();requestAnimationFrame(loop)}
$('#title').style.display='flex';requestAnimationFrame(loop);
window.Game={S,say,clue,modal,closeM,fadeTo,win,penalty,sfx,L};
})();
