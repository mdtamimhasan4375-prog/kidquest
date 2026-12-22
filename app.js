"use strict";
/* KidQuest Learning — front-end app. All state lives in this browser (localStorage).
   Passwords are never stored in plain text and never leave the device:
   only a salted hash is kept. */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const store={get(k,d){try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(e){return d}},
 set(k,v){localStorage.setItem(k,JSON.stringify(v))}};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const taka=n=>"৳"+Number(n).toLocaleString("en-IN");
function toast(msg,type="ok"){let box=$("#toasts");if(!box){box=document.createElement("div");box.id="toasts";document.body.appendChild(box)}
 const t=document.createElement("div");t.className="toast "+type;t.textContent=msg;box.appendChild(t);setTimeout(()=>t.remove(),4200)}
function hashPw(pw,salt){let h1=0x811c9dc5,h2=5381;const s=salt+"::"+pw;
 for(let r=0;r<1200;r++){for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);h1^=c;h1=Math.imul(h1,0x01000193);h2=((h2<<5)+h2+c)|0}}
 return (h1>>>0).toString(16).padStart(8,"0")+(h2>>>0).toString(16).padStart(8,"0")}
const uid=p=>p+"-"+Date.now().toString(36).toUpperCase()+"-"+Math.random().toString(36).slice(2,7).toUpperCase();

/* ---------- data ---------- */
const SUBJECT_COLORS={Math:"#ff6b5e",English:"#0fb5a8",Bangla:"#ff5da2",Science:"#3ecf6f",Coding:"#7c5cff",Art:"#f5a623",Geography:"#3e8bff",Music:"#c94f8e"};
const COURSES=[
{id:"math-heroes",title:"Math Heroes: Numbers & Beyond",subject:"Math",age:"7–9",price:799,rating:4.9,reviews:1284,lessons:48,weeks:12,img:"images/blocks.jpg",level:"Beginner",desc:"Addition, subtraction, times tables and clever word problems through treasure-hunt missions.",units:["Number Kingdom: place value to 10,000","Addition & subtraction quests","Times-table tournaments","Fractions with pizza parties","Word-problem detective lab"]},
{id:"little-counters",title:"Little Counters: First Numbers",subject:"Math",age:"4–6",price:499,rating:4.8,reviews:862,lessons:36,weeks:10,img:"images/classroom.jpg",level:"Starter",desc:"Counting, shapes, patterns and gentle sums with songs, stickers and story games.",units:["Count to 100 with animal friends","Shapes all around us","Bigger, smaller, same","First adding with fingers & blocks","Pattern parades"]},
{id:"math-masters",title:"Math Masters: Algebra Adventure",subject:"Math",age:"10–12",price:999,rating:4.9,reviews:743,lessons:54,weeks:14,img:"images/idea.jpg",level:"Advanced",desc:"Fractions, decimals, percentages and a first taste of algebra, built for PSC/JSC confidence.",units:["Fractions & decimals deep dive","Percentages in real shops","Geometry: angles & area","Intro to algebra & equations","Olympiad-style challenge set"]},
{id:"english-story",title:"English Story Explorers",subject:"English",age:"7–9",price:749,rating:4.8,reviews:1105,lessons:44,weeks:12,img:"images/reading.jpg",level:"Beginner",desc:"Phonics, vocabulary and joyful reading with illustrated stories and speaking practice.",units:["Phonics sounds & blends","My first 300 words","Story reading club","Speaking: introduce yourself","Writing sentences that shine"]},
{id:"english-speakers",title:"Young English Speakers",subject:"English",age:"10–12",price:899,rating:4.7,reviews:654,lessons:40,weeks:10,img:"images/online.jpg",level:"Intermediate",desc:"Conversation, grammar and presentation skills so children speak English with confidence.",units:["Everyday conversation drills","Grammar without tears","Storytelling & show-and-tell","Debate club juniors","Presentation project"]},
{id:"bangla-bornomala",title:"বর্ণমালা বন্ধু: Bangla Letters & Rhymes",subject:"Bangla",age:"4–6",price:499,rating:4.9,reviews:932,lessons:38,weeks:10,img:"images/siblings.jpg",level:"Starter",desc:"স্বরবর্ণ, ব্যঞ্জনবর্ণ, ছড়া আর গল্প — Bangla letters learned through rhymes children love.",units:["স্বরবর্ণ গান","ব্যঞ্জনবর্ণ খেলা","ছড়া ও কবিতা","যুক্তাক্ষর পরিচিতি","নিজের নাম লেখা"]},
{id:"bangla-sahitya",title:"Bangla Sahitya Junior",subject:"Bangla",age:"10–12",price:699,rating:4.8,reviews:421,lessons:36,weeks:10,img:"images/parent-read.jpg",level:"Intermediate",desc:"গল্প, কবিতা, ব্যাকরণ ও রচনা — school Bangla made warm, clear and marks-friendly.",units:["গল্প পাঠ ও বোধ","কবিতা আবৃত্তি","ব্যাকরণ: সন্ধি ও সমাস","অনুচ্ছেদ ও রচনা লেখা","পরীক্ষা প্রস্তুতি"]},
{id:"science-lab",title:"Curious Science Lab",subject:"Science",age:"7–9",price:849,rating:4.9,reviews:987,lessons:42,weeks:12,img:"images/stem.jpg",level:"Beginner",desc:"Safe home experiments, plants, weather and the human body — ask why, then test it.",units:["Plants & how they grow","Water, air & weather","Our amazing body","Magnets & simple machines","Home experiment showcase"]},
{id:"coding-kids",title:"Code Quest: Scratch to Python",subject:"Coding",age:"10–12",price:1299,rating:5.0,reviews:1518,lessons:56,weeks:16,img:"images/stem.jpg",level:"Intermediate",desc:"Build games in Scratch, then step into real Python with projects children show off.",units:["Scratch game studio","Loops, variables & logic","Animation & storytelling in code","First Python programs","Final game launch day"]},
{id:"art-studio",title:"Rainbow Art Studio",subject:"Art",age:"4–6",price:549,rating:4.8,reviews:588,lessons:32,weeks:8,img:"images/classroom.jpg",level:"Starter",desc:"Drawing, colour mixing, paper craft and clay — a fridge-door gallery every week.",units:["Lines, shapes & colours","Animals step by step","Paper craft & collage","Clay friends","Family art exhibition"]},
{id:"geo-explorers",title:"Geography Explorers: Bangladesh & the World",subject:"Geography",age:"7–9",price:699,rating:4.7,reviews:476,lessons:34,weeks:10,img:"images/globe.jpg",level:"Beginner",desc:"Maps, rivers of Bangladesh, continents and capitals on a globe-trotting quest.",units:["Reading maps & directions","Rivers & districts of Bangladesh","Continents & oceans","Countries & capitals","My dream journey project"]},
{id:"music-makers",title:"Music Makers: Rhythm & Song",subject:"Music",age:"7–9",price:799,rating:4.8,reviews:512,lessons:36,weeks:10,img:"images/hero.jpg",level:"Beginner",desc:"Rhythm, melody, harmonium basics and beloved Bangla children's songs.",units:["Beat & rhythm games","Sa Re Ga Ma foundations","Harmonium first notes","Bangla children's songs","Little concert performance"]}];
const TEACHERS=[
{id:"farhana",name:"Farhana Rahman",subject:"Math",rating:4.9,lessons:3200,exp:"8 years",color:"#ff6b5e",bio:"Former primary-school maths lead from Dhaka. Turns times tables into tournaments children beg to replay."},
{id:"tanvir",name:"Tanvir Ahmed",subject:"Coding",rating:5.0,lessons:4100,exp:"6 years",color:"#7c5cff",bio:"Software engineer and Scratch mentor. His students have published 900+ games of their own."},
{id:"sharmin",name:"Sharmin Akter",subject:"English",rating:4.8,lessons:2800,exp:"9 years",color:"#0fb5a8",bio:"CELTA-trained English teacher from Chattogram. Gentle speaking practice from the very first class."},
{id:"arif",name:"Arif Chowdhury",subject:"Science",rating:4.9,lessons:2400,exp:"7 years",color:"#3ecf6f",bio:"Science communicator who runs kitchen-table experiments families can repeat safely at home."},
{id:"nusrat",name:"Nusrat Jahan",subject:"Bangla",rating:4.9,lessons:3600,exp:"11 years",color:"#ff5da2",bio:"Bangla literature graduate and rhyme enthusiast. Children leave her class reciting with a smile."},
{id:"ripon",name:"Ripon Das",subject:"Art & Music",rating:4.8,lessons:1900,exp:"10 years",color:"#f5a623",bio:"Charukala-trained artist and harmonium teacher. Every term ends with a family showcase."}];
const PLANS=[
{id:"explorer",name:"Explorer",monthly:499,yearly:399,blurb:"One subject world, full quest map",features:["1 subject course of your choice","Full quest map & badges","Weekly progress report for parents","Works on phone, tablet & computer","Cancel anytime"]},
{id:"champion",name:"Champion",monthly:999,yearly:799,blurb:"Our most loved plan for school success",features:["Up to 4 subject courses","Live group classes twice a week","Full quest map, badges & daily challenge","Parent dashboard with goals & screen-time","Monthly teacher feedback call","Cancel anytime"]},
{id:"legend",name:"Legend",monthly:1499,yearly:1199,blurb:"Everything, plus 1-to-1 attention",features:["All 12 courses unlocked","Weekly 1-to-1 class with a teacher","Live group classes unlimited","Parent dashboard + printable reports","Priority support on WhatsApp & phone","Cancel anytime"]}];
const QUESTIONS=[
{s:"Math",q:"What is 7 × 8?",o:["54","56","63","48"],a:1},{s:"Math",q:"What is 125 + 375?",o:["450","490","500","525"],a:2},
{s:"Math",q:"Half of 96 is…",o:["42","46","48","52"],a:2},{s:"Math",q:"Which number comes next? 3, 6, 12, 24, …",o:["30","36","48","28"],a:2},
{s:"Math",q:"A pizza is cut into 8 slices. You eat 3. What fraction is left?",o:["3/8","5/8","1/2","8/5"],a:1},
{s:"Math",q:"What is 15% of 200?",o:["20","25","30","35"],a:2},
{s:"English",q:"Choose the correct sentence.",o:["She go to school.","She goes to school.","She going school.","She gone to school."],a:1},
{s:"English",q:"What is the opposite of 'brave'?",o:["Bold","Cowardly","Strong","Happy"],a:1},
{s:"English",q:"Which word is a noun?",o:["Quickly","Run","Dhaka","Beautiful"],a:2},
{s:"English",q:"Past tense of 'teach' is…",o:["Teached","Taught","Teaching","Teaches"],a:1},
{s:"English",q:"'The cat is ___ the table.' (under it)",o:["on","under","between","beside"],a:1},
{s:"Science",q:"Which planet is called the Red Planet?",o:["Venus","Jupiter","Mars","Saturn"],a:2},
{s:"Science",q:"Plants make food using sunlight. This is called…",o:["Respiration","Photosynthesis","Evaporation","Digestion"],a:1},
{s:"Science",q:"Water boils at what temperature?",o:["80°C","90°C","100°C","120°C"],a:2},
{s:"Science",q:"Which of these is a mammal?",o:["Shark","Dolphin","Penguin","Frog"],a:1},
{s:"Science",q:"What force pulls objects toward Earth?",o:["Magnetism","Friction","Gravity","Electricity"],a:2},
{s:"Bangla",q:"'আমি স্কুলে যাই' — এখানে ক্রিয়া কোনটি?",o:["আমি","স্কুলে","যাই","কোনোটিই নয়"],a:2},
{s:"Bangla",q:"বাংলা স্বরবর্ণ কয়টি?",o:["১০টি","১১টি","১২টি","৩৯টি"],a:1},
{s:"Bangla",q:"'সূর্য' শব্দের সমার্থক শব্দ কোনটি?",o:["চাঁদ","রবি","তারা","মেঘ"],a:1},
{s:"Bangla",q:"জাতীয় কবি কাজী নজরুল ইসলামের জন্ম কোথায়?",o:["ঢাকা","চুরুলিয়া","কুমিল্লা","খুলনা"],a:1},
{s:"Geography",q:"What is the longest river in Bangladesh?",o:["Padma","Jamuna","Meghna","Surma"],a:2},
{s:"Geography",q:"Which is the largest ocean on Earth?",o:["Atlantic","Indian","Arctic","Pacific"],a:3},
{s:"Geography",q:"Sundarbans is famous for which animal?",o:["Elephant","Royal Bengal Tiger","Panda","Kangaroo"],a:1},
{s:"Coding",q:"In coding, repeating steps again and again is called a…",o:["Variable","Loop","Bug","Pixel"],a:1},
{s:"Coding",q:"What does a computer 'bug' mean?",o:["An insect","A mistake in code","A fast program","A keyboard"],a:1}];
const NODES=[
{name:"Counting Cove",icon:"🐚",color:"#0fb5a8",subject:"Math"},{name:"Letter Lagoon",icon:"🔤",color:"#ff5da2",subject:"Bangla"},
{name:"Story Bridge",icon:"🌉",color:"#ff6b5e",subject:"English"},{name:"Volcano Lab",icon:"🌋",color:"#f5a623",subject:"Science"},
{name:"Times-Table Tower",icon:"🗼",color:"#7c5cff",subject:"Math"},{name:"River Delta Run",icon:"🚣",color:"#3e8bff",subject:"Geography"},
{name:"Rhyme Rainforest",icon:"🌴",color:"#3ecf6f",subject:"Bangla"},{name:"Robot Ridge",icon:"🤖",color:"#c94f8e",subject:"Coding"},
{name:"Grammar Galaxy",icon:"🚀",color:"#5a3fd6",subject:"English"},{name:"Champion Castle",icon:"🏰",color:"#e8a400",subject:"Mixed"}];
const BADGES=[
{id:"first",icon:"🌱",name:"First Steps",desc:"Finish your first quest node",test:q=>q.done.length>=1},
{id:"explorer",icon:"🧭",name:"Explorer",desc:"Finish 3 quest nodes",test:q=>q.done.length>=3},
{id:"star50",icon:"⭐",name:"Star Collector",desc:"Earn 50 stars",test:q=>q.stars>=50},
{id:"half",icon:"🗺️",name:"Halfway Hero",desc:"Finish 5 quest nodes",test:q=>q.done.length>=5},
{id:"xp500",icon:"⚡",name:"XP Machine",desc:"Earn 500 XP",test:q=>q.xp>=500},
{id:"champion",icon:"🏆",name:"Quest Champion",desc:"Finish all 10 quest nodes",test:q=>q.done.length>=10},
{id:"daily",icon:"☀️",name:"Daily Challenger",desc:"Complete a daily challenge",test:q=>q.dailyDone>=1},
{id:"enrolled",icon:"🎒",name:"Course Adventurer",desc:"Enrol in a course",test:()=>store.get("kq_enrolled",[]).length>=1}];
const FAQS=[
{q:"What ages is KidQuest Learning for?",a:"Children aged 4 to 12. Every course is labelled by age band (4–6, 7–9, 10–12) and follows the Bangladesh school curriculum, with extra quest games on top."},
{q:"How do live classes work?",a:"Champion and Legend plans include live group classes with our teachers. You join from any phone, tablet or computer — no app install needed. Class times are shown in Bangladesh time (GMT+6)."},
{q:"Can I pay with bKash or Nagad?",a:"Yes. At checkout you can pay by bKash, Nagad or card. Choose your method, send the payment, and enter the Transaction ID so we can activate your plan quickly."},
{q:"Is there a free trial class?",a:"Yes — every family can book one free trial class with any teacher from the Teachers page. No payment details are asked for a trial."},
{q:"How do parents track progress?",a:"The Parent Dashboard shows subject progress, weekly activity, stars, badges and quest progress for each child. You can also set screen-time and weekly goals, and print a progress summary."},
{q:"Can two children share one account?",a:"Yes. Add each child as a profile in the Parent Dashboard. Progress, stars and badges are tracked separately for every child."},
{q:"What if my child finds a course too hard or too easy?",a:"Tell us within the first 14 days and we will move your child to a better-fitting course or level at no extra cost."},
{q:"Can I cancel anytime?",a:"Yes. Plans renew monthly or yearly and you can cancel from your dashboard at any time. Your child keeps access until the end of the paid period."},
{q:"Is my child's data safe?",a:"Accounts are for parents. We never ask children for personal details, there are no public chats or ads, and progress data stays under the parent account. See the safety section on the Parents page."},
{q:"Do you offer Bangla-medium support?",a:"Yes. Bangla courses, parent support and teacher feedback are available in Bangla and English — whichever your family prefers."}];

/* ---------- auth ---------- */
const users=()=>store.get("kq_users",[]);
const session=()=>store.get("kq_session",null);
const currentUser=()=>{const s=session();return s?users().find(u=>u.email===s.email)||null:null};
function questState(){return store.get("kq_quest",{done:[],stars:0,xp:0,dailyDone:0,lastDaily:"",streak:0,lastPlay:""})}
function saveQuest(q){store.set("kq_quest",q)}
function touchStreak(q){const today=new Date().toDateString();if(q.lastPlay===today)return;
 const y=new Date(Date.now()-864e5).toDateString();q.streak=q.lastPlay===y?q.streak+1:1;q.lastPlay=today}

/* ---------- chrome ---------- */
function applyTheme(){document.documentElement.dataset.theme=store.get("kq_theme","light")}
function renderChrome(){
 applyTheme();
 const page=location.pathname.split("/").pop()||"index.html";
 const links=[["index.html","Home"],["courses.html","Courses"],["quest.html","Quest Map"],["teachers.html","Teachers"],["parents.html","Parents"],["pricing.html","Pricing"]];
 const u=currentUser();
 const head=$("#site-header");if(head)head.innerHTML=`<div class="wrap nav">
  <a class="logo" href="index.html"><span class="mark">🧭</span>Kid<em>Quest</em>&nbsp;Learning</a>
  <nav>${links.map(([h,t])=>`<a href="${h}" class="${page===h?"active":""}">${t}</a>`).join("")}</nav>
  <button class="iconbtn" id="themeBtn" title="Toggle dark / light theme" aria-label="Toggle theme">${store.get("kq_theme","light")==="dark"?"☀️":"🌙"}</button>
  ${u?`<span class="accountchip">👋 ${esc(u.name.split(" ")[0])}<a class="btn small teal" href="dashboard.html">Dashboard</a><button id="logoutBtn">Log out</button></span>`
     :`<a class="btn small ghost" href="login.html">Log in</a><a class="btn small" href="signup.html">Start free trial</a>`}
 </div>`;
 const foot=$("#site-footer");if(foot)foot.innerHTML=`<div class="wrap"><div class="footgrid">
  <div><a class="logo" href="index.html" style="color:#fff"><span class="mark">🧭</span>Kid<em>Quest</em>&nbsp;Learning</a>
  <p style="color:#c6cbf5">Bangladesh's quest-style learning platform for ages 4–12. Real teachers, joyful missions, and parents who can see every star earned.</p>
  <p style="color:#c6cbf5">📍 House 12, Road 5, Dhanmondi, Dhaka 1205<br>📞 <a href="tel:+8801700000000" style="display:inline">+880 1700-000000</a><br>✉️ <a href="mailto:hello@kidquest.example" style="display:inline">hello@kidquest.example</a></p></div>
  <div><h3>Learn</h3><a href="courses.html">All courses</a><a href="quest.html">Quest map</a><a href="teachers.html">Our teachers</a><a href="pricing.html">Pricing & plans</a></div>
  <div><h3>Families</h3><a href="parents.html">Parent dashboard</a><a href="dashboard.html">My dashboard</a><a href="signup.html">Create account</a><a href="login.html">Log in</a></div>
  <div><h3>Company</h3><a href="about.html">About us</a><a href="contact.html">Contact</a><a href="faq.html">FAQ</a><a href="forgot.html">Forgot password</a></div>
 </div><div class="footbottom">© ${new Date().getFullYear()} KidQuest Learning, Dhaka, Bangladesh. Made with ❤️ for curious kids. Prices in Bangladeshi Taka (৳), VAT included.</div></div>`;
 const tb=$("#themeBtn");if(tb)tb.onclick=()=>{store.set("kq_theme",store.get("kq_theme","light")==="dark"?"light":"dark");renderChrome();toast("Theme saved for your next visit.")};
 const lb=$("#logoutBtn");if(lb)lb.onclick=()=>{localStorage.removeItem("kq_session");toast("Logged out. See you soon, explorer!");setTimeout(()=>location.href="index.html",500)};
}
/* ---------- modal ---------- */
function openModal(html){let b=$("#modalback");if(!b){b=document.createElement("div");b.id="modalback";b.className="modalback";document.body.appendChild(b)}
 b.innerHTML=`<div class="modal" role="dialog" aria-modal="true"><button class="iconbtn close" onclick="closeModal()" aria-label="Close">✕</button>${html}</div>`;
 b.classList.add("open");b.onclick=e=>{if(e.target===b)closeModal()}}
function closeModal(){const b=$("#modalback");if(b)b.classList.remove("open")}
window.closeModal=closeModal;

/* ---------- courses ---------- */
function courseCard(c){const favs=store.get("kq_favs",[]),enr=store.get("kq_enrolled",[]);
 return `<article class="card course"><div class="thumb"><img src="${c.img}" alt="${esc(c.title)}">
 <button class="fav ${favs.includes(c.id)?"on":""}" data-fav="${c.id}" title="Save to favourites" aria-label="Save to favourites">${favs.includes(c.id)?"♥":"♡"}</button></div>
 <div class="body"><div><span class="tag" style="background:${SUBJECT_COLORS[c.subject]}">${c.subject}</span>
 <span class="tag" style="background:var(--ink)">Ages ${c.age}</span></div>
 <h3>${esc(c.title)}</h3><p class="meta">${esc(c.desc)}</p>
 <p class="meta">⭐ ${c.rating} (${c.reviews.toLocaleString()} reviews) · ${c.lessons} lessons · ${c.weeks} weeks · ${c.level}</p>
 <p class="price">${taka(c.price)} <small>/ month</small></p>
 <div class="actions"><button class="btn small ghost" data-detail="${c.id}">View curriculum</button>
 <button class="btn small" data-enrol="${c.id}">${enr.includes(c.id)?"Enrolled ✓":"Enrol now"}</button></div></div></article>`}
function bindCourseButtons(root=document){
 $$("[data-fav]",root).forEach(b=>b.onclick=()=>{let f=store.get("kq_favs",[]);
  if(f.includes(b.dataset.fav)){f=f.filter(x=>x!==b.dataset.fav);toast("Removed from favourites.")}else{f.push(b.dataset.fav);toast("Saved to favourites ♥")}
  store.set("kq_favs",f);document.dispatchEvent(new CustomEvent("kq:rerender"))});
 $$("[data-detail]",root).forEach(b=>b.onclick=()=>{const c=COURSES.find(x=>x.id===b.dataset.detail);
  openModal(`<img src="${c.img}" alt="" style="border-radius:18px;height:200px;width:100%;object-fit:cover">
  <h2>${esc(c.title)}</h2><p class="meta">${c.subject} · Ages ${c.age} · ${c.level} · ⭐ ${c.rating} (${c.reviews.toLocaleString()} reviews)</p>
  <p>${esc(c.desc)}</p><h3>Curriculum — ${c.weeks} weeks, ${c.lessons} lessons</h3>
  <ol>${c.units.map(u=>`<li style="padding:6px 0"><b>${esc(u)}</b></li>`).join("")}</ol>
  <p class="price">${taka(c.price)} <small>/ month, or included in Champion & Legend plans</small></p>
  <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn" data-enrol="${c.id}">Enrol now</button>
  <a class="btn ghost" href="pricing.html">See plans</a></div>`);bindCourseButtons($("#modalback"))});
 $$("[data-enrol]",root).forEach(b=>b.onclick=()=>{let e=store.get("kq_enrolled",[]);
  if(e.includes(b.dataset.enrol)){toast("Already enrolled — find it in your dashboard.");return}
  e.push(b.dataset.enrol);store.set("kq_enrolled",e);
  const prog=store.get("kq_progress",{});if(!(b.dataset.enrol in prog))prog[b.dataset.enrol]=0;store.set("kq_progress",prog);
  closeModal();toast("🎉 Enrolled! Your quest begins in the dashboard.");document.dispatchEvent(new CustomEvent("kq:rerender"))});
}
function initCourses(){
 const grid=$("#courseGrid");if(!grid)return;
 const subjects=["All",...new Set(COURSES.map(c=>c.subject))];
 $("#subjectChips").innerHTML=subjects.map((s,i)=>`<button class="chip ${i===0?"on":""}" data-subj="${s}">${s}</button>`).join("");
 let subj="All";
 function render(){const q=($("#courseSearch").value||"").toLowerCase(),age=$("#ageFilter").value,sort=$("#sortBy").value,favOnly=$("#favOnly").checked;
  const favs=store.get("kq_favs",[]);
  let list=COURSES.filter(c=>(subj==="All"||c.subject===subj)&&(age==="All"||c.age===age)&&(!favOnly||favs.includes(c.id))
   &&(c.title+" "+c.subject+" "+c.desc).toLowerCase().includes(q));
  if(sort==="price-low")list.sort((a,b)=>a.price-b.price);if(sort==="price-high")list.sort((a,b)=>b.price-a.price);
  if(sort==="rating")list.sort((a,b)=>b.rating-a.rating);if(sort==="popular")list.sort((a,b)=>b.reviews-a.reviews);
  grid.innerHTML=list.length?list.map(courseCard).join(""):`<div class="empty" style="grid-column:1/-1">No courses match that search yet. Try a different subject or age band.</div>`;
  $("#courseCount").textContent=list.length+" of "+COURSES.length+" courses";
  bindCourseButtons(grid)}
 $$("#subjectChips .chip").forEach(ch=>ch.onclick=()=>{subj=ch.dataset.subj;$$("#subjectChips .chip").forEach(x=>x.classList.toggle("on",x===ch));render()});
 ["courseSearch","ageFilter","sortBy","favOnly"].forEach(id=>$("#"+id).addEventListener("input",render));
 document.addEventListener("kq:rerender",render);render();
}
function initFeatured(){const g=$("#featuredGrid");if(!g)return;
 g.innerHTML=[...COURSES].sort((a,b)=>b.reviews-a.reviews).slice(0,3).map(courseCard).join("");bindCourseButtons(g);
 if(!initFeatured._bound){initFeatured._bound=true;document.addEventListener("kq:rerender",initFeaturedOnce)}}
let _featDone=false;function initFeaturedOnce(){if(_featDone)return;_featDone=true;setTimeout(()=>_featDone=false,300);initFeatured()}

/* ---------- quest ---------- */
function initQuest(){const map=$("#questMap");if(!map)return;
 function render(){const q=questState();
  $("#questStats").innerHTML=`
   <div class="kpi"><b>⭐ ${q.stars}</b>Stars earned</div>
   <div class="kpi"><b>⚡ ${q.xp}</b>Total XP</div>
   <div class="kpi"><b>🔥 ${q.streak}</b>Day streak</div>
   <div class="kpi"><b>🏁 ${q.done.length}/10</b>Nodes complete</div>`;
  $("#questProgress").style.width=(q.done.length*10)+"%";
  $("#questProgressText").textContent=q.done.length===10?"Quest complete — Champion Castle is yours! 🏰":
   `Node ${Math.min(q.done.length+1,10)} of 10 unlocked. Finish it to open the next stop on the map.`;
  map.innerHTML=NODES.map((n,i)=>{const done=q.done.includes(i),unlocked=i===0||q.done.includes(i-1);
   return `<button class="qnode ${done?"done":unlocked?"":"locked"}" data-node="${i}" ${unlocked?"":"disabled"}>
    <span class="qball" style="background:${n.color}">${done?"✓":unlocked?n.icon:"🔒"}</span>
    <span class="qlabel"><b>${i+1}. ${n.name}</b><span>${n.subject} · ${done?"Complete — play again for practice stars":unlocked?"Tap to play: 3 questions":"Finish the previous node to unlock"}</span></span></button>`}).join("");
  $$("[data-node]",map).forEach(b=>b.onclick=()=>playNode(+b.dataset.node,render));
  $("#badgeWall").innerHTML=BADGES.map(bd=>{const got=bd.test(q);
   return `<div class="badge ${got?"":"locked"}"><div class="ic">${bd.icon}</div><b>${bd.name}</b><span>${bd.desc}${got?" · Earned ✓":""}</span></div>`}).join("");
  const today=new Date().toDateString(),doneToday=q.lastDaily===today;
  $("#dailyCard").innerHTML=`<h3>☀️ Daily Challenge</h3><p>One bonus question every day. Worth <b>15 stars + 30 XP</b>.</p>
   ${doneToday?`<p><b>Done for today ✓</b> Come back tomorrow for a fresh challenge.</p>`
             :`<button class="btn teal" id="dailyBtn">Play today's challenge</button>`}`;
  const db=$("#dailyBtn");if(db)db.onclick=()=>{const idx=(new Date().getDate()+new Date().getMonth()*31)%QUESTIONS.length;
   quizFlow([QUESTIONS[idx]],"Daily Challenge",res=>{const q2=questState();touchStreak(q2);
    if(res.correct===1){q2.stars+=15;q2.xp+=30;q2.dailyDone++;q2.lastDaily=today;saveQuest(q2);toast("☀️ Daily challenge complete: +15 stars, +30 XP!")}
    else toast("Not quite — the daily challenge resets tomorrow. You can do it!","err");render()})};
 }
 render();
}
function playNode(i,after){const n=NODES[i];
 let pool=QUESTIONS.filter(x=>x.s===n.subject);if(pool.length<3)pool=QUESTIONS;
 const picked=[...pool].sort(()=>Math.random()-.5).slice(0,3);
 quizFlow(picked,`${n.icon} ${n.name}`,res=>{const q=questState();touchStreak(q);
  const firstTime=!q.done.includes(i);
  const stars=res.correct*10,xp=res.correct*20;
  q.stars+=stars;q.xp+=xp;
  if(res.correct>=2&&firstTime)q.done.push(i);
  saveQuest(q);
  toast(res.correct>=2?(firstTime?`🎉 Node complete! +${stars} stars, +${xp} XP. Next node unlocked!`:`Great practice! +${stars} stars, +${xp} XP.`)
   :`You scored ${res.correct}/3. Score 2 or more to unlock the next node — try again!`,res.correct>=2?"ok":"err");
  after()})}
function quizFlow(questions,title,onDone){let idx=0,correct=0;
 function show(){const item=questions[idx];
  openModal(`<p class="eyebrow">${esc(title)}</p><h3>Question ${idx+1} of ${questions.length} · ${item.s}</h3>
   <p style="font-size:1.2rem;font-weight:800">${esc(item.q)}</p>
   ${item.o.map((o,j)=>`<button class="quizopt" data-opt="${j}">${"ABCD"[j]}. ${esc(o)}</button>`).join("")}
   <p class="hint">Score so far: ${correct} correct</p>`);
  $$("[data-opt]").forEach(b=>b.onclick=()=>{const pick=+b.dataset.opt;
   $$("[data-opt]").forEach(x=>{x.disabled=true;if(+x.dataset.opt===item.a)x.classList.add("right")});
   if(pick===item.a)correct++;else b.classList.add("wrong");
   setTimeout(()=>{idx++;if(idx<questions.length)show();else{closeModal();onDone({correct,total:questions.length})}},1100)})}
 show()}

/* ---------- children / parents ---------- */
function children(){let c=store.get("kq_children",null);
 if(!c){const u=currentUser();c=u&&u.childName?[{name:u.childName,age:u.childAge||8}]:[{name:"Ayan",age:8},{name:"Mira",age:6}];store.set("kq_children",c)}return c}
function initParents(){if(!$("#childList"))return;
 function renderChildren(){const list=children();
  $("#childList").innerHTML=list.length?list.map((c,i)=>`<div class="listrow"><span><b>🧒 ${esc(c.name)}</b> · age ${esc(c.age)}</span>
   <button class="btn small ghost" data-delchild="${i}">Remove</button></div>`).join("")
   :`<div class="empty">No child profiles yet — add your first explorer below.</div>`;
  $$("[data-delchild]").forEach(b=>b.onclick=()=>{const l=children();l.splice(+b.dataset.delchild,1);store.set("kq_children",l);renderChildren();toast("Child profile removed.")})}
 renderChildren();
 $("#addChildForm").addEventListener("submit",e=>{e.preventDefault();
  const name=$("#childName").value.trim(),age=+$("#childAge").value,err=$("#childErr");
  if(name.length<2){err.textContent="Please enter the child's name.";return}
  if(!(age>=4&&age<=12)){err.textContent="KidQuest is for ages 4 to 12.";return}
  err.textContent="";const l=children();l.push({name,age});store.set("kq_children",l);
  e.target.reset();renderChildren();toast(`🎒 ${name} added! Their quest profile is ready.`)});
 // subject progress from enrolled courses + quest
 const prog=store.get("kq_progress",{}),enr=store.get("kq_enrolled",[]);
 const bySubj={};Object.keys(SUBJECT_COLORS).forEach(s=>bySubj[s]=null);
 enr.forEach(id=>{const c=COURSES.find(x=>x.id===id);if(c)bySubj[c.subject]=Math.max(bySubj[c.subject]||0,prog[id]||0)});
 const q=questState();const questPct=q.done.length*10;
 const rows=Object.entries(bySubj).map(([s,v])=>{const pct=v===null?0:v;
  return `<div style="margin:12px 0"><div style="display:flex;justify-content:space-between;font-weight:800"><span>${s}</span><span>${v===null?"Not started":pct+"%"}</span></div>
  <div class="progressbar"><i style="width:${pct}%;background:${SUBJECT_COLORS[s]}"></i></div></div>`}).join("");
 $("#subjectProgress").innerHTML=rows+`<div style="margin:12px 0"><div style="display:flex;justify-content:space-between;font-weight:800"><span>Quest Map</span><span>${questPct}% · ⭐ ${q.stars} · ⚡ ${q.xp} XP</span></div><div class="progressbar"><i style="width:${questPct}%"></i></div></div>
 <p class="hint">Enrol in a course and play quest nodes — this panel updates from your family's real activity on this device. Use “Mark lesson done” in the dashboard to move course progress.</p>`;
 // weekly activity bars (activity minutes stored; seeded from quest activity if empty)
 let week=store.get("kq_week",null);
 if(!week){week=[25,40,15,55,35,70,45];store.set("kq_week",week)}
 const days=["Sat","Sun","Mon","Tue","Wed","Thu","Fri"],max=Math.max(...week,60);
 $("#weekChart").innerHTML=week.map((m,i)=>`<div class="bar"><b>${m}m</b><i style="height:${Math.round(m/max*120)}px"></i><span>${days[i]}</span></div>`).join("");
 // settings
 const s=store.get("kq_settings",{screen:60,goal:5,report:"weekly"});
 $("#screenTime").value=s.screen;$("#weeklyGoal").value=s.goal;$("#reportFreq").value=s.report;
 $("#settingsForm").addEventListener("submit",e=>{e.preventDefault();
  store.set("kq_settings",{screen:+$("#screenTime").value,goal:+$("#weeklyGoal").value,report:$("#reportFreq").value});
  toast("✅ Family settings saved.")});
 $("#printBtn").onclick=()=>{const kids=children().map(c=>`${c.name} (age ${c.age})`).join(", ");
  openModal(`<h2>📋 KidQuest Progress Summary</h2><p><b>Children:</b> ${esc(kids||"—")}</p>
  <p><b>Quest map:</b> ${q.done.length}/10 nodes · ⭐ ${q.stars} stars · ⚡ ${q.xp} XP · 🔥 ${q.streak}-day streak</p>
  <p><b>Enrolled courses:</b> ${enr.length?enr.map(id=>esc((COURSES.find(c=>c.id===id)||{}).title||id)).join("; "):"None yet"}</p>
  <p><b>Badges earned:</b> ${BADGES.filter(b=>b.test(q)).map(b=>b.icon+" "+b.name).join(", ")||"None yet"}</p>
  <p class="hint">Generated ${new Date().toLocaleString()}</p>
  <button class="btn" onclick="window.print()">Print / save as PDF</button>`)};
}
/* ---------- pricing / checkout ---------- */
function initPricing(){const grid=$("#planGrid");if(!grid)return;let billing="monthly";
 function render(){grid.innerHTML=PLANS.map(p=>`<article class="card plan ${p.id==="champion"?"popular":""}">
  ${p.id==="champion"?`<span class="eyebrow">Most popular</span>`:""}
  <h3>${p.name}</h3><p class="meta">${p.blurb}</p>
  <p class="price">${taka(billing==="monthly"?p.monthly:p.yearly)} <small>/ month${billing==="yearly"?" · billed yearly ("+taka(p.yearly*12)+")":""}</small></p>
  ${billing==="yearly"?`<p class="meta">You save ${taka((p.monthly-p.yearly)*12)} a year</p>`:""}
  <ul>${p.features.map(f=>`<li>${f}</li>`).join("")}</ul>
  <button class="btn ${p.id==="champion"?"":"violet"}" data-plan="${p.id}">Choose ${p.name}</button></article>`).join("");
  $$("[data-plan]",grid).forEach(b=>b.onclick=()=>checkout(PLANS.find(p=>p.id===b.dataset.plan),billing));
  $("#compareBody").innerHTML=[["Subject courses","1","Up to 4","All 12"],["Quest map & badges","✓","✓","✓"],
   ["Live group classes","—","2× / week","Unlimited"],["1-to-1 teacher class","—","—","Weekly"],
   ["Parent dashboard","Basic","Full + goals","Full + printable reports"],["Teacher feedback call","—","Monthly","Monthly + priority support"]]
   .map(r=>`<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join("")}
 $$("#billingToggle button").forEach(b=>b.onclick=()=>{billing=b.dataset.bill;
  $$("#billingToggle button").forEach(x=>x.classList.toggle("on",x===b));render()});
 render();
}
function checkout(plan,billing){const u=currentUser();let method="bKash",discount=0;
 const base=billing==="monthly"?plan.monthly:plan.yearly*12;
 function total(){return Math.round(base*(1-discount))}
 function draw(){openModal(`<h2>Checkout — ${plan.name} plan</h2>
  <p class="meta">${billing==="monthly"?"Monthly billing":"Yearly billing (12 months)"} · Base ${taka(base)}${discount?` · Promo −${Math.round(discount*100)}%`:""}</p>
  <p class="price">Total: ${taka(total())}</p>
  <form id="coForm" novalidate>
   <div class="field"><label>Parent name</label><input id="coName" value="${esc(u?u.name:"")}" autocomplete="name"></div>
   <div class="field"><label>Email</label><input id="coEmail" type="email" value="${esc(u?u.email:"")}" autocomplete="email"></div>
   <div class="field"><label>Mobile number</label><input id="coPhone" placeholder="01XXXXXXXXX" autocomplete="tel"></div>
   <div class="field"><label>Promo code</label><div style="display:flex;gap:10px"><input id="coPromo" placeholder="Try QUEST20"><button type="button" class="btn small teal" id="promoBtn">Apply</button></div>
   <p class="hint" id="promoMsg"></p></div>
   <div class="field"><label>Payment method</label><div class="payopts">
    ${["bKash","Nagad","Card"].map(m=>`<div class="payopt ${method===m?"on":""}" data-method="${m}">${m==="Card"?"💳 Card":m==="bKash"?"📱 bKash":"📱 Nagad"}</div>`).join("")}</div></div>
   <div id="payFields"></div>
   <p class="err-msg" id="coErr"></p>
   <button class="btn" style="width:100%;justify-content:center">Confirm order · ${taka(total())}</button>
   <p class="hint">We never ask for your bKash/Nagad PIN or full card number. For mobile payment, send ${taka(total())} to our merchant number <b>01700-000000</b> and enter the Transaction ID below.</p>
  </form>`);
  const pf=$("#payFields");
  pf.innerHTML=method==="Card"
   ?`<div class="field"><label>Name on card</label><input id="cardName" autocomplete="cc-name"></div>
     <p class="hint">Card payment is completed on your bank's secure page after you confirm — we do not collect card numbers here.</p>`
   :`<div class="field"><label>${method} number you paid from</label><input id="payNumber" placeholder="01XXXXXXXXX"></div>
     <div class="field"><label>Transaction ID (TrxID)</label><input id="payTrx" placeholder="e.g. 9HX7K2LMNP"></div>`;
  $$("[data-method]").forEach(el=>el.onclick=()=>{method=el.dataset.method;const keep={n:$("#coName").value,e:$("#coEmail").value,p:$("#coPhone").value};draw();
   $("#coName").value=keep.n;$("#coEmail").value=keep.e;$("#coPhone").value=keep.p});
  $("#promoBtn").onclick=()=>{const code=$("#coPromo").value.trim().toUpperCase();
   if(code==="QUEST20"){discount=.20;const keep={n:$("#coName").value,e:$("#coEmail").value,p:$("#coPhone").value};draw();
    $("#coName").value=keep.n;$("#coEmail").value=keep.e;$("#coPhone").value=keep.p;
    $("#promoMsg").textContent="🎉 QUEST20 applied — 20% off!";toast("Promo applied: 20% off 🎉")}
   else{$("#promoMsg").textContent="That code is not valid. Hint: QUEST20 gives 20% off."}};
  $("#coForm").addEventListener("submit",e=>{e.preventDefault();const err=$("#coErr");
   const name=$("#coName").value.trim(),email=$("#coEmail").value.trim(),phone=$("#coPhone").value.trim();
   if(name.length<2)return err.textContent="Please enter the parent's name.";
   if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return err.textContent="Please enter a valid email address.";
   if(!/^01[3-9]\d{8}$/.test(phone.replace(/[\s-]/g,"")))return err.textContent="Enter a valid Bangladeshi mobile number (01XXXXXXXXX).";
   let payRef="";
   if(method!=="Card"){const num=$("#payNumber").value.trim(),trx=$("#payTrx").value.trim();
    if(!/^01[3-9]\d{8}$/.test(num.replace(/[\s-]/g,"")))return err.textContent=`Enter the ${method} number you paid from.`;
    if(trx.length<6)return err.textContent="Enter the Transaction ID from your payment confirmation SMS.";
    payRef=trx}
   else if($("#cardName").value.trim().length<2)return err.textContent="Enter the name on the card.";
   const order={id:uid("KQ"),plan:plan.name,billing,amount:total(),method,payRef,name,email,phone,
    date:new Date().toLocaleString(),status:method==="Card"?"Awaiting bank confirmation":"Payment received — activating"};
   const orders=store.get("kq_orders",[]);orders.unshift(order);store.set("kq_orders",orders);
   openModal(`<div style="text-align:center"><div style="font-size:3.4rem">🎉</div><h2>Order confirmed!</h2>
    <p>Welcome to the <b>${plan.name}</b> plan, ${esc(name.split(" ")[0])}!</p>
    <p><b>Order ID:</b> ${order.id}<br><b>Amount:</b> ${taka(order.amount)} via ${method}${payRef?`<br><b>TrxID:</b> ${esc(payRef)}`:""}<br><b>Status:</b> ${order.status}</p>
    <p class="hint">A receipt has been recorded in your dashboard. ${method==="Card"?"Your bank's secure page opens from the confirmation email.":"Our team verifies mobile payments within 2 working hours."}</p>
    <a class="btn" href="dashboard.html">Go to my dashboard</a> <a class="btn ghost" href="quest.html">Play the quest map</a></div>`);
   toast("🎉 Order "+order.id+" confirmed!")})}
 draw()}
/* ---------- teachers ---------- */
function initTeachers(){const g=$("#teacherGrid");if(!g)return;
 g.innerHTML=TEACHERS.map(t=>`<article class="card teacher">
  <div class="avatar" style="background:${t.color}">${t.name.split(" ").map(x=>x[0]).join("")}</div>
  <h3>${t.name}</h3><p><span class="tag" style="background:${t.color}">${t.subject}</span></p>
  <p class="stars">${"★".repeat(Math.round(t.rating))}</p>
  <p class="meta">⭐ ${t.rating} · ${t.lessons.toLocaleString()} lessons taught · ${t.exp} experience</p>
  <p>${t.bio}</p><button class="btn small teal" data-trial="${t.id}">Book free trial class</button></article>`).join("");
 $$("[data-trial]").forEach(b=>b.onclick=()=>bookTrial(TEACHERS.find(t=>t.id===b.dataset.trial)))}
function bookTrial(t){const days=[...Array(7)].map((_,i)=>{const d=new Date(Date.now()+(i+1)*864e5);
  return d.toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short"})});
 const times=["10:00 AM","12:00 PM","3:00 PM","5:00 PM","7:00 PM"];let day=days[0],time="";
 openModal(`<h2>Free trial with ${t.name}</h2><p class="meta">${t.subject} · 30 minutes · live online · no payment needed</p>
  <div class="field"><label>Choose a day</label><div class="slotgrid" id="daySlots">${days.map((d,i)=>`<button type="button" class="slot ${i===0?"on":""}" data-day="${d}">${d}</button>`).join("")}</div></div>
  <div class="field"><label>Choose a time (Bangladesh time)</label><div class="slotgrid" id="timeSlots">${times.map(x=>`<button type="button" class="slot" data-time="${x}">${x}</button>`).join("")}</div></div>
  <div class="field"><label>Child's name</label><input id="trialChild" placeholder="e.g. Ayan"></div>
  <div class="field"><label>Parent mobile (for the class link)</label><input id="trialPhone" placeholder="01XXXXXXXXX"></div>
  <p class="err-msg" id="trialErr"></p>
  <button class="btn" id="trialConfirm" style="width:100%;justify-content:center">Confirm free trial</button>`);
 $$("#daySlots .slot").forEach(s=>s.onclick=()=>{day=s.dataset.day;$$("#daySlots .slot").forEach(x=>x.classList.toggle("on",x===s))});
 $$("#timeSlots .slot").forEach(s=>s.onclick=()=>{time=s.dataset.time;$$("#timeSlots .slot").forEach(x=>x.classList.toggle("on",x===s))});
 $("#trialConfirm").onclick=()=>{const err=$("#trialErr"),child=$("#trialChild").value.trim(),phone=$("#trialPhone").value.trim();
  if(!time)return err.textContent="Please choose a time slot.";
  if(child.length<2)return err.textContent="Please enter your child's name.";
  if(!/^01[3-9]\d{8}$/.test(phone.replace(/[\s-]/g,"")))return err.textContent="Enter a valid Bangladeshi mobile number.";
  const booking={id:uid("TRIAL"),teacher:t.name,subject:t.subject,day,time,child,phone};
  const all=store.get("kq_bookings",[]);all.unshift(booking);store.set("kq_bookings",all);
  openModal(`<div style="text-align:center"><div style="font-size:3.2rem">🎈</div><h2>Trial booked!</h2>
   <p><b>${esc(child)}</b> will meet <b>${t.name}</b> (${t.subject}) on <b>${day} at ${time}</b>.</p>
   <p class="meta">Booking ID: ${booking.id}<br>We will SMS the class link to ${esc(phone)} 15 minutes before class.</p>
   <a class="btn" href="dashboard.html">View in dashboard</a></div>`);
  toast("🎈 Free trial booked with "+t.name)}}
/* ---------- faq / contact ---------- */
function initFaq(){const list=$("#faqList");if(!list)return;
 function render(q=""){const items=FAQS.filter(f=>(f.q+f.a).toLowerCase().includes(q.toLowerCase()));
  list.innerHTML=items.length?items.map(f=>`<div class="faqitem"><button>${esc(f.q)}<span>＋</span></button><div class="ans">${esc(f.a)}</div></div>`).join("")
   :`<div class="empty">No answers match that search. <a href="contact.html" style="text-decoration:underline">Ask us directly</a>.</div>`;
  $$(".faqitem button",list).forEach(b=>b.onclick=()=>{const it=b.parentElement,open=it.classList.toggle("open");
   b.querySelector("span").textContent=open?"－":"＋"})}
 $("#faqSearch").addEventListener("input",e=>render(e.target.value));render()}
function initContact(){const f=$("#contactForm");if(!f)return;
 f.addEventListener("submit",e=>{e.preventDefault();const err=$("#contactErr");
  const name=$("#cName").value.trim(),email=$("#cEmail").value.trim(),topic=$("#cTopic").value,msg=$("#cMsg").value.trim();
  if(name.length<2)return err.textContent="Please enter your name.";
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return err.textContent="Please enter a valid email address.";
  if(msg.length<10)return err.textContent="Please write a little more (at least 10 characters) so we can help.";
  err.textContent="";const all=store.get("kq_messages",[]);
  all.unshift({id:uid("MSG"),name,email,topic,msg,date:new Date().toLocaleString()});store.set("kq_messages",all);
  f.reset();toast("✉️ Message sent! We reply within one working day.")})}

/* ---------- account pages ---------- */
function initSignup(){const f=$("#signupForm");if(!f)return;
 f.addEventListener("submit",e=>{e.preventDefault();const err=$("#signupErr");
  const name=$("#suName").value.trim(),email=$("#suEmail").value.trim().toLowerCase(),
   phone=$("#suPhone").value.trim(),pw=$("#suPw").value,pw2=$("#suPw2").value,
   childName=$("#suChild").value.trim(),childAge=+$("#suChildAge").value,
   question=$("#suQuestion").value,answer=$("#suAnswer").value.trim().toLowerCase();
  if(name.length<2)return err.textContent="Please enter the parent's full name.";
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return err.textContent="Please enter a valid email address.";
  if(!/^01[3-9]\d{8}$/.test(phone.replace(/[\s-]/g,"")))return err.textContent="Enter a valid Bangladeshi mobile number (01XXXXXXXXX).";
  if(childName.length<2)return err.textContent="Please enter your child's name.";
  if(!(childAge>=4&&childAge<=12))return err.textContent="KidQuest is for children aged 4 to 12.";
  if(pw.length<6)return err.textContent="Password must be at least 6 characters.";
  if(pw!==pw2)return err.textContent="Passwords do not match.";
  if(answer.length<2)return err.textContent="Please answer your security question (used if you forget your password).";
  if(users().some(u=>u.email===email))return err.textContent="An account with this email already exists. Please log in.";
  const salt=Math.random().toString(36).slice(2,12);
  const user={name,email,phone,childName,childAge,salt,pwHash:hashPw(pw,salt),question,
   answerHash:hashPw(answer,salt),joined:new Date().toLocaleDateString()};
  const all=users();all.push(user);store.set("kq_users",all);
  store.set("kq_session",{email});
  store.set("kq_children",[{name:childName,age:childAge}]);
  toast(`🎉 Welcome to KidQuest, ${name.split(" ")[0]}! ${childName}'s quest begins now.`);
  setTimeout(()=>location.href="dashboard.html",700)})}
function initLogin(){const f=$("#loginForm");if(!f)return;
 f.addEventListener("submit",e=>{e.preventDefault();const err=$("#loginErr");
  const email=$("#liEmail").value.trim().toLowerCase(),pw=$("#liPw").value;
  const u=users().find(x=>x.email===email);
  if(!u)return err.textContent="No account found with this email. Please sign up first.";
  if(hashPw(pw,u.salt)!==u.pwHash)return err.textContent="Incorrect password. Try again, or use Forgot password.";
  store.set("kq_session",{email});toast(`👋 Welcome back, ${u.name.split(" ")[0]}!`);
  setTimeout(()=>location.href="dashboard.html",600)})}
function initForgot(){const f=$("#forgotForm");if(!f)return;let target=null,code="";
 $("#forgotStep1").addEventListener("submit",e=>{e.preventDefault();const err=$("#forgotErr");
  const email=$("#fgEmail").value.trim().toLowerCase();
  target=users().find(x=>x.email===email);
  if(!target)return err.textContent="No account found with this email.";
  err.textContent="";code=String(Math.floor(100000+Math.random()*900000));
  $("#fgQuestionText").textContent=target.question;
  $("#fgCodeShow").innerHTML=`Your reset code is <b style="font-size:1.3rem">${code}</b> — in the live service this is emailed to you; it is shown here so you can complete the reset on this device.`;
  $("#forgotStep1").style.display="none";f.style.display="block"});
 f.addEventListener("submit",e=>{e.preventDefault();const err=$("#forgotErr2");
  if(!target)return;
  if($("#fgCode").value.trim()!==code)return err.textContent="That reset code does not match.";
  if(hashPw($("#fgAnswer").value.trim().toLowerCase(),target.salt)!==target.answerHash)
   return err.textContent="Security answer does not match.";
  const pw=$("#fgPw").value;
  if(pw.length<6)return err.textContent="New password must be at least 6 characters.";
  if(pw!==$("#fgPw2").value)return err.textContent="Passwords do not match.";
  const all=users();const u=all.find(x=>x.email===target.email);
  u.salt=Math.random().toString(36).slice(2,12);u.pwHash=hashPw(pw,u.salt);
  u.answerHash=hashPw($("#fgAnswer").value.trim().toLowerCase(),u.salt);
  store.set("kq_users",all);toast("🔑 Password reset! Please log in with your new password.");
  setTimeout(()=>location.href="login.html",700)})}
/* ---------- dashboard ---------- */
function initDashboard(){const root=$("#dashRoot");if(!root)return;const u=currentUser();
 if(!u){root.innerHTML=`<div class="card formcard" style="text-align:center"><div style="font-size:3rem">🧭</div>
  <h2>Log in to see your dashboard</h2><p class="meta">Your stars, courses, bookings and orders live here once you are signed in.</p>
  <a class="btn" href="login.html">Log in</a> <a class="btn ghost" href="signup.html">Create free account</a></div>`;return}
 function render(){const q=questState(),enr=store.get("kq_enrolled",[]),prog=store.get("kq_progress",{}),
   bookings=store.get("kq_bookings",[]),orders=store.get("kq_orders",[]),kids=children();
  root.innerHTML=`
  <span class="eyebrow">Family dashboard</span><h1>Assalamu alaikum, ${esc(u.name.split(" ")[0])}! 👋</h1>
  <p class="lead">${esc(kids.map(k=>k.name).join(" & ")||"Your explorer")} ${kids.length>1?"are":"is"} on a learning quest. Here is everything in one place.</p>
  <div class="kpirow" style="margin:24px 0">
   <div class="kpi"><b>⭐ ${q.stars}</b>Stars</div><div class="kpi"><b>⚡ ${q.xp}</b>XP</div>
   <div class="kpi"><b>🔥 ${q.streak}</b>Day streak</div><div class="kpi"><b>🏁 ${q.done.length}/10</b>Quest nodes</div>
   <div class="kpi"><b>🎒 ${enr.length}</b>Courses enrolled</div></div>
  <div class="grid g2">
   <div class="card"><h3>🎒 My courses</h3>
    ${enr.length?enr.map(id=>{const c=COURSES.find(x=>x.id===id);if(!c)return"";const p=prog[id]||0;
     return `<div style="margin:14px 0"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap">
      <b>${esc(c.title)}</b><span class="meta">${p}% complete</span></div>
      <div class="progressbar"><i style="width:${p}%"></i></div>
      <button class="btn small teal" data-lesson="${id}" style="margin-top:8px" ${p>=100?"disabled":""}>${p>=100?"Course complete 🏆":"Mark next lesson done"}</button></div>`}).join("")
     :`<p class="meta">No courses yet.</p><a class="btn small" href="courses.html">Browse courses</a>`}
    <p style="margin-top:14px"><a class="btn small ghost" href="courses.html">Add another course</a>
    <a class="btn small violet" href="quest.html">Play quest map</a></p></div>
   <div class="card"><h3>🏅 Badges</h3><div class="badgewall">
    ${BADGES.map(b=>{const got=b.test(q);return `<div class="badge ${got?"":"locked"}"><div class="ic">${b.icon}</div><b>${b.name}</b><span>${got?"Earned ✓":b.desc}</span></div>`}).join("")}
    </div></div>
   <div class="card"><h3>🎈 Free trial bookings</h3>
    ${bookings.length?bookings.map(b=>`<div class="listrow"><span><b>${esc(b.teacher)}</b> · ${esc(b.subject)}<br><span class="meta">${esc(b.child)} · ${esc(b.day)} at ${esc(b.time)} · ${b.id}</span></span>
     <button class="btn small ghost" data-cancel="${b.id}">Cancel</button></div>`).join("")
     :`<p class="meta">No trial classes booked yet.</p><a class="btn small teal" href="teachers.html">Book a free trial</a>`}</div>
   <div class="card"><h3>🧾 Orders & payments</h3>
    ${orders.length?orders.map(o=>`<div class="listrow"><span><b>${esc(o.plan)} plan</b> · ${taka(o.amount)} via ${esc(o.method)}<br>
     <span class="meta">${o.id} · ${esc(o.date)} · ${esc(o.status)}</span></span></div>`).join("")
     :`<p class="meta">No plan purchased yet.</p><a class="btn small" href="pricing.html">See plans from ${taka(499)}/month</a>`}
    <h3 style="margin-top:22px">🧒 Children</h3>
    ${kids.map(k=>`<div class="listrow"><span><b>${esc(k.name)}</b> · age ${esc(k.age)}</span></div>`).join("")}
    <p><a class="btn small ghost" href="parents.html">Manage in Parent Dashboard</a></p></div>
  </div>
  <div class="card" style="margin-top:20px"><h3>⚙️ Account settings</h3>
   <form id="settingsDash" style="display:flex;gap:12px;flex-wrap:wrap;align-items:end">
    <div class="field" style="flex:2;min-width:220px;margin:0"><label>Parent name</label><input id="dashName" value="${esc(u.name)}"></div>
    <div class="field" style="flex:1;min-width:160px;margin:0"><label>Theme</label>
     <select id="dashTheme"><option value="light" ${store.get("kq_theme","light")==="light"?"selected":""}>Light ☀️</option>
     <option value="dark" ${store.get("kq_theme","light")==="dark"?"selected":""}>Dark 🌙</option></select></div>
    <button class="btn">Save settings</button></form>
   <p class="hint">Account: ${esc(u.email)} · ${esc(u.phone||"")} · Member since ${esc(u.joined||"")}</p></div>`;
  $$("[data-lesson]",root).forEach(b=>b.onclick=()=>{const p=store.get("kq_progress",{});
   p[b.dataset.lesson]=Math.min(100,(p[b.dataset.lesson]||0)+10);store.set("kq_progress",p);
   const q2=questState();q2.xp+=25;q2.stars+=5;touchStreak(q2);saveQuest(q2);
   toast(p[b.dataset.lesson]>=100?"🏆 Course complete! +5 stars, +25 XP":"Lesson done! +5 stars, +25 XP ⭐");render()});
  $$("[data-cancel]",root).forEach(b=>b.onclick=()=>{store.set("kq_bookings",
   store.get("kq_bookings",[]).filter(x=>x.id!==b.dataset.cancel));toast("Trial booking cancelled.");render()});
  $("#settingsDash").addEventListener("submit",e=>{e.preventDefault();
   const name=$("#dashName").value.trim();if(name.length<2)return toast("Please enter your name.","err");
   const all=users();const me=all.find(x=>x.email===u.email);me.name=name;store.set("kq_users",all);
   store.set("kq_theme",$("#dashTheme").value);renderChrome();toast("✅ Settings saved.");render()});
 }
 render()}
/* ---------- boot ---------- */
document.addEventListener("DOMContentLoaded",()=>{renderChrome();initFeatured();initCourses();
 initQuest();initParents();initPricing();initTeachers();initFaq();initContact();
 initSignup();initLogin();initForgot();initDashboard()});
