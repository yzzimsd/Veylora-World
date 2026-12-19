/* VEYLORA WORLD - connected in-game interface foundation */
(() => {
  const $ = (id) => document.getElementById(id);
  let player = null, nearbyNPC = null, followNPC = null, opened = false;
  let startedAt = 0, steps = 0, distanceTravelled = 0, lastPosition = null;
  const money = (n) => "₱" + Number(n || 0).toLocaleString("en-PH");
  const safe = (v) => String(v ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
  function ensureUI() {
    if ($("vw-tools")) return;
    const style=document.createElement("style");
    style.textContent=`
      #vw-tools{position:absolute;top:58px;right:10px;display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end;max-width:min(58vw,420px);pointer-events:auto}
      #vw-tools button{margin:0;padding:8px 10px;font-size:11px;background:#302640dc;border:1px solid #f6d5e1}
      #vw-clock{position:absolute;top:58px;left:12px;background:#302640dc;border:1px solid #f6d5e1;border-radius:12px;padding:8px 11px;font-size:11px;color:#fff}
      #vw-panel{position:absolute;top:105px;left:10px;right:auto;width:min(300px,calc(100vw - 20px));max-height:65vh;overflow:auto;display:none;pointer-events:auto;background:rgba(35,27,49,.96);border:1px solid #f3cbd9;border-radius:16px;padding:14px;color:#fff;box-shadow:0 12px 35px #0008}
      #vw-follow,#vw-kick{pointer-events:auto;margin:2px;width:52px;height:52px;padding:0;border-radius:50%;font-size:10px;background:#59436fdd;border:1px solid #f6d5e1}
      #vw-follow.active{background:#9a5879}
      #vw-character-status{position:absolute;left:50%;top:48px;transform:translateX(-50%);padding:7px 12px;border-radius:12px;background:#302640dd;color:#fff0e8;font-size:11px;pointer-events:none;display:none}
      #vw-panel h3{font-size:17px;margin:0 0 10px;color:#ffe5ed}
      #vw-panel p{font-size:12px;line-height:1.5;margin:7px 0}
      #vw-panel button,#vw-panel select,#vw-panel input{pointer-events:auto;margin:4px 3px;padding:8px 10px;border-radius:10px;border:1px solid #e7c8d7;background:#59465f;color:white;font-size:12px;max-width:100%}
      #vw-panel .vw-close{float:right;background:#8b536d}
      #vw-panel .vw-row{padding:7px 0;border-bottom:1px solid #ffffff20}
      #vw-panel .vw-bar{height:7px;background:#ffffff30;border-radius:9px;overflow:hidden;margin-top:4px}
      #vw-panel .vw-fill{height:100%;background:#efb7ca}
      #vw-panel label{display:inline-block;font-size:12px;margin:5px 0}
      @media(max-width:600px){#vw-tools{top:58px;right:8px;max-width:58vw}#vw-tools button{font-size:10px;padding:7px 8px}#vw-clock{top:58px}#vw-panel{top:105px;left:8px;width:min(280px,calc(100vw - 16px))}#vw-character-status{top:92px}}
    `;
    document.head.appendChild(style);
    const hud=$("hud");
    const clock=document.createElement("div");clock.id="vw-clock";clock.textContent="MON · 07:00 · MORNING";hud.appendChild(clock);
    const tools=document.createElement("div");tools.id="vw-tools";
    tools.innerHTML='<button data-panel="school">🎓 School</button><button data-panel="phone">📱 MyPhone</button><button data-panel="stats">📊 Stats</button><button data-panel="settings">⚙ Settings</button><button data-panel="store">🛍 Store</button><button id="vw-talk">💬 Talk</button>';
    hud.appendChild(tools);
    const panel=document.createElement("div");panel.id="vw-panel";hud.appendChild(panel);
    const status=document.createElement("div");status.id="vw-character-status";status.textContent="Loading 3D character…";hud.appendChild(status);
    const actionButtons=document.getElementById("actions");
    if(actionButtons&&!$("vw-follow")){
      const follow=document.createElement("button");follow.id="vw-follow";follow.className="small";follow.textContent="FOLLOW";
      const kick=document.createElement("button");kick.id="vw-kick";kick.className="small";kick.textContent="KICK";
      actionButtons.insertBefore(follow,$("act"));actionButtons.insertBefore(kick,$("act"));
    }
    tools.querySelectorAll("[data-panel]").forEach(b=>b.addEventListener("click",()=>open(b.dataset.panel)));
    $("vw-talk").addEventListener("click",talk);
    $("vw-follow").addEventListener("click",toggleFollow);
    $("vw-kick").addEventListener("click",kick);
  }
  function open(which) {
    ensureUI(); const panel=$("vw-panel"); panel.style.display="block"; opened=true;
    let body="";
    if(which==="school") body=schoolHTML();
    if(which==="stats") body=statsHTML();
    if(which==="phone") body=phoneHTML();
    if(which==="settings") body=settingsHTML();
    if(which==="store") body=storeHTML();
    panel.innerHTML='<button class="vw-close" id="vw-close">✕</button><h3>'+({school:"Veylora University",stats:"Player Statistics",phone:"MyPhone",settings:"Game Settings",store:"Veylora Store"}[which]||"Menu")+'</h3>'+body;
    $("vw-close").onclick=close;
    if(which==="school") bindSchool();
    if(which==="settings") bindSettings();
    if(which==="phone") bindPhone();
    if(which==="store") bindStore();
  }
  function close(){const p=$("vw-panel");if(p)p.style.display="none";opened=false;}
  function statsHTML(){
    const n=window.NeedsSystem?.getStatus?.()||{};
    const labels={hunger:"Hunger",energy:"Energy",hygiene:"Hygiene",bladder:"Bladder",fun:"Fun",happiness:"Happiness",health:"Health"};
    let bars=Object.entries(labels).map(([k,v])=>'<div class="vw-row"><label>'+v+' · '+Math.round(n[k]??100)+'%</label><div class="vw-bar"><div class="vw-fill" style="width:'+Math.max(0,Math.min(100,n[k]??100))+'%"></div></div></div>').join("");
    const elapsed=startedAt?Math.floor((Date.now()-startedAt)/60000):0;
    const p=window.UniversitySystem?.student||{};
    return '<p><b>Student:</b> '+safe(p.name||"New Student")+'</p><p><b>Department:</b> '+safe(p.department||"Not enrolled")+'</p><p><b>Play time:</b> '+elapsed+' real minutes</p><p><b>Steps:</b> '+steps+'</p><p><b>NPCs nearby:</b> '+(nearbyNPC?safe(nearbyNPC.name):"None")+'</p><hr>'+bars;
  }
  function schoolHTML(){
    const u=window.UniversitySystem;
    if(!u)return "<p>School system unavailable.</p>";
    const courses=u.courses||[], schedule=u.getSchedule?.()||[], attendance=u.attendance||[], avg=u.getAverageGrade?.();
    const attendanceRate=attendance.length?Math.round(attendance.filter(a=>a.status==="Present"||a.status==="Late").length/attendance.length*100):0;
    return '<p><b>'+safe(u.student.name)+'</b> · '+safe(u.student.department||"Not enrolled")+'</p><p>Year '+u.student.yearLevel+' · Semester '+u.student.semester+'</p><p>Attendance records: '+attendance.length+' · Attendance rate: '+attendanceRate+'% · Average grade: '+(avg===null?"Not graded":avg+"%")+'</p><h4>Class timetable</h4>'+
      (schedule.length?schedule.map(x=>'<div class="vw-row"><b>'+safe(x.courseCode)+" · "+safe(x.courseName)+'</b><br>'+safe(x.day)+" · "+safe(x.start)+"–"+safe(x.end)+" · "+safe(x.room)+'</div>').join(""):"<p>Schedule is being prepared.</p>")+
      '<h4>Go to class</h4>'+courses.map(x=>'<div class="vw-row"><b>'+safe(x.code)+" · "+safe(x.name)+'</b><br><button data-start-class="'+safe(x.code)+'">Enter classroom</button></div>').join("")+
      '<div id="vw-class-session"><p id="vw-school-note">Choose a course to enter its classroom, meet the instructor and take a short lesson quiz.</p></div>';
  }
  const classLessons={
    IT101:{teacher:"Ms. Seo",title:"Introduction to Computing",lesson:"A computer system accepts input, processes data, stores information and produces output.",question:"Which part of the computer performs most processing instructions?",options:["CPU","Monitor","Keyboard","Speaker"],answer:0},
    IT102:{teacher:"Mr. Han",title:"Programming Fundamentals",lesson:"A variable is a named storage location used by a program to hold a value.",question:"Which Python symbol is used for assignment?",options:["=","==","!=","<="],answer:0},
    GE101:{teacher:"Ms. Park",title:"Mathematics in the Modern World",lesson:"A percentage expresses a number as a part of 100.",question:"What is 25% of 200?",options:["25","40","50","75"],answer:2},
    IT103:{teacher:"Mr. Kim",title:"Computer Systems",lesson:"RAM is temporary working memory used by programs while a computer is running.",question:"What happens to typical RAM contents when power is turned off?",options:["They are retained forever","They are lost","They become files","They move to the monitor"],answer:1},
    GE102:{teacher:"Ms. Lim",title:"Purposive Communication",lesson:"Effective communication considers the audience, purpose, context and clarity of the message.",question:"What should you identify first when preparing a message?",options:["The audience and purpose","The font color","The longest word","The page number"],answer:0},
    PE101:{teacher:"Coach Lee",title:"Physical Education",lesson:"A warm-up gradually prepares the body for physical activity.",question:"What is one main purpose of a warm-up?",options:["Prepare the body for activity","Replace all exercise","Avoid drinking water","Test maximum strength immediately"],answer:0}
  };
  function bindSchool(){
    document.querySelectorAll("[data-start-class]").forEach(b=>b.onclick=()=>launchClass(b.dataset.startClass));
  }
  function launchClass(code){
    const u=window.UniversitySystem, course=u?.courses?.find(c=>c.code===code), lesson=classLessons[code];
    const area=$("vw-class-session");
    if(!course||!lesson||!area)return;
    const room=(u.getSchedule?.()||[]).find(x=>x.courseCode===code)?.room||"Classroom";
    let classroom=null;
    if(window.ClassroomSystem){
      classroom=window.ClassroomSystem.getClassrooms().find(c=>c.name===course.name)||window.ClassroomSystem.createClassroom({name:course.name,room,teacher:lesson.teacher,subject:course.name});
      if(classroom){
        window.ClassroomSystem.enterClassroom(classroom.id);
        if(!classroom.lessons.length)window.ClassroomSystem.addLesson(lesson.title,lesson.lesson);
        const classmates=(window.NPCSystem?.characters||[]).filter(npc=>npc.profession==="Student").slice(0,5);
        classmates.forEach(npc=>window.ClassroomSystem.addStudent(npc.id));
      }
    }
    u.recordAttendance(code,"Present");
    area.innerHTML='<div class="vw-row"><h4>'+safe(lesson.title)+'</h4><p><b>'+safe(lesson.teacher)+'</b> · '+safe(room)+'</p><p>'+safe(lesson.lesson)+'</p><p><b>Quick knowledge check</b><br>'+safe(lesson.question)+'</p>'+lesson.options.map((o,i)=>'<label style="display:block;margin:7px 0"><input type="radio" name="vw-quiz-'+safe(code)+'" value="'+i+'"> '+safe(o)+'</label>').join("")+'<button id="vw-submit-quiz">Submit answer</button><p id="vw-quiz-result">Attendance recorded. Complete the question to receive a score.</p></div>';
    $("vw-submit-quiz").onclick=()=>{
      const selected=area.querySelector('input[name="vw-quiz-'+code+'"]:checked');
      const result=$("vw-quiz-result");
      if(!selected){result.textContent="Choose an answer first.";return;}
      const correct=Number(selected.value)===lesson.answer;
      const score=correct?100:0;
      u.addGrade(code,"Class knowledge check",score,100);
      if(window.ClassroomSystem?.getCurrentClass?.())window.ClassroomSystem.leaveClassroom();
      result.textContent=correct?"Correct! You earned 100% for this knowledge check.":"Not quite. Review the lesson and try again in a future class. Score: 0%.";
      $("vw-submit-quiz").disabled=true;
    };
  }
  function setupSchool(){
    const u=window.UniversitySystem;
    if(!u||u.courses.length)return;
    const courses=[
      ["Introduction to Computing","IT101","MON","08:00","09:30","Room 201"],
      ["Programming Fundamentals","IT102","MON","10:00","11:30","Computer Lab 1"],
      ["Mathematics in the Modern World","GE101","TUE","08:00","09:30","Room 204"],
      ["Computer Systems","IT103","WED","09:00","10:30","Computer Lab 2"],
      ["Purposive Communication","GE102","THU","10:00","11:30","Room 202"],
      ["Physical Education","PE101","FRI","13:00","14:30","Sports Hall"]
    ];
    courses.forEach(([name,code,day,start,end,room])=>{u.addCourse(name,code,3);u.setSchedule(code,day,start,end,room);});
  }
  function phoneHTML(){
    const apps=window.PhoneSystem?.getApps?.()||[];
    return '<p>Your in-game phone and apps.</p>'+apps.map(a=>'<div class="vw-row"><button data-app="'+safe(a.id)+'">'+safe(a.icon)+' '+safe(a.name)+'</button></div>').join("")+'<p id="vw-phone-result">Choose an app to open it.</p>';
  }
  function settingsHTML(){
    const s=window.SettingsSystem?.getAll?.()||{};
    return '<p>Changes are saved on this device.</p><label>Graphics <select id="vw-quality"><option>Low</option><option>Medium</option><option>High</option><option>Ultra</option></select></label><br><label>Camera <select id="vw-camera"><option>Third Person</option><option>First Person</option></select></label><br><label>Music <input id="vw-music" type="checkbox"></label><label>Sound <input id="vw-sound" type="checkbox"></label><br><label>Auto-save <input id="vw-autosave" type="checkbox"></label><br><label>Music volume <input id="vw-music-volume" type="range" min="0" max="100"></label><br><label>Sound volume <input id="vw-sound-volume" type="range" min="0" max="100"></label><br><button id="vw-reset">Reset settings</button><p id="vw-settings-note">Settings apply where supported by the current build.</p>';
  }
  function bindSettings(){
    const s=window.SettingsSystem;
    if(!s)return;
    $("vw-quality").value=s.get("graphicsQuality")||"High";
    $("vw-camera").value=s.get("cameraMode")||"Third Person";
    $("vw-music").checked=!!s.get("musicEnabled");$("vw-sound").checked=!!s.get("soundEnabled");$("vw-autosave").checked=!!s.get("autoSave");$("vw-music-volume").value=s.get("musicVolume")??70;$("vw-sound-volume").value=s.get("soundVolume")??80;
    $("vw-quality").onchange=e=>{s.set("graphicsQuality",e.target.value);if(window.renderer)window.renderer.setPixelRatio(Math.min(devicePixelRatio,e.target.value==="Low"?1:e.target.value==="Medium"?1.35:2));};
    $("vw-camera").onchange=e=>{s.set("cameraMode",e.target.value);window.dispatchEvent(new CustomEvent("veylora:camera-mode",{detail:e.target.value}));};
    $("vw-music").onchange=e=>s.set("musicEnabled",e.target.checked);
    $("vw-sound").onchange=e=>s.set("soundEnabled",e.target.checked);
    $("vw-autosave").onchange=e=>s.set("autoSave",e.target.checked);
    $("vw-music-volume").oninput=e=>{s.set("musicVolume",Number(e.target.value));window.AudioSystem?.setMusicVolume?.(Number(e.target.value)/100);};
    $("vw-sound-volume").oninput=e=>{s.set("soundVolume",Number(e.target.value));window.AudioSystem?.setEffectsVolume?.(Number(e.target.value)/100);};
    window.AudioSystem?.setMusic?.(!!s.get("musicEnabled"));window.AudioSystem?.setEffects?.(!!s.get("soundEnabled"));
    $("vw-music").onchange=e=>{s.set("musicEnabled",e.target.checked);window.AudioSystem?.setMusic?.(e.target.checked);if(e.target.checked)window.AudioSystem?.startMusic?.();else window.AudioSystem?.stopMusic?.();};
    $("vw-sound").onchange=e=>{s.set("soundEnabled",e.target.checked);window.AudioSystem?.setEffects?.(e.target.checked);};
    $("vw-reset").onclick=()=>{s.reset();open("settings");};
  }
  function bindPhone(){
    document.querySelectorAll("[data-app]").forEach(b=>b.onclick=()=>{
      const result=window.PhoneSystem?.openApp?.(b.dataset.app);
      const out=$("vw-phone-result");
      if(out)out.textContent=result?.opened?result.app.name+" opened.":"This app is not available yet.";
      if(b.dataset.app==="settings")open("settings");
      if(b.dataset.app==="shop")open("store");
      if(b.dataset.app==="property")open("store");
    });
  }
  function storeHTML(){
    const cars=window.VehicleSystem?.getDealership?.()||[];
    const homes=window.HousingSystem?.getProperties?.()||[];
    const stores=window.ShoppingSystem?.getStores?.()||[];
    const catalog=stores.map(store=>'<h4>'+safe(store.name)+'</h4>'+store.products.map(product=>'<div class="vw-row"><b>'+safe(product.name)+'</b> · '+money(product.price)+' <button data-buy-store="'+safe(store.id)+'" data-buy-product="'+safe(product.id)+'">Buy</button></div>').join("")).join("");
    const items=[...cars.map(x=>({name:x.name,type:x.type,price:x.price})),...homes.map(x=>({name:x.name,type:x.type,price:x.price}))];
    return '<p><b>MyBank balance:</b> '+money(window.BankSystem?.getAccount?.("PLAYER")?.balance||0)+'</p><h4>Shops</h4>'+catalog+'<h4>Vehicles & Properties catalogue</h4>'+items.map(x=>'<div class="vw-row"><b>'+safe(x.name)+'</b> · '+safe(x.type)+'<br>'+money(x.price)+'</div>').join("");
  }
  function bindStore(){
    document.querySelectorAll("[data-buy-store]").forEach(b=>b.onclick=()=>{
      const storeId=b.dataset.buyStore,productId=b.dataset.buyProduct;
      const added=window.ShoppingSystem?.addToCart?.("PLAYER",storeId,productId,1);
      if(!added){window.VeyloraShowMessage?.("Could not add this item to your cart.");return;}
      const result=window.ShoppingSystem.checkout("PLAYER",storeId);
      window.VeyloraShowMessage?.(result.success?"Purchased successfully! Remaining balance: "+money(result.remainingBalance):result.message);
      open("store");
    });
  }
  function openPlace(placeName){
    ensureUI();
    const name=String(placeName||"Campus");
    const lower=name.toLowerCase();
    let actions=[];
    if(/cafeteria|cafe|mart/.test(lower)) actions=[["Eat a meal",()=>window.NeedsSystem?.eat?.()],["Take a break",()=>window.NeedsSystem?.haveFun?.(8)]];
    else if(/library|lab|university|arts|student services/.test(lower)) actions=[["Study",()=>window.NeedsSystem?.study?.(8)],["Work on assignment",()=>window.NeedsSystem?.study?.(12)]];
    else if(/sports|pool/.test(lower)) actions=[["Exercise",()=>window.NeedsSystem?.exercise?.(8)],["Relax and have fun",()=>window.NeedsSystem?.haveFun?.(12)]];
    else if(/cinema|arcade|garden|plaza/.test(lower)) actions=[["Spend free time",()=>window.NeedsSystem?.haveFun?.(15)],["Socialize",()=>window.NeedsSystem?.socialize?.(10)]];
    else if(/health/.test(lower)) actions=[["Rest and recover",()=>window.NeedsSystem?.increase?.("health",12)],["Take a quiet break",()=>window.NeedsSystem?.increase?.("happiness",8)]];
    else if(/dorm|apartment/.test(lower)) actions=[["Rest",()=>window.NeedsSystem?.increase?.("energy",15)],["Freshen up",()=>window.NeedsSystem?.shower?.()]];
    else if(/mall|books|shop/.test(lower)) actions=[["Browse Store",()=>open("store")],["Window shopping",()=>window.NeedsSystem?.haveFun?.(5)]];
    else actions=[["Take a break",()=>window.NeedsSystem?.haveFun?.(5)]];
    const panel=$("vw-panel");panel.style.display="block";opened=true;
    panel.innerHTML='<button class="vw-close" id="vw-close">✕</button><h3>'+safe(name)+'</h3><p>Choose an activity at this location.</p>'+actions.map((a,i)=>'<button data-place-action="'+i+'">'+safe(a[0])+'</button>').join("")+'<p id="vw-place-result"></p>';
    $("vw-close").onclick=close;
    panel.querySelectorAll("[data-place-action]").forEach(b=>b.onclick=()=>{
      const action=actions[Number(b.dataset.placeAction)];
      if(action)action[1]();
      if(window.TimeSystem)window.TimeSystem.advance(15);
      const out=$("vw-place-result");if(out)out.textContent=action[0]+" completed.";
    });
  }

  function talk(){
    if(!nearbyNPC){window.VeyloraShowMessage?.("Move closer to a visible student to talk.");return;}
    const npc=nearbyNPC.data;
    if(!npc){window.VeyloraShowMessage?.("This character is visible, but dialogue data is not connected yet.");return;}
    const start=window.DialogueSystem?.start?.(npc.id);
    if(!start){window.VeyloraShowMessage?.("Conversation unavailable.");return;}
    const panel=$("vw-panel");panel.style.display="block";
    panel.innerHTML='<button class="vw-close" id="vw-close">✕</button><h3>'+safe(start.npcName)+'</h3><p>'+safe(start.greeting)+'</p>'+((window.DialogueSystem.getOptions())||[]).map(o=>'<button data-dialogue="'+safe(o.id)+'">'+safe(o.label)+'</button>').join("")+'<p id="vw-dialogue-response"></p>';
    $("vw-close").onclick=close;
    panel.querySelectorAll("[data-dialogue]").forEach(b=>b.onclick=()=>{
      const c=window.DialogueSystem.choose(b.dataset.dialogue);
      const out=$("vw-dialogue-response");if(out&&c)out.textContent=c.npcResponse;
    });
  }
  function toggleFollow(){
    const button=$("vw-follow");
    if(followNPC){const oldName=followNPC.data?.name||"Student";followNPC=null;if(button){button.classList.remove("active");button.textContent="FOLLOW";}window.VeyloraShowMessage?.(oldName+" stopped following you.");return;}
    if(!nearbyNPC){window.VeyloraShowMessage?.("Move closer to a visible student first.");return;}
    followNPC=nearbyNPC;if(button){button.classList.add("active");button.textContent="STOP";}window.VeyloraShowMessage?.(nearbyNPC.data?.name+" is following you.");
  }
  function kick(){
    if(!player){return;}
    player.userData.kickUntil=performance.now()+550;
    window.VeyloraShowMessage?.("Kick action!");
  }
  function setNearbyNPC(npc){nearbyNPC=npc;const b=$("vw-talk");if(b)b.textContent=npc?"💬 Talk: "+npc.data.name:"💬 Talk";const f=$("vw-follow");if(f&&!followNPC)f.textContent=npc?"FOLLOW":"FOLLOW";}
  function tick(){
    if(!window.TimeSystem)return;
    const t=window.TimeSystem;
    const d=t.getDate();
    const c=$("vw-clock");
    if(c)c.textContent=d.weekday.slice(0,3).toUpperCase()+" · "+t.getFormattedTime()+" · "+t.getPeriod().toUpperCase();
    if(player&&lastPosition){const dist=player.position.distanceTo(lastPosition);if(dist>0.001){distanceTravelled+=dist;steps=Math.floor(distanceTravelled/0.7);}}
    if(player){lastPosition=player.position.clone();}
    if(followNPC&&player&&followNPC.group){const g=followNPC.group;const dx=player.position.x-g.position.x,dz=player.position.z-g.position.z;const len=Math.hypot(dx,dz);if(len>2.2){g.position.x+=dx/len*0.035;g.position.z+=dz/len*0.035;g.rotation.y=Math.atan2(dx,dz);}}

  }
  function init(p, gender){
    ensureUI();player=p;startedAt=Date.now();lastPosition=p?.position?.clone?.()||null;
    const status=$("vw-character-status");if(status){status.style.display="block";status.textContent="Loading your 3D character…";}
    const checkReady=()=>{if(!status)return;if(player?.userData?.ready){status.textContent="3D character ready";setTimeout(()=>{if(status)status.style.display="none";},2200);}else if(gameActive()){status.textContent="Loading 3D character…";setTimeout(checkReady,900);}};
    setTimeout(checkReady,900);
    if(window.AudioSystem){window.AudioSystem.unlock().then(()=>{const cfg=window.SettingsSystem?.getAll?.()||{};window.AudioSystem.setMusic(cfg.musicEnabled!==false);window.AudioSystem.setEffects(cfg.soundEnabled!==false);window.AudioSystem.setMusicVolume((cfg.musicVolume??70)/100);window.AudioSystem.setEffectsVolume((cfg.soundVolume??80)/100);if(cfg.musicEnabled!==false)window.AudioSystem.startMusic();});}
    if(window.UniversitySystem && window.UniversitySystem.student.status!=="Enrolled"){
      window.UniversitySystem.enroll("New Student","Information Technology");
    }
    setupSchool();
    if(window.BankSystem && !window.BankSystem.getAccount("PLAYER")){
      window.BankSystem.createAccount("PLAYER",3000);
    }
    if(window.DormitorySystem && window.DormitorySystem.rooms.length===0){
      const room=window.DormitorySystem.createRoom({building:gender==="male"?"male":"female",roomNumber:"204"});
      window.DormitorySystem.assignResident(room.id,{id:"PLAYER",name:"New Student",role:"Player"});
      const roommates=[
        {id:"ROOMMATE_HANA",name:"Hana",role:"Roommate",personality:"Friendly",decor:["Pastel flowers","Photo wall"]},
        {id:"ROOMMATE_YUNA",name:"Yuna",role:"Roommate",personality:"Studious",decor:["Bookshelf","Study lamp"]},
        {id:"ROOMMATE_SOFIA",name:"Sofia",role:"Roommate",personality:"Energetic",decor:["Plushies","Colorful cushions"]}
      ];
      roommates.forEach(r=>window.DormitorySystem.assignResident(room.id,r));
      window.VeyloraRoommates=roommates;
    }
  }
  function gameActive(){return !!document.getElementById("hud")&&document.getElementById("hud").style.display!=="none";}
  window.VeyloraUI={init,open,close,tick,setNearbyNPC,openPlace,getFollowTarget:()=>followNPC,statsHTML};
  window.VeyloraShowMessage=(m)=>{const el=$("message");if(el){el.textContent=m;el.style.display="block";setTimeout(()=>el.style.display="none",2500);}};
})();