const QUESTS=[
  {id:'pushups',name:'Push-ups',target:20,step:5,unit:'reps'},
  {id:'squats',name:'Squats',target:30,step:5,unit:'reps'},
  {id:'situps',name:'Sit-ups',target:20,step:5,unit:'reps'},
  {id:'run',name:'Run / walk',target:1,step:.5,unit:'km'}
];
const GATES=[
  {rank:'E',name:'Awakening',xp:40,detail:'March · Wall push-ups · Squats'},
  {rank:'D',name:'Core Trial',xp:60,detail:'Plank · Sit-ups · Bridges'},
  {rank:'C',name:'Leg Trial',xp:80,detail:'Squats · Lunges · Calf raises'},
  {rank:'B',name:'Upper Trial',xp:100,detail:'Push-ups · Dips · Superman'},
  {rank:'A',name:'Conditioning',xp:120,detail:'Burpees · Climbers · High knees'},
  {rank:'S',name:'Boss Gate',xp:150,detail:'Full-body survival circuit'}
];
const KEY='ascend-system-pwa-v1';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const today=()=>new Date().toISOString().slice(0,10);
const defaultData=()=>({name:'',xp:0,streak:0,lastClear:'',today:today(),progress:{},totals:{pushups:0,squats:0,situps:0,run:0},log:[],gateClaims:[],clearedDays:0});
let data=load();
function load(){try{return {...defaultData(),...JSON.parse(localStorage.getItem(KEY))}}catch{return defaultData()}}
function save(){localStorage.setItem(KEY,JSON.stringify(data))}
function levelInfo(){let level=1,xp=data.xp;while(xp>=100+(level-1)*25){xp-=100+(level-1)*25;level++}return{level,into:xp,need:100+(level-1)*25}}
function rank(level){return level>=70?'S':level>=50?'A':level>=35?'B':level>=20?'C':level>=10?'D':'E'}
function rollover(){if(data.today!==today()){data.today=today();data.progress={};QUESTS.forEach(q=>q.claimed=false);save()}}
function toast(message){const el=$('#toast');el.textContent=message;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),2200)}
function nav(name){rollover();$$('.view').forEach(v=>v.classList.remove('active'));$('#'+name+'View').classList.add('active');$$('.bottom-nav button').forEach(b=>b.classList.toggle('active',b.dataset.nav===name));render()}
$$('[data-nav]').forEach(b=>b.addEventListener('click',()=>nav(b.dataset.nav)));

function add(id,amount){
  rollover();const quest=QUESTS.find(q=>q.id===id);const previous=data.progress[id]||0;
  data.progress[id]=Math.max(0,Math.round((previous+amount)*100)/100);
  const actualChange=data.progress[id]-previous;
  data.totals[id]=Math.max(0,Math.round((data.totals[id]+actualChange)*100)/100);
  if(actualChange)data.log.unshift({date:new Date().toISOString(),name:quest.name,amount:quest.unit==='km'?actualChange+' km':actualChange+' reps'});
  data.log=data.log.slice(100);
  checkCompletion();save();render();toast(amount>0?'Logged '+amount+' '+quest.unit:'Progress updated');
}
function checkCompletion(){
  let gain=0;
  for(const q of QUESTS){if((data.progress[q.id]||0)>=q.target&&!q.claimed){gain+=25;q.claimed=true}}
  if(gain)data.xp+=gain;
  if(QUESTS.every(q=>q.claimed)){if(data.lastClear!==today()){const yesterday=new Date(Date.now()-86400000).toISOString().slice(0,10);data.streak=data.lastClear===yesterday?data.streak+1:1;data.lastClear=today();data.clearedDays++;data.xp+=50;gain+=50}}
  if(gain)toast('Quest cleared! +'+gain+' XP');
}
function render(){
  rollover();
  const li=levelInfo(),r=rank(li.level);
  $('#rank').textContent=r;$('#levelName').textContent='Level '+li.level;$('#xpText').textContent=li.into+' / '+li.need+' XP';$('#xpBar').style.width=(li.into/li.need*100)+'%';$('#totalXp').textContent=data.xp;
  $('#playerName').textContent=data.name||'Player';$('#nameInput').value=data.name||'';$('#streak').textContent=data.streak;
  const complete=QUESTS.filter(q=>(data.progress[q.id]||0)>=q.target).length;$('#questCount').textContent=complete+'/4';$('#systemMessage').textContent=complete===4?'Daily trials cleared. Come back stronger tomorrow.':(4-complete)+' daily quest'+(4-complete===1?'':'s')+' remaining.';
  $('#todayDate').textContent=new Date().toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'});
  $('#questList').innerHTML=QUESTS.map(q=>{
    const p=data.progress[q.id]||0,done=p>=q.target,pct=Math.min(100,p/q.target*100),display=q.unit==='km'?p+' / '+q.target+' km':p+' / '+q.target+' reps';
    return `<article class="quest ${done?'complete':''}">
      <div class="quest-head"><strong>${done?'✓ ':''}${q.name}</strong><span>${display}</span></div>
      <div class="xp-track"><i style="width:${pct}%"></i></div>
      ${done?'<small>Quest complete</small>':`<div class="quest-actions"><button data-add="${q.id}" data-amount="${q.step}">+${q.step} ${q.unit}</button><button data-add="${q.id}" data-amount="-${q.step}" ${p?'':'disabled'}>−${q.step}</button></div>`}
    </article>`;
  }).join('');
  $$('[data-add]').forEach(b=>b.addEventListener('click',()=>add(b.dataset.add,Number(b.dataset.amount))));
  const ranks=['E','D','C','B','A','S'];const index=ranks.indexOf(r);
  $('#gateList').innerHTML=GATES.map(g=>{
    const open=index>=ranks.indexOf(g.rank),claimed=data.gateClaims.includes(g.rank);
    return `<article class="gate ${open?'':'locked'}"><div class="gate-top"><div class="gate-icon">${g.rank}</div><div><strong>${g.name}</strong><p>${g.detail}</p></div></div><p>Reward: ${g.xp} XP${claimed?' · First clear claimed':''}</p><button class="${open?'primary':'secondary'}" data-gate="${g.rank}" ${open?'':'disabled'}>${open?(claimed?'Run again':'Enter gate'):'Locked'}</button></article>`;
  }).join('');
  $$('[data-gate]').forEach(b=>b.addEventListener('click',()=>{
    const gate=GATES.find(g=>g.rank===b.dataset.gate);
    if(!gate)return;if(!data.gateClaims.includes(gate.rank)){data.gateClaims.push(gate.rank);data.xp+=gate.xp;save();toast(gate.name+' cleared! +'+gate.xp+' XP');render()}else toast(gate.name+' completed');
  }));
  $('#logList').innerHTML=[
    ['Push-ups',data.totals.pushups],['Squats',data.totals.squats],['Sit-ups',data.totals.situps],['Run distance',data.totals.run+' km'],['Cleared days',data.clearedDays],['Dungeon clears',data.gateClaims.length]
  ].map(([label,value])=>`<article><strong>${value}</strong><span>${label}</span></article>`).join('');
  const entries=data.log.slice(0,8).map(x=>`${new Date(x.date).toLocaleDateString()}: ${x.name} — ${x.amount}`).join('<br>');
  $('#historySummary').textContent=entries||'No training entries yet.';
}
$('#nameForm').addEventListener('submit',e=>{e.preventDefault();data.name=$('#nameInput').value.trim().slice(0,24)||'Player';save();render();toast('Hunter name saved')});
$('#resetToday').addEventListener('click',()=>{if(confirm('Reset only today’s quest progress?')){data.progress={};data.today=today();QUESTS.forEach(q=>q.claimed=false);save();render();toast('Today reset')}});
$('#exportBtn').addEventListener('click',()=>{const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='ascend-backup.json';a.click();URL.revokeObjectURL(url)});
$('#importBtn').addEventListener('click',()=>$('#backupFile').click());
$('#backupFile').addEventListener('change',async e=>{try{const imported=JSON.parse(await e.target.files[0].text());if(typeof imported.xp!=='number'||!imported.progress)throw 0;data={...defaultData(),...imported};save();render();toast('Backup imported')}catch{toast('Could not import that backup')}});
let deferredPrompt;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;$('#installBtn').hidden=false});
$('#installBtn').addEventListener('click',async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;$('#installBtn').hidden=true});
if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js'));
QUESTS.forEach(q=>q.claimed=(data.progress[q.id]||0)>=q.target);render();
