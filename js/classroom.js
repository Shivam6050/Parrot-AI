'use strict';
const examples = [
  {
    "activity": "Speaking",
    "name": "Ira",
    "grade": 6,
    "skill": "Giving reasons",
    "icon": "mic",
    "q": "What small change would you make to the school day?",
    "a": "I’d keep the library open for ten minutes after lunch. Yesterday I wanted to finish one page, but the bell rang while my bookmark was still in my bag.",
    "mark": "the bell rang while my bookmark was still in my bag",
    "b": "I’d keep the library open for ten minutes after lunch. Yesterday the bell rang before I could finish a page. Those extra minutes would help everyone who waits in the lunch queue.",
    "newMark": "everyone who waits in the lunch queue",
    "strength": "A detail you can picture",
    "feedback": "The bell and the bookmark make Ira’s problem easy to imagine. She gives a reason for her idea in her own words.",
    "focus": "Take it beyond your own story",
    "step": "Add one sentence about another student who could use those extra ten minutes. What would they do with the time?",
    "growth": "Ira connects her own experience to a group of classmates. Her idea now has a reason that others can relate to.",
    "again": "Try explaining the idea to your librarian in two sentences."
  },
  {
    "activity": "Interview",
    "name": "Zoya",
    "grade": 8,
    "skill": "Explaining a process",
    "icon": "chat",
    "q": "Tell me about a time you changed how you prepared for something.",
    "a": "I kept forgetting my lines in rehearsal, so I drew a little picture for each scene. By Friday I only looked at the pictures twice.",
    "mark": "only looked at the pictures twice",
    "b": "I kept forgetting my lines, so I sketched each scene. A little red kite reminded me to ask where the wind came from. By Friday I only looked twice.",
    "newMark": "A little red kite reminded me to ask where the wind came from",
    "strength": "A result you can measure",
    "feedback": "Zoya describes a problem, a strategy and the result. The word “twice” gives the listener a concrete sign of progress.",
    "focus": "Show how the strategy worked",
    "step": "What did you draw for the first scene? Explain what it reminded you to say.",
    "growth": "The kite gives the interviewer a way to picture the rehearsal. We can follow how a drawing helped Zoya find her line.",
    "again": "Explain how someone else could try the same method at home."
  },
  {
    "activity": "Group discussion",
    "name": "Neel",
    "grade": 7,
    "skill": "Building on ideas",
    "icon": "group",
    "q": "Two teams want the courtyard at lunch. Kabir suggests taking turns on different days. How would you join in?",
    "a": "Kabir, you said both teams need the courtyard. Could we mark two smaller spaces with chalk? If that feels too crowded, we could try your timetable tomorrow.",
    "mark": "we could try your timetable tomorrow",
    "b": "Kabir, let’s keep your timetable as a backup. Could we try two chalk courts today? After ten minutes, can one player from each team tell us if they had enough room?",
    "newMark": "one player from each team",
    "strength": "Making space for a classmate",
    "feedback": "Neel offers a different plan and keeps Kabir’s suggestion in the conversation. The group has two ideas it can try.",
    "focus": "Give the group a way to decide",
    "step": "Invite someone from each team to test your plan. Ask a question that would tell you whether the courts are big enough.",
    "growth": "A time limit and a question for both teams turn Neel’s idea into a shared decision.",
    "again": "Practise summarising both teams’ answers before giving your view."
  },
  {
    "activity": "Writing",
    "name": "Mahi",
    "grade": 5,
    "skill": "Writing for a reader",
    "icon": "book",
    "q": "A classmate missed the notice. Write them a short message.",
    "source": "Friday seed swap · 1 pm · Art room. The courtyard is wet. Write the plant name on each seed envelope.",
    "a": "The seed swap is still on Friday, but we’ll meet in the art room because the courtyard is wet. Bring your seeds in a labelled envelope.",
    "mark": "in the art room because the courtyard is wet",
    "b": "The seed swap is on Friday at 1 pm in the art room because the courtyard is wet. Please write the plant name on each envelope before you come.",
    "newMark": "write the plant name on each envelope",
    "strength": "A clear change of plan",
    "feedback": "Mahi gives the new location and explains why it changed. Her classmate knows where to go on Friday.",
    "focus": "Check what the reader needs",
    "step": "Include the start time and what to write on each envelope. Check both details against the notice.",
    "growth": "Mahi includes the time and gives a precise instruction. A classmate could now come prepared with the right label.",
    "again": "Try writing the same message in 20 words or fewer."
  },
  {
  "activity": "Reading",
  "name": "Arun",
  "grade": 6,
  "skill": "Making inferences",
  "icon": "book",
  "source": "The prints led across the dry sand to the edge of the path. Rain had washed the path clean. On the far side, a muddy paw print marked the gate.",
  "q": "Why do the footprints seem to disappear?",
  "a": "The footprints stop at the path. It was raining, so I think the dog went home.",
  "mark": "I think the dog went home",
  "b": "The rain washed the path clean. The muddy paw print on the gate suggests the dog kept walking even though we lost the trail.",
  "newMark": "muddy paw print on the gate",
  "strength": "Noticing a change",
  "feedback": "Arun spots where the trail ends. To explain what happened next, he needs to connect details from both sides of the path.",
  "focus": "Connect two clues",
  "step": "Read the final sentence again. Explain how the mark on the gate changes your first idea.",
  "growth": "Arun connects the rain with the missing prints and uses the mark on the gate to support his inference.",
  "again": "Suggest a second reason a paw print might be on the gate."
}
];
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const node = (type,text) => Object.assign(document.createElement(type),{textContent:text});

const toggle = $('.toggle');
const compactNav=matchMedia('(max-width:940px)');
const links=all('#nav a');
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
toggle.hidden=false;
function isOpen(){return toggle.getAttribute('aria-expanded')==='true'}
function menu(open,returnFocus=false){
  $('.menuShade').hidden=!open;
  toggle.setAttribute('aria-expanded',String(open));
  toggle.setAttribute('aria-label',open?'Close menu':'Open menu');
  if(open)links[0].focus({preventScroll:true});
  else if(returnFocus)toggle.focus({preventScroll:true});
}
toggle.onclick=()=>menu(!isOpen());
$('.menuShade').onclick=()=>menu(false,true);
document.addEventListener('click',e=>{
  if(isOpen()&&!toggle.contains(e.target))menu(false);
});
document.addEventListener('focusin',e=>{
  if(isOpen()&&!e.target.closest('header'))menu(false);
});
document.addEventListener('keydown',e=>{
  if(!isOpen())return;
  if(e.key==='Escape'){e.preventDefault();menu(false,true)}
  if(e.target.closest('nav')&&['ArrowDown','ArrowUp','Home','End'].includes(e.key)){
    e.preventDefault();
    const i=links.indexOf(e.target);
    links[e.key==='Home'?0:e.key==='End'?links.length-1:(i+(e.key==='ArrowDown'?1:-1)+links.length)%links.length].focus();
  }
});
compactNav.addEventListener('change',()=>menu(false));
// A single document keeps routes shareable in the offline copy, too.
const views=all('main > [data-view]');
const homeView=$('#home');
const pages=links.filter(a=>views.some(view=>view.id===a.hash.slice(1)));
const shortcuts=links.filter(a=>!pages.includes(a));
// Keep the three main pages one tap away, even when the tools are folded.
const quickPages=$('#nav .destinations').cloneNode(true);
quickPages.id='quickPages';
quickPages.setAttribute('role','navigation');
quickPages.setAttribute('aria-label','Main pages');
quickPages.querySelectorAll('small').forEach(el=>el.remove());
$('header').append(quickPages);
const pageLinks=links.concat(all('#quickPages a'));
const originalTitle=document.body.dataset.homeTitle || document.title;
// Each history entry owns its own reading position. Ordinary links still jump.
history.scrollRestoration='manual';
let restoring=false, scrollTimer=0, lastPage=location.href;
function savePosition(){
 if(restoring || location.href!==lastPage)return;
 history.replaceState({...history.state,readingY:scrollY},'');
}
document.addEventListener('click',event=>{
 if(event.target.closest('a[href^="#"]'))savePosition();
},true);
addEventListener('scroll',()=>{
 clearTimeout(scrollTimer);
 scrollTimer=setTimeout(savePosition,100);
},{passive:true});
let restoreFrame=0;
function changeEntry(state){
 clearTimeout(scrollTimer);
 cancelAnimationFrame(restoreFrame);
 const y=state?.readingY;
 restoring=Number.isFinite(y);
 navigateView();
 if(restoring){
   const entry=location.href;
   restoreFrame=requestAnimationFrame(()=>{
     if(location.href===entry)scrollTo({top:y,behavior:'instant'});
     restoring=false;
   });
 }
}
// A rapid Forward can arrive before Back has painted, even without saved state.
addEventListener('popstate',e=>changeEntry(e.state));
let shown=homeView;
function navigateView(initial=false){
 const hash=location.hash.slice(1) || location.pathname.split('/')[1] || '';
 if(hash==='main'&&!initial)return;
 const requested=document.getElementById(hash);
 const allowed=requested?.closest('main > [data-view]');
 const target=allowed ? requested : homeView;
 const next=allowed||homeView;
 const changed=shown!==next;
 menu(false);
 if(!initial){
   for(const dialog of all('dialog[open]'))dialog.close();
   if(changed)stopReading();
 }
 shown=next;
 for(const view of views)view.hidden=view!==shown;
 for(const link of pageLinks){
   if(link.hash==='#'+shown.id)link.setAttribute('aria-current','page');
   else link.removeAttribute('aria-current');
 }
 document.title=shown===homeView?originalTitle:pages.find(a=>a.hash==='#'+shown.id).querySelector('.navTitle').textContent+' | Parrot Lab';
 if(changed){
   $('#airborne').setAttribute('hidden','');
   document.body.classList.remove('inFlight');
 }
 if((changed||initial&&hash)&&!restoring){
   const focusTarget=target===shown?shown.querySelector('h1'):target;
   focusTarget.tabIndex=-1;focusTarget.focus({preventScroll:true});
   if(target===shown)window.scrollTo({top:0,behavior:'instant'});
   else target.scrollIntoView({block:'start',behavior:'instant'});
 }
 if(document.body.dataset.page && location.protocol!=='file:'){
   const url=new URL(location.href);
   url.pathname=shown===homeView?'/':'/'+shown.id;
   if(hash!=='classroom')url.searchParams.delete('example');
   history.replaceState(history.state,'',url);
 }
 lastPage=location.href;
 window.dispatchEvent(new Event('parrot:view'));
}
all('a[href^="#"]:not([data-request])').forEach(link=>link.addEventListener('click',event=>{
 if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.defaultPrevented)return;
 menu(false);
 const target=document.getElementById(link.hash.slice(1));
 if(!target)return;
 if(target.id==='main'){
  event.preventDefault();target.tabIndex=-1;target.focus({preventScroll:true});window.scrollTo(0,0);return;
 }
 if(target.closest('[hidden]'))return;
 const pick=target.matches('[data-view]')?target.querySelector('h1'):target;
 pick.tabIndex=-1;
 pick.focus({preventScroll:true});
}));
window.addEventListener('hashchange',()=>{
 if(location.href!==lastPage)changeEntry(history.state);
});
navigateView(true);
window.addEventListener('pageshow',()=>menu(false));
all('dialog').forEach(dialog => {
  dialog.querySelector('.x').onclick = () => dialog.close();
  dialog.addEventListener('click',e => {
    if(e.target !== dialog) return;
    if(dialog.id==='notebook' && [...dialog.querySelectorAll('textarea')].some(t=>t.value)){
      $('#clearStatus').textContent='Your notes are still here. Choose Close and clear when you finish.';
      return;
    }
    const r = dialog.getBoundingClientRect();
    if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) dialog.close();
  });
});

const alternatives=[
  {
    "skill": "Making a plan",
    "focus": "Explain how it would work",
    "step": "Who could help keep the library open? Explain how you’d get back to class on time.",
    "b": "I’d ask the librarian to keep the library open for ten minutes after lunch. A student helper could ring a little bell two minutes before we have to leave for class.",
    "newMark": "ring a little bell two minutes before we have to leave",
    "growth": "Ira turns a wish into a plan. She names a helper and gives the class a reminder to leave on time.",
    "again": "Tell the librarian what you would do if nobody volunteered."
  },
  {
    "skill": "Reflecting on a choice",
    "focus": "Explain why you changed",
    "step": "What had you tried before drawing pictures? Why did you decide to try something else?",
    "b": "I read my lines five times, but I still forgot them when I looked up. A picture let me remember the scene without looking down at my script. By Friday I only checked twice.",
    "newMark": "without looking down at my script",
    "growth": "Zoya contrasts two ways of practising. Her answer explains why a picture was useful during a performance.",
    "again": "Think of a situation where reading the lines might work better."
  },
  {
    "skill": "Inviting another view",
    "focus": "Ask Kabir about his idea",
    "step": "What might Kabir like about taking turns? Ask him before suggesting a change.",
    "b": "Kabir, would taking turns give each team more room to run? I was wondering if chalk courts could work for smaller games. Which games do you think need the whole courtyard?",
    "newMark": "Which games do you think need the whole courtyard?",
    "growth": "Neel checks what matters to Kabir and ends with a question that lets him help shape the plan.",
    "again": "Practise giving Kabir time to answer before adding a second question."
  },
  {
    "skill": "Writing concisely",
    "focus": "Make every word count",
    "step": "Can you fit the time, place and labelling instruction into a message of 20 words or fewer?",
    "b": "Friday seed swap, 1 pm, art room. Write the plant name on each seed envelope.",
    "newMark": "Friday seed swap, 1 pm, art room",
    "growth": "Mahi puts the key details first. A reader can find the time and place in one short line.",
    "again": "Read the message to a friend and ask what they’d bring."
  },
  {
  "skill": "Distinguishing fact from inference",
  "focus": "Separate facts from guesses",
  "step": "Start one sentence with “The text says” and another with “This might mean”.",
  "b": "The text says the path was washed clean and there was a paw print on the gate. This might mean the dog crossed the path, but we cannot tell where it went next.",
  "newMark": "we cannot tell where it went next",
  "growth": "Arun distinguishes what the text confirms from what he can only infer.",
  "again": "Read a new paragraph and identify one detail the author leaves open."
}
];
const branches=examples.map(()=>0);
const studentCase=i=>branches[i]?{...examples[i],...alternatives[i],branch:1}:examples[i];
let chosen=0;
function quotation(target, sample, revised) {
  const answer = revised ? sample.b : sample.a;
  const evidence = revised ? sample.newMark : sample.mark;
  const [before,after] = answer.split(evidence);
  target.replaceChildren('“'+before, node('mark',evidence),after+'”');
  return target;
}

// The five observations belong to each student. The selected skill is a
// teacher-reviewed practice priority, separate from the area of strength.
const skills=['Speaking','Interview','Group discussion','Reading','Writing'];
const profiles=[
 ['Ira',0,3,['Gives only her own point of view','Answers directly','Waits for her turn','Finds supporting details','Sequences events']],
 ['Zoya',1,4,['Speaks at a steady pace','Names a strategy without an example','Asks a follow-up','Identifies the theme','Describes a scene vividly']],
 ['Neel',2,1,['Explains both options','Asks precise questions','Offers an idea without a group decision','Summarises the main idea','Gives a clear example']],
 ['Mahi',4,3,['Explains a change','Answers in sequence','Invites a partner in','Locates the key facts','Leaves out essential details']],
 ['Arun',3,2,['Describes what happened','Uses a clear example','Connects classmates’ ideas','Spots a clue without explaining it','Uses precise verbs']]
];
const plans=[
 [
  ['Name one person who would benefit from the change.','Who else needs the extra time?','Make a concise pitch','Ask a partner to play the librarian. Respond to one concern about the timetable.',
   "Ira already knows how to find a telling detail when she reads. In her own story, she describes only what happened to her. Looking for a classmate’s experience gives her a second reason.",
   "Can Ira make her case in two sentences and answer the librarian’s concern without losing her main point?"],
  ['List the people involved and the time each needs.','How would the change work in practice?','Prepare a backup plan','Explain how the class would still leave on time without a helper.',
   "Ira sequences events clearly in writing. She can use that same skill to explain aloud who would help and how the class would return on time.",
   "If the student helper is absent, can Ira explain a workable alternative and still get the class back on time?"]
 ],
 [
  ['Choose one scene you remember well.','Can you describe a specific cue and what it helped you remember?','Teach the strategy','Ask a partner to use your instructions and tell you which step was unclear.',
   "Zoya writes vivid scenes. In the interview, she mentions pictures but leaves the listener guessing how they helped. One scene can make her method clear.",
   "Can a classmate follow Zoya’s instructions and recall a line from a picture they drew themselves?"],
  ['List one thing you tried before the pictures.','What made the drawings more useful than your script?','Compare two strategies','Recommend a method for a different performance and give one reason.',
   "Zoya can describe a scene vividly in writing. Recalling the moment she put down the script will help her explain why she changed her approach.",
   "Can Zoya choose between a script and picture cues for a new performance and justify her choice?"]
 ],
 [
  ['Restate the two teams’ needs in a single sentence.','How will you know if the space works for both teams?','Summarise both views','Propose a decision and check that both teams agree with your summary.',
   "Neel asks precise interview questions. He can use one here to find out whether the chalk courts work for both teams before deciding.",
   "Can Neel explain each team’s view accurately enough that both players agree with his summary?"],
  ['Say what you understand about Kabir’s proposal.','How could you find out what matters most to Kabir?','Leave room for an answer','Use a detail from Kabir’s reply before making a second suggestion.',
   "Neel is good at asking interview questions. Asking Kabir one before proposing a change gives Kabir a chance to explain his idea.",
   "Does Neel wait for Kabir’s reply and use something Kabir said in his next suggestion?"]
 ],
 [
  ['Underline the time, the location and the instruction.','Could a classmate arrive on time with the right materials?','Write more concisely','Check the shorter message against the notice to make sure no detail was lost.',
   "Mahi finds key facts when she reads. Checking her draft against the notice will help her catch the missing time and labelling instructions.",
   "Does Mahi’s shorter message still tell the reader when to come, where to go and what to write on the envelope?"],
  ['Write the three essentials as short phrases.','How would you write the shortest useful reminder?','Test the message with a reader','Revise the phrase they found least clear and check their answer again.',
   "Mahi can find the essential facts in a notice. A word limit helps her decide which details a classmate needs first.",
   "Can a new reader say where and when to arrive and how to label the envelope after hearing the message once?"]
 ],
 [
  ['Mark the sentence that describes the path after the rain.','Which two clues explain why the tracks stop?','Consider another explanation','Find a detail that would make one explanation more likely than the other.',
   "Arun links classmates’ ideas in discussion. He can use that habit to connect the washed path and the print on the gate before deciding where the dog went.",
   "Can Arun offer two explanations for the same clue and identify which detail makes one more likely?"],
  ['Separate what you can see in the story from what you infer.','What can you be sure of, and what is still a guess?','Read for uncertainty','Replace one confident claim with a more precise statement supported by the text.',
   "Arun listens for different views in a discussion. He can apply that caution to a story by separating what the author says from what a reader might infer.",
   "In a new passage, can Arun point to one fact, one possible explanation and one thing the author leaves open?"]
 ]
];
const stageNames=['Assessment','Personal plan','Reassessment','Updated plan'];
const completed=examples.map(()=>[new Set(),new Set()]);
const questions=[
 'Who else might want more time in the library?',
 'What did one drawing help you remember?',
 'How could both teams have a say?',
 'Which details would a classmate need before leaving home?',
 'Which clue changes your idea about where the dog went?'
];
const homePractice=[
 'At dinner, suggest one change at home. Who else would it help?',
 'Teach someone at home a way to remember a shopping list.',
 'Plan a shared activity. How would you check that everyone agrees?',
 'Write a reminder for a family outing. Can someone pack from it?',
 'Pick a story. Which detail tells you how a character might feel?'
];
const profileFor=x=>profiles.find(p=>p[0]===x.name);
function planFor(x){
 const i=examples.findIndex(v=>v.name===x.name);
 const [warmup,prompt,goal,practice,reason,review]=plans[i][x.branch||0];
 return {warmup,prompt,goal,practice,reason,review};
}
function profileSheet(x){
 const [name,priority,confident,evidence]=profileFor(x);
 const sheet=node('div','');
 sheet.className='skillSheet';
 sheet.append(node('h3',name+'’s starting profile'));
 const list=node('dl','');
 // Evidence is keyed to the original rubric. Display it in classroom order.
 examples.forEach(({activity:label})=>{
   const k=skills.indexOf(label);
   const row=node('div','');
   if(k===priority)row.className='priority';
   else if(k===confident)row.className='confident';
   const term=node('dt',label);
   if(k===priority||k===confident)term.append(node('span',k===priority?'Focus':'Strength'));
   row.append(term,node('dd',evidence[k]));
   list.append(row);
 });
 sheet.append(list);
 return sheet;
}
// The teacher can explore a next step without assigning a score to the child.
const supportLabels=['Not yet observed','Worked through together','Needed a hint','Independent on a familiar task','Independent on a new task'];
const supportChoices=examples.map(()=>['','']);
function supportPrompt(student,branch,plan){
 const name=examples[student].name;
 const levels=[
  ['Not yet observed','Try a smaller example in a familiar language. Give '+name+' time to answer before deciding where to help.'],
  ['Worked through together','Model just the first part. Pause and let '+name+' finish the example.'],
  ['Needed a hint','Try again without the hint. Give it only if '+name+' asks for help.'],
  ['Independent on a familiar task','Change the setting or audience. '+plan.review],
  ['Independent on a new task','Ask '+name+' to explain what helped and choose one new goal.']
 ];
 const wrap=node('div',''),caption=node('label','How much help did this task need?');
 const pick=document.createElement('select'),response=node('output','');
 wrap.className='support';
 caption.htmlFor=pick.id='supportLevel';
 pick.append(new Option('Explore a possible outcome',''));
 levels.forEach(([title],i)=>pick.add(new Option(title,String(i))));
 pick.value=supportChoices[student][branch];
 pick.onchange=()=>{
   supportChoices[student][branch]=pick.value;
   response.textContent=pick.value===''?'':levels[Number(pick.value)][1];
 };
 pick.onchange();
 wrap.append(caption,pick,response);
 return wrap;
}
let currentStage=0, loadingExample=true;
function pathCode(){
 return [examples[chosen].name.toLowerCase(),branches[chosen],currentStage].join('-');
}
// Worked examples, kept separate from the two observed answers in the report.
const transfer=[
 ['Ten minutes would help pupils who queue for lunch. Could we try it on Friday and see whether everyone gets back on time?', 'If nobody volunteers, we could set a timer on the library clock instead.'],
 ['Draw a picture for the first line. Hide the words, look at the picture and try saying the line to a friend.', 'For a poem I need the exact words, so I’d use the script first and pictures later.'],
 ['One team needs space to run. The other needs a goal. Could we swap ends after ten minutes?', 'Kabir says the ball crosses the line. Could we try the timetable for football and share the space for quieter games?'],
 ['Friday seed swap, 1 pm, art room. Write the plant name on each envelope.', 'My friend asked which room. I moved “art room” next to the time and asked her to repeat both.'],
 ['A second dog might have left that mark. I’d compare the size of the prints on both sides.', 'The empty bowl suggests the cat ate. It doesn’t tell me which cat, or whether someone emptied it.']
];
function nextReview(x,branch){
 const box=node('details','');box.className='transfer';
 const q=node('summary','Explore another review');
 const response=node('blockquote','“'+transfer[chosen][branch]+'”');
 const label=node('p','Later practice · fictional example');label.className='label';
 const prompt=node('p','How independently did '+x.name+' apply the skill?');
 const output=node('p','');output.setAttribute('role','status');
 box.append(q,label,response,prompt);
 const choices=['With help','Independently'];
 choices.forEach((title,i)=>{
   const b=node('button',title);b.className='link';b.setAttribute('aria-pressed','false');
   b.onclick=()=>{
     for(const item of box.querySelectorAll('button'))item.setAttribute('aria-pressed',String(item===b));
     output.textContent=i?'Next week, change the audience or topic. Ask '+x.name+' to explain which strategy helped and why.':'Next week, model the first part, then pause. Repeat without a hint and compare the answers. Focus on '+planFor(x).goal.toLowerCase()+'.';
   };
   box.append(b);
 });
 box.append(output);return box;
}
function showStage(stage,focus=false){
 currentStage=stage;
 if(!loadingExample && shown===homeView){
   if(location.hash==='#classroom' && new URL(location.href).searchParams.has('example')){
     const url=new URL(location.href);
     url.searchParams.set('example',pathCode());
     history.replaceState(history.state,'',url);
     lastPage=location.href;
   }
   history.replaceState({...history.state,example:pathCode()},'');
   $('#journeyStatus').textContent='';
 }
 const x=studentCase(chosen),p=planFor(x);
 const assessment=stage===0,practice=stage===1,retest=stage===2;
 const target=$('#workbook');
 all('[data-milestone]').forEach((button,i)=>button.setAttribute('aria-pressed',String(i===stage)));
 $('.paper').hidden=!(assessment||retest);
 target.hidden=!$('.paper').hidden;
 const profile=$('#profileStrip');
 profile.hidden=!assessment;
 if(assessment){
   const summary=node('button',''),sheet=profileSheet(x);
   sheet.id='fullProfile';
   summary.type='button';summary.className='mobileProfile';
   summary.setAttribute('aria-controls',sheet.id);
   const label=node('span','See profile');
   summary.append(node('span',x.name+' · '+x.activity),label);
   summary.setAttribute('aria-expanded','false');
   summary.onclick=()=>{
     const expanded=summary.getAttribute('aria-expanded')!=='true';
     summary.setAttribute('aria-expanded',String(expanded));
     label.textContent=expanded?'Hide profile':'See profile';
   };
   profile.replaceChildren(summary,sheet);
 }
 if(assessment||retest){
   $('#prompt p').textContent=assessment?x.q:p.prompt;
   $('#advance').textContent=assessment?'View personal plan →':'See updated plan →';
   $('#advance').onclick=()=>{stopReading();showStage(stage+1,true)};
   $('#choose span').textContent=assessment?'Try a teaching prompt':'Try another prompt';
   $('.coach .label').lastChild.textContent=retest?' Reassessment notes':' Assessment notes';
   if(retest)$('#comments h3:nth-of-type(2)').textContent='New focus · '+p.goal;
 }else{
   const page=node('div',''),side=node('div','');
   page.className='planBody';side.className='planNote';
   const label=node('p',x.name+'  /  Grade '+x.grade+'  /  '+x.activity);
   label.className='label';
   const goal=practice?x.focus:p.goal;
   const tasks=practice?[p.warmup,x.step]:[x.again,p.practice];
   const done=completed[chosen][branches[chosen]];
   const progress=node('small','');
   progress.setAttribute('role','status');
   const meter=node('progress','');
   meter.max=tasks.length;
   meter.setAttribute('aria-label','Practice tasks complete');
   const next=node('button','');
   const refresh=()=>{
     const count=tasks.filter((_,i)=>done.has(stage*10+i)).length;
     progress.textContent=count+' of '+tasks.length+' practice tasks complete';
     meter.value=count;
     next.textContent=!practice?'Review the full report ↗':count===tasks.length?'See reassessment →':'Preview reassessment →';
   };
   page.append(label,node('h3',goal),progress,meter);
   tasks.forEach((text,i)=>{
     const box=node('input',''),row=node('label','');
     const key=stage*10+i;
     box.type='checkbox';box.checked=done.has(key);
     box.onchange=()=>{if(box.checked)done.add(key);else done.delete(key);refresh()};
     row.append(box,node('span',text));
     page.append(row);
   });
   refresh();

   next.className='btn';next.onclick=()=>practice?showAttempt(chosen,true,true):report(x);
   const alternate=node('button',practice?'Change goal':'Back to assessment');
   alternate.className='link';alternate.onclick=()=>practice?$('#choose').click():showAttempt(chosen,false,true);
   const actions=node('div','');actions.className='stageActions';actions.append(next,alternate);page.append(actions);
   const name=node('p',practice?'Why this plan?':'Why the plan changed');
   name.className='label';
   side.append(name,quotation(node('blockquote'),x,!practice),node('p',practice?p.reason:x.growth),
     node('h3',practice?'At reassessment':'At the next review'),node('p',practice?p.prompt:p.review));
   if(!practice)page.insertBefore(supportPrompt(chosen,branches[chosen],p),actions);
   if(!practice)side.append(nextReview(x,branches[chosen]));
   target.replaceChildren(page,side);
 }
 $('#update').textContent=x.name+' · '+x.activity+' · '+stageNames[stage]+'. '+(assessment?x.feedback:practice?x.focus:retest?x.growth:p.goal);
 if(focus){
   const button=all('[data-milestone]')[stage];
   button.focus({preventScroll:true});
   $('#journey').scrollIntoView({block:'start'});
 }
}

function showAttempt(index, revised, focus=false) {
  chosen=index;
  const x=studentCase(index);
  all('.choices button').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)));
  all('.switch button').forEach((el,i)=>el.setAttribute('aria-pressed',String(Boolean(i)===revised)));
  $('.initial').textContent=x.name[0];
  $('#student').textContent=x.name;
  $('#grade').textContent='Grade '+x.grade;
  $('#prompt').replaceChildren(...(x.source?[node('small',x.source)]:[]),node('p',x.q));
  $('#coaching').hidden=!revised;
  $('#coaching').replaceChildren(node('b','With a prompt'),x.focus);

  quotation($('#answer'),x,revised);
  $('#comments').replaceChildren(node('h3',revised?'What changed · '+x.skill:x.strength),node('p',revised?x.growth:x.feedback),
    node('h3',revised?'Try this next':'A question to check'),node('p',revised?x.again:x.branch?planFor(x).prompt:questions[index]));
  showStage(revised?2:0,focus);
}
all('[data-activity]').forEach(el=>el.onclick=()=>{
 const i=Number(el.dataset.activity);
 showAttempt(i,false);
 selectReading(i);
});
all('.switch button').forEach((el,i)=>el.onclick=()=>showAttempt(chosen,Boolean(i)));
all('[data-milestone]').forEach((button,index)=>button.onclick=()=>{
  stopReading();
  if(index===0||index===2)showAttempt(chosen,index===2);
  else showStage(index);
});
showAttempt(0,false);
$('.demo').hidden=false;
$('#exampleFallback').hidden=true;

const goals=$('#goals');
$('#choose').onclick=()=>{
  stopReading();
  const fromPlan=!$('#workbook').hidden;
  const student=examples[chosen];
  $('#goalTitle').textContent='What would you ask '+student.name+'?';
  all('.goals button').forEach((button,i)=>{
    const option=i?alternatives[chosen]:student;
    button.querySelector('strong').textContent=option.focus;
    button.querySelector('span').textContent=option.step;
    button.onclick=()=>{
      branches[chosen]=i;
      goals.close();
      if(fromPlan){showStage(1,true);return;}
      showAttempt(chosen,true);
      $('.switch button:last-child').focus({preventScroll:true});
      $('.student').scrollIntoView({block:'center'});
    };
  });
  goals.showModal();
  goals.scrollTop=0;
};

function report(x,includeSupport=true) {
  stopReading();
  $('#reportTitle').replaceChildren(x.name,node('span','Grade '+x.grade));
  $('#reportMeta').textContent=x.activity+'  /  '+x.skill;
  const first=node('article',''), second=node('article','');
  first.append(node('h3','Initial assessment'),quotation(node('blockquote'),x,false));
  second.append(node('h3','Reassessment'),quotation(node('blockquote'),x,true));
  const attempts=node('div','');
  attempts.className='attempts';
  attempts.append(first,second);
  const notes=node('div','');
  notes.className='teacherReview';
  for (const [title,copy] of [['First observation',x.feedback],['Prompt used',x.step],['What changed',x.growth]]) {
    const row=node('div','');
    row.append(node('h3',title),node('p',copy));
    notes.append(row);
  }
  const next=node('div','');
  next.className='takeaway';
  const plan=planFor(x);
  next.append(node('h3','Updated plan · '+plan.goal),node('p',x.again+' '+plan.practice));
  const home=node('p','');home.className='family';home.append(node('strong','At home · '),homePractice[examples.findIndex(s=>s.name===x.name)]);next.append(home);
  const compare=node('div','');
  compare.className='compareHead';
  const highlight=node('button','Show highlights');
  highlight.setAttribute('aria-pressed','true');
  highlight.onclick=()=>{
    const off=attempts.classList.toggle('plain');
    highlight.setAttribute('aria-pressed',String(!off));
  };
  compare.append(node('h3','In '+x.name+'’s words'),highlight);
  const disclaimer=node('p','Fictional sample · Review feedback with a teacher before sharing.');
  disclaimer.className='fine';
  const lead=node('p',x.growth);
  lead.className='reportLead';
  const timeline=node('ol','');timeline.className='progressLine';
  for(const [label,value] of [['Starting focus',x.focus],['Change observed',x.skill],['Next practice',plan.goal]]){
    const step=node('li','');step.append(node('small',label),node('strong',value));timeline.append(step);
  }
  const selected=includeSupport?supportChoices[examples.findIndex(item=>item.name===x.name)][x.branch||0]:'';
  const extra=[];
  if(selected!==''){
    const outcome=node('div','');
    outcome.className='reportSupport';
    const hint=supportPrompt(examples.findIndex(item=>item.name===x.name),x.branch||0,plan);
    outcome.append(node('strong','Next review · '+supportLabels[Number(selected)]),node('p',hint.querySelector('output').textContent));
    extra.push(outcome);
  }
  notes.lastChild.remove(); // The change is now the opening observation.
  $('#summary').replaceChildren(lead,timeline,compare,attempts,notes,...extra,next,profileSheet(x),disclaimer);
  $('#report').showModal();
  $('#report').scrollTop=0;
}
all('[data-sample]').forEach(el=>{el.hidden=false;el.onclick=()=>report(examples[0],false);});
$('[data-report]').onclick=()=>report(studentCase(chosen));
$('#print').onclick=()=>window.print();

const player=$('.sound'), listen=$('.listen');
let utterance,timeout;
let readerIndex=0;
function selectReading(index) {
  readerIndex=(index+examples.length)%examples.length;
  const sample=examples[readerIndex];
  stopReading();
  $('#who').textContent=sample.name+', Grade '+sample.grade;
  $('#activityName').textContent=sample.activity;
  const excerpt=[
    'I’d keep the library open for ten minutes after lunch.',
    'I kept forgetting my lines in rehearsal, so I drew a little picture for each scene.',
    'Could we mark two smaller spaces with chalk?',
    'Bring your seeds in a labelled envelope.',
    'The footprints stop at the path.'
  ][readerIndex];
  $('#excerpt').textContent=excerpt;
  $('#fullQuestion').textContent=[sample.source,sample.q].filter(Boolean).join(' ');
  $('#fullAnswer').textContent='“'+sample.a+'”';
  $('#audioState').textContent='Sample answer · Browser read-aloud';
  $('#folio').textContent=String(readerIndex+1).padStart(2,'0')+' / 05';
}
$('#previous').onclick=()=>selectReading(readerIndex-1);
$('#next').onclick=()=>selectReading(readerIndex+1);
$('#startSample').onclick=()=>showAttempt(readerIndex,false);
function restoreExample(){
 const code=(location.hash==='#classroom' && new URL(location.href).searchParams.get('example')) || history.state?.example || '';
 const m=/^([a-z]+)-([01])-([0-3])$/.exec(code);
 if(!m)return false;
 const index=examples.findIndex(row=>row.name.toLowerCase()===m[1]);
 if(index<0)return false;
 branches[index]=Number(m[2]);
 const stage=Number(m[3]);
 showAttempt(index,stage===2);
 if(stage%2)showStage(stage);
 selectReading(index);
 return true;
}
if(!restoreExample())selectReading(0);
if(location.hash==='#classroom'){
  document.fonts.ready.then(()=>requestAnimationFrame(()=>{
    if(location.hash==='#classroom' && !restoring)$('#classroom').scrollIntoView({behavior:'instant'});
  }));
}
loadingExample=false;
addEventListener('popstate',e=>{
 if(e.state?.example && location.hash==='#classroom')restoreExample();
});
$('#copyJourney').onclick=()=>{
 const url=new URL('/',location.origin);
 url.searchParams.set('example',pathCode());
 url.hash='classroom';
 copyText(url.href,$('#journeyStatus'),'Example link copied.');
};
function transcript(open) {
  $('#transcript').setAttribute('aria-expanded',String(open));
  $('#words').hidden=!open;
}
function stopReading(message='') {
  clearTimeout(timeout);
  const active=utterance;
  utterance=null;
  if(active) {try{window.speechSynthesis?.cancel();}catch{}}
  player.classList.remove('reading','tracking');
  listen.setAttribute('aria-label','Read '+examples[readerIndex].name+'’s sample answer aloud');
  $('.listen svg').removeAttribute('hidden');
  $('.listen span').hidden=true;
  $('#audioState').textContent=message;
  if(message) transcript(true);
}
$('#transcript').onclick=()=>transcript($('#words').hidden);
listen.onclick=()=>{
  if(utterance) {stopReading();return;}
  const fallback=()=>stopReading('Read-aloud is unavailable on this device. You can read the answer here.');
  try{
    if(!window.speechSynthesis || !window.SpeechSynthesisUtterance) return fallback();
    const voice=new SpeechSynthesisUtterance(examples[readerIndex].a);
    utterance=voice;
    voice.lang='en-IN';
    voice.rate=.95;
    voice.onstart=()=>{ if(voice===utterance){clearTimeout(timeout);player.classList.add('reading');} };
    voice.onboundary=e=>{
      if(voice!==utterance || !Number.isFinite(e.charIndex) || e.name==='sentence')return;
      const fraction=Math.min(1,(e.charIndex+(e.charLength||1))/voice.text.length);
      for(const stop of all('#progress stop'))stop.setAttribute('offset',String(fraction));
      player.classList.add('tracking');
    };
    voice.onend=()=>{if(voice===utterance)stopReading();};
    voice.onerror=()=>{if(voice===utterance)fallback();};
    $('#audioState').textContent='Browser read-aloud';
    listen.setAttribute('aria-label','Stop reading');
    $('.listen svg').setAttribute('hidden','');
    $('.listen span').hidden=false;
    timeout=setTimeout(fallback,5000);
    window.speechSynthesis.speak(voice);
  }catch{ fallback(); }
};
player.hidden=false;
window.addEventListener('pagehide',()=>stopReading());
all('a[href^="#"],.choices button,#choose').forEach(link=>link.addEventListener('click',()=>{
  if(utterance)stopReading();
}));

const request=$('#request'),form=$('#request form'),send=$('#request [type=submit]'),statusLine=$('#mode'),error=$('#error');
let mode, lastBody, requestId, busy=false, cooldownUntil=0;
let generation=0, pendingMessage='';
const service='/api/enquiries';
const emailAction=$('#emailAction');
function clearForm(){
  form.reset();
  for(const field of form.elements)field.setCustomValidity?.('');
  form.hidden=true;error.textContent='';
}
async function copyText(text,status,success){
 try{await navigator.clipboard.writeText(text);status.textContent=success}
 catch{status.textContent='Select and copy this text: '+text}
}
$('#copyEmail').onclick=()=>copyText($('#email a').textContent,$('#emailStatus'),'Email copied.');
function closeRequest(){
  $('#emailStatus').textContent='';
  generation++;
  clearForm();emailAction.hidden=true;
  if(!busy)mode=null;
  statusLine.textContent='';
}
request.addEventListener('close',closeRequest);
window.addEventListener('pagehide',()=>{
  if(request.open)request.close();
  closeRequest();pendingMessage='';
});
function emailOnly(){
  mode=null;form.hidden=true;emailAction.hidden=false;
  statusLine.textContent='Please email us to arrange a school demo. Include your school and the grades you teach. Leave out student details.';
}
async function openRequest(e) {
  e.preventDefault();
  stopReading();
  request.showModal();
  request.scrollTop=0;
  const current=++generation;
  if(busy){statusLine.textContent='Waiting for confirmation…';return}
  if(pendingMessage){statusLine.textContent=pendingMessage;pendingMessage='';return}
  if(document.body.dataset.contact==='email'||!window.isSecureContext||!globalThis.crypto?.randomUUID||!globalThis.crypto?.subtle)return emailOnly();
  statusLine.textContent='Checking availability…';
  let next;
  try{
    const res=await fetch(service,{cache:'no-store',signal:AbortSignal.timeout(6000)});
    const settings=await res.json();
    if(res.ok && ['preview','live'].includes(settings.mode))next=settings.mode;
  }catch{}
  if(generation!==current||!request.open)return;
  if(!next)return emailOnly();
  mode=next;
  form.hidden=false;
  statusLine.textContent=mode==='preview'?'Preview only. Use fictional details. Nothing will be saved or sent.':'Tell us about your school. We’ll follow up by email.';
  send.firstChild.textContent=mode==='preview'?'Test request ':'Send request ';
}
all('[data-request]').forEach(el=>el.onclick=openRequest);
form.oninput=e=>{e.target.setCustomValidity('');error.textContent='';};
form.onsubmit=async e=>{
  e.preventDefault();
  if(busy || !mode) return;
  if(Date.now()<cooldownUntil){
    const seconds=Math.ceil((cooldownUntil-Date.now())/1000);
    error.textContent='Please wait '+seconds+(seconds===1?' second':' seconds')+' before retrying.';
    return;
  }
  const data=new FormData(form);
  const body=Object.fromEntries(['school','name','email','website'].map(k=>[k,String(data.get(k)).trim()]));
  body.grades=data.getAll('grades');
  for(const key of ['school','name']){
    if(body[key].length<2||!/[\p{L}\p{N}]/u.test(body[key])||/[\p{Cc}\u2028\u2029\u202a-\u202e]/u.test(body[key])) {
      const field=form.elements.namedItem(key);
      field.setCustomValidity('Enter at least two characters, including a letter or number.');
      field.reportValidity();
      return;
    }
  }
  if(!/^[^\s@]+@[^@\s.]+(?:\.[^@\s.]+)+$/.test(body.email)){error.textContent='Enter a full email address, including the domain.';form.elements.email.focus();return;}
  if(!body.grades.length){error.textContent='Choose at least one grade level.';$('[name=grades]').focus();return;}
  busy=true;
  error.textContent='';
  const label=send.firstChild.textContent;
  send.firstChild.textContent='Checking… ';
  const controls=Array.from(form.elements);
  controls.forEach(c=>c.disabled=true);
  try{
    // Retain a retry token in memory, without keeping a copy of contact fields.
    const bytes=new TextEncoder().encode(JSON.stringify([mode,body]));
    const key=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).join('-');
    if(lastBody!==key){requestId=crypto.randomUUID();lastBody=key;}
    const response=await fetch(service,{method:'POST',headers:{'Content-Type':'application/json','X-Parrot-Client':'web-v1','X-Parrot-Mode':mode},
      signal:AbortSignal.timeout(18000),body:JSON.stringify({...body,requestId})});
    const result=await response.json();
    if(!response.ok || !result.ok || result.requestId!==requestId || result.ref!=='PAI-'+requestId.replaceAll('-','').toUpperCase() || result.preview!==(mode==='preview')){
      if(response.status===429) {
        const seconds=Math.max(1,Number(response.headers.get('Retry-After'))||60);
        cooldownUntil=Date.now()+seconds*1000;
        error.textContent='Too many requests. Please wait '+seconds+(seconds===1?' second.':' seconds.');
      } else if(response.status===400 || response.status===422) error.textContent='Check your school, name, email and grade levels, then try again.';
      else throw Error('Unconfirmed');
      return;
    }
    statusLine.textContent=result.preview?'Preview complete. No details were saved and no email was sent.':'Request received. Your reference is '+result.ref+'. We’ll follow up by email.';
    clearForm();
    lastBody=requestId=mode=null;
    if(request.open)$('#request .x').focus();
    else pendingMessage=statusLine.textContent;
  }catch{
    error.textContent='We couldn’t confirm this request. Retry with the same details or email us directly.';
  }finally{
    busy=false;
    controls.forEach(c=>c.disabled=false);
    send.firstChild.textContent=label;
    if(form.hidden&&error.textContent){
      mode=null;
      if(request.open)statusLine.textContent=error.textContent;
      else pendingMessage=error.textContent;
      error.textContent='';
    }
  }
};



// School growth loop. Line illustrations and symbols from the original site.
(()=>{
/* ==========================================================================
   PARROT LAB — 5-Step Continuous Loop (#how-it-works)
   Instant-scan visual loop cards: 1 crisp line + 1 short example.
   ========================================================================== */

const ICONS = {
  assess: '<path d="M8 2h8v4H8z"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M8 12h.01M8 16h.01M12 12h4M12 16h4"/>',
  understand: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  personalize: '<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>',
  practice: '<path d="M16 10a2 2 0 0 1-2 2H6.8a2 2 0 0 0-1.4.6L3.2 14.8A.7.7 0 0 1 2 14.3V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/><path d="M20 9a2 2 0 0 1 2 2v10.3a.7.7 0 0 1-1.2.5l-2.2-2.2a2 2 0 0 0-1.4-.6H10a2 2 0 0 1-2-2v-1"/>',
  reassess: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
};

function svgIcon(name, size = 22) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ""}</svg>`;
}
/* ==========================================================================
   PARROT LAB — Animated Continuous-Line Human SVG Diagrams for Designer Cards
   • renderProcessDiagramSvg(0..4)     -> 5 How-It-Works Process Cards
   • renderCompetencyDiagramSvg(0..7)  -> 8 Core Communication Skill Cards
   ========================================================================== */

function miniHumanProfile({ jawClass = "", earRingClass = "", headClass = "" } = {}) {
  return `
    <g class="${headClass}">
      <path d="M 36 46 C 58 33, 88 33, 108 48 C 119 57, 123 72, 123 88 C 123 96, 119 101, 120 107 C 126 118, 138 129, 143 138 C 146 144, 137 149, 126 149 C 125 154, 131 158, 133 162 C 134 166, 127 168, 120 169" stroke="#102542" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="none" />
      <path d="M 97 88 C 106 85, 114 86, 119 90" stroke="#342F2A" stroke-width="1.15" stroke-linecap="round" fill="none" />
      <path d="M 101 100 C 107 97, 113 98, 117 101" stroke="#342F2A" stroke-width="1.15" stroke-linecap="round" fill="none" />
      <path d="M 67 110 C 57 106, 52 119, 56 135 C 59 145, 66 148, 71 142" stroke="#342F2A" stroke-width="1.2" stroke-linecap="round" fill="none" />
      <path d="M 62 121 C 59 127, 60 133, 65 136" stroke="#5E564D" stroke-width="1" stroke-linecap="round" fill="none" />
      <g class="pcard-jaw ${jawClass}">
        <path d="M 120 169 C 127 170, 132 173, 131 178 C 130 182, 124 184, 125 190 C 127 196, 129 202, 122 208 C 113 214, 88 208, 64 190" stroke="#102542" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="none" />
      </g>
      <path d="M 94 208 C 87 224, 88 240, 98 254" stroke="#342F2A" stroke-width="1.35" stroke-linecap="round" opacity="0.72" fill="none" />
      ${earRingClass ? `<circle class="pcard-ear-ring ${earRingClass}" cx="62" cy="128" r="16" stroke="#1878a4" stroke-width="1.1" fill="none" />` : ""}
    </g>
  `;
}

// 5 Bespoke Animated Process Diagrams (360 x 118 coordinate stage)
function renderProcessDiagramSvg(stepIdx) {
  switch (stepIdx) {
    // 01 ACTIVITIES: Student speaking + Reading, Topic Speaking, Interview & GD capture
    case 0:
      return `
        <svg class="pcard-svg" viewBox="0 0 360 118" fill="none" aria-hidden="true">
          <g transform="translate(4, 2) scale(0.43)">
            ${miniHumanProfile({ jawClass: "pcard-jaw--speak" })}
            <path class="pcard-wave pcard-wave--1" d="M 147 160 C 153 165, 153 175, 147 180" stroke="#174688" stroke-width="1.4" stroke-linecap="round" />
            <path class="pcard-wave pcard-wave--2" d="M 159 153 C 168 162, 168 178, 159 187" stroke="#174688" stroke-width="1.35" stroke-linecap="round" />
            <path class="pcard-wave pcard-wave--3" d="M 171 146 C 182 159, 182 181, 171 194" stroke="#ea502b" stroke-width="1.25" stroke-linecap="round" />
            <path class="pcard-wave pcard-wave--4" d="M 183 139 C 196 156, 196 184, 183 201" stroke="#1878a4" stroke-width="1.15" stroke-linecap="round" />
            <path class="pcard-wave pcard-wave--5" d="M 195 132 C 210 153, 210 187, 195 208" stroke="#D47A8D" stroke-width="1.05" stroke-linecap="round" />
          </g>

          <path class="pcard-flow-ray" d="M 98 62 L 130 62" stroke="#ea502b" stroke-width="1.2" stroke-linecap="round" />

          <!-- Speaking & GD Voice Capture Card -->
          <rect x="134" y="20" width="96" height="78" rx="10" fill="#FAF5EE" stroke="#D8C7B2" stroke-width="1.1" />
          <text x="143" y="34" fill="#174688" font-family="JetBrains Mono, monospace" font-size="7.2" font-weight="600">SPEAKING &amp; GD</text>
          <circle cx="220" cy="31" r="3" fill="#174688" />
          ${[18, 30, 24, 38, 28, 42, 22, 34, 26, 16]
            .map(
              (h, k) =>
                `<line class="pcard-eq-bar" x1="${146 + k * 7.8}" y1="${66 - h / 2}" x2="${146 + k * 7.8}" y2="${66 + h / 2}" stroke="#174688" stroke-width="2.2" stroke-linecap="round" />`
            )
            .join("")}

          <!-- Interview & Reading Capture Card -->
          <rect x="240" y="20" width="106" height="78" rx="10" fill="#FAF5EE" stroke="#D8C7B2" stroke-width="1.1" />
          <text x="248" y="34" fill="#5E564D" font-family="JetBrains Mono, monospace" font-size="7" font-weight="600">INTERVIEW &amp; READ</text>
          <line x1="250" y1="49" x2="332" y2="49" stroke="#E2D3C1" stroke-width="2" stroke-linecap="round" />
          <line x1="250" y1="63" x2="324" y2="63" stroke="#E2D3C1" stroke-width="2" stroke-linecap="round" />
          <line x1="250" y1="77" x2="310" y2="77" stroke="#E2D3C1" stroke-width="2" stroke-linecap="round" />
          <line class="pcard-ink-line" x1="250" y1="49" x2="332" y2="49" stroke="#102542" stroke-width="2" stroke-linecap="round" />
          <line class="pcard-ink-line" x1="250" y1="63" x2="324" y2="63" stroke="#174688" stroke-width="2" stroke-linecap="round" />
          <line class="pcard-ink-line" x1="250" y1="77" x2="310" y2="77" stroke="#102542" stroke-width="2" stroke-linecap="round" />
        </svg>
      `;

    // 02 ANALYSE: Student profile -> Core skill scan -> 4 clear skill levels
    case 1:
      return `
        <svg class="pcard-svg" viewBox="0 0 360 118" fill="none" aria-hidden="true">
          <g transform="translate(2, 2) scale(0.43)">
            ${miniHumanProfile()}
          </g>

          <rect x="84" y="16" width="128" height="86" rx="10" fill="#FAF5EE" stroke="#D8C7B2" stroke-width="1.1" />
          <text x="94" y="30" fill="#807569" font-family="JetBrains Mono, monospace" font-size="7" font-weight="600">CORE SKILL SCAN</text>
          <line x1="94" y1="43" x2="196" y2="43" stroke="#D8C7B2" stroke-width="2" stroke-linecap="round" />
          <rect class="pcard-evidence-hl" x="92" y="52" width="84" height="9" rx="3" fill="#cfe8ff" stroke="#DFBAC1" stroke-width="0.9" />
          <line x1="96" y1="56.5" x2="172" y2="56.5" stroke="#174688" stroke-width="2" stroke-linecap="round" />
          <rect class="pcard-evidence-hl" x="92" y="67" width="104" height="9" rx="3" fill="#cfe8ff" stroke="#DFBAC1" stroke-width="0.9" />
          <line x1="96" y1="71.5" x2="191" y2="71.5" stroke="#174688" stroke-width="2" stroke-linecap="round" />
          <line x1="94" y1="86" x2="162" y2="86" stroke="#D8C7B2" stroke-width="2" stroke-linecap="round" />

          <g class="pcard-scan-lens">
            <circle cx="132" cy="54" r="14" fill="rgba(250, 245, 238, 0.55)" stroke="#174688" stroke-width="1.5" />
            <line x1="142" y1="64" x2="150" y2="72" stroke="#174688" stroke-width="1.8" stroke-linecap="round" />
          </g>

          <path class="pcard-flow-ray" d="M 212 60 C 228 60, 232 45, 248 45" stroke="#174688" stroke-width="1.3" />

          <rect x="248" y="16" width="98" height="18" rx="5" fill="#FAF5EE" stroke="#D8C7B2" stroke-width="1" />
          <text x="256" y="28" fill="#807569" font-family="Inter, sans-serif" font-size="8" font-weight="600">Advanced</text>

          <rect x="248" y="38" width="98" height="20" rx="5" fill="#cfe8ff" stroke="#174688" stroke-width="1.35" />
          <circle cx="258" cy="48" r="3" fill="#174688" />
          <text x="266" y="51" fill="#174688" font-family="Inter, sans-serif" font-size="8.5" font-weight="700">Proficient ✓</text>

          <rect x="248" y="62" width="98" height="18" rx="5" fill="#FAF5EE" stroke="#D8C7B2" stroke-width="1" />
          <text x="256" y="74" fill="#807569" font-family="Inter, sans-serif" font-size="8" font-weight="600">Developing</text>

          <rect x="248" y="84" width="98" height="18" rx="5" fill="#FAF5EE" stroke="#D8C7B2" stroke-width="1" />
          <text x="256" y="96" fill="#807569" font-family="Inter, sans-serif" font-size="8" font-weight="600">Emerging</text>
        </svg>
      `;

    // 03 REPORT: Student profile -> Strengths + Gaps -> Teacher-Reviewed Personal Report
    case 2:
      return `
        <svg class="pcard-svg" viewBox="0 0 360 118" fill="none" aria-hidden="true">
          <g transform="translate(2, 2) scale(0.43)">
            ${miniHumanProfile()}
          </g>

          <path d="M 80 62 C 118 62, 134 26, 184 26 L 274 26" stroke="#C3AF97" stroke-width="1.2" stroke-dasharray="3 4" />
          <path d="M 80 62 C 118 62, 134 96, 184 96 L 274 96" stroke="#C3AF97" stroke-width="1.2" stroke-dasharray="3 4" />

          <path d="M 80 62 C 118 62, 136 56, 172 56 C 212 56, 236 62, 286 62" stroke="#DFBAC1" stroke-width="2.2" stroke-linecap="round" />
          <path class="pcard-roadmap-trace" d="M 80 62 C 118 62, 136 56, 172 56 C 212 56, 236 62, 286 62" stroke="#174688" stroke-width="2.5" stroke-linecap="round" />

          <g class="pcard-milestone">
            <circle cx="128" cy="59" r="6" fill="#FAF5EE" stroke="#174688" stroke-width="2" />
            <text x="128" y="46" text-anchor="middle" fill="#5E1424" font-family="JetBrains Mono, monospace" font-size="7.2" font-weight="600">STRENGTHS</text>
          </g>
          <g class="pcard-milestone">
            <circle cx="188" cy="56" r="6" fill="#FAF5EE" stroke="#174688" stroke-width="2" />
            <text x="188" y="43" text-anchor="middle" fill="#5E1424" font-family="JetBrains Mono, monospace" font-size="7.2" font-weight="600">GAPS</text>
          </g>
          <g class="pcard-milestone">
            <circle cx="248" cy="61" r="6" fill="#174688" stroke="#FAF5EE" stroke-width="1.8" />
            <text x="248" y="48" text-anchor="middle" fill="#5E1424" font-family="JetBrains Mono, monospace" font-size="7.2" font-weight="600">REPORT</text>
          </g>

          <rect x="292" y="37" width="56" height="50" rx="11" fill="#cfe8ff" stroke="#174688" stroke-width="1.3" />
          <path d="M 311 58 l 6 6 l 13 -13" stroke="#174688" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" />
          <text x="320" y="78" text-anchor="middle" fill="#174688" font-family="JetBrains Mono, monospace" font-size="6.8" font-weight="700">TEACHER</text>
        </svg>
      `;

    // 04 IMPROVE: Two Profiles Practising Custom Improvement Plan Steps
    case 3:
      return `
        <svg class="pcard-svg" viewBox="0 0 360 118" fill="none" aria-hidden="true">
          <g transform="translate(2, 2) scale(0.43)">
            ${miniHumanProfile({ jawClass: "pcard-jaw--turn-a", earRingClass: "pcard-ear-ring--a" })}
            <path class="pcard-turn-wave pcard-turn-a--1" d="M 147 160 C 153 165, 153 175, 147 180" stroke="#174688" stroke-width="1.45" stroke-linecap="round" />
            <path class="pcard-turn-wave pcard-turn-a--2" d="M 159 153 C 168 162, 168 178, 159 187" stroke="#174688" stroke-width="1.35" stroke-linecap="round" />
            <path class="pcard-turn-wave pcard-turn-a--3" d="M 171 146 C 182 159, 182 181, 171 194" stroke="#ea502b" stroke-width="1.25" stroke-linecap="round" />
            <path class="pcard-turn-wave pcard-turn-a--4" d="M 183 139 C 196 156, 196 184, 183 201" stroke="#C86D80" stroke-width="1.15" stroke-linecap="round" />
          </g>

          <g class="pcard-scaffold-pill">
            <rect x="122" y="18" width="116" height="22" rx="11" fill="#FAF5EE" stroke="#DFBAC1" stroke-width="1.15" />
            <text x="180" y="32" text-anchor="middle" fill="#5E1424" font-family="Inter, sans-serif" font-size="8.2" font-weight="600">01 · Main Point</text>
          </g>
          <g class="pcard-scaffold-pill">
            <rect x="122" y="48" width="116" height="22" rx="11" fill="#cfe8ff" stroke="#174688" stroke-width="1.3" />
            <text x="180" y="62" text-anchor="middle" fill="#174688" font-family="Inter, sans-serif" font-size="8.2" font-weight="700">02 · Clear Reason</text>
          </g>
          <g class="pcard-scaffold-pill">
            <rect x="122" y="78" width="116" height="22" rx="11" fill="#FAF5EE" stroke="#DFBAC1" stroke-width="1.15" />
            <text x="180" y="92" text-anchor="middle" fill="#5E1424" font-family="Inter, sans-serif" font-size="8.2" font-weight="600">03 · Real Example</text>
          </g>

          <g transform="translate(358, 2) scale(-0.43, 0.43)">
            ${miniHumanProfile({ jawClass: "pcard-jaw--turn-b", earRingClass: "pcard-ear-ring--b", headClass: "pcard-head-nod--b" })}
            <path class="pcard-turn-wave pcard-turn-b--1" d="M 147 160 C 153 165, 153 175, 147 180" stroke="#174688" stroke-width="1.45" stroke-linecap="round" />
            <path class="pcard-turn-wave pcard-turn-b--2" d="M 159 153 C 168 162, 168 178, 159 187" stroke="#174688" stroke-width="1.35" stroke-linecap="round" />
            <path class="pcard-turn-wave pcard-turn-b--3" d="M 171 146 C 182 159, 182 181, 171 194" stroke="#ea502b" stroke-width="1.25" stroke-linecap="round" />
            <path class="pcard-turn-wave pcard-turn-b--4" d="M 183 139 C 196 156, 196 184, 183 201" stroke="#C86D80" stroke-width="1.15" stroke-linecap="round" />
          </g>
        </svg>
      `;

    // 05 TRACK: Student profile -> Visible Growth Curve -> Continuous Progress Loop
    default:
      return `
        <svg class="pcard-svg" viewBox="0 0 360 118" fill="none" aria-hidden="true">
          <g transform="translate(2, 2) scale(0.43)">
            ${miniHumanProfile({ jawClass: "pcard-jaw--speak" })}
            <path class="pcard-wave pcard-wave--1" d="M 147 160 C 153 165, 153 175, 147 180" stroke="#174688" stroke-width="1.4" stroke-linecap="round" />
            <path class="pcard-wave pcard-wave--2" d="M 159 153 C 168 162, 168 178, 159 187" stroke="#ea502b" stroke-width="1.3" stroke-linecap="round" />
          </g>

          <rect x="92" y="16" width="186" height="86" rx="10" fill="#FAF5EE" stroke="#D8C7B2" stroke-width="1.1" />
          <line x1="106" y1="84" x2="264" y2="84" stroke="#E2D3C1" stroke-dasharray="3 3" />
          <line x1="106" y1="58" x2="264" y2="58" stroke="#E2D3C1" stroke-dasharray="3 3" />
          <line x1="106" y1="32" x2="264" y2="32" stroke="#E2D3C1" stroke-dasharray="3 3" />

          <path d="M 110 82 C 152 80, 198 76, 258 72" stroke="#B5A38E" stroke-width="1.4" stroke-dasharray="3 3" stroke-linecap="round" />
          <text x="236" y="81" fill="#807569" font-family="JetBrains Mono, monospace" font-size="6.8">START</text>

          <path d="M 110 82 C 148 76, 174 56, 204 49 C 228 43, 242 31, 258 27" stroke="#DFBAC1" stroke-width="2" stroke-linecap="round" />
          <path class="pcard-growth-curve" d="M 110 82 C 148 76, 174 56, 204 49 C 228 43, 242 31, 258 27" stroke="#174688" stroke-width="2.5" stroke-linecap="round" />
          <circle cx="110" cy="82" r="4" fill="#FAF5EE" stroke="#174688" stroke-width="1.8" />
          <circle cx="186" cy="54" r="4.5" fill="#FAF5EE" stroke="#174688" stroke-width="1.8" />
          <circle cx="258" cy="27" r="5.2" fill="#174688" stroke="#FAF5EE" stroke-width="1.8" />
          <text x="206" y="26" fill="#174688" font-family="JetBrains Mono, monospace" font-size="7" font-weight="700">GROWTH ↑</text>

          <g transform="translate(318, 59)">
            <circle cx="0" cy="0" r="24.5" fill="#cfe8ff" stroke="#DFBAC1" stroke-width="1.15" />
            <g class="pcard-loop-rotor">
              <circle cx="0" cy="0" r="19" fill="none" stroke="none" />
              <path d="M 0 -18.5 A 18.5 18.5 0 1 1 -16.8 -7.8" stroke="#174688" stroke-width="1.95" stroke-linecap="round" />
              <path d="M -20.2 -11.8 L -16.8 -7.4 L -12.4 -10.5" stroke="#174688" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" />
            </g>
            <text x="0" y="2.4" text-anchor="middle" fill="#5E1424" font-family="JetBrains Mono, monospace" font-size="6.3" font-weight="700">GROW</text>
          </g>
        </svg>
      `;
  }
}

const steps=[
 ['Assess','assess','Assess five skills','Look at speaking, interviews, group discussion, reading and writing to see where a student needs support.','Ira finds details in a text. When she speaks, she makes a case only for herself.'],
 ['Plan','understand','Set a personal goal','Turn the assessment into a short sequence of tasks built around one communication skill.','Ira’s goal is to explain how her idea could help a classmate.'],
 ['Practise','personalize','Practise with purpose','Work through the plan with examples from school life. Use a question to guide the next attempt.','“Who else could use ten more minutes in the library?”'],
 ['Reassess','practice','Reassess the skill','Try a similar task. Ask what changed and which prompts the student still needed.','Ira’s new answer includes everyone still waiting in the lunch queue.'],
 ['Adapt','reassess','Update the path','Set the next goal. See if the student can use the skill with a new audience and less help.','Next, Ira will pitch the idea to the librarian and respond to a concern.']
];
const deck=$('#cards'),wheel=$('#steps'),auto=$('#autoStep'),num=n=>String(n+1).padStart(2,'0');
let phase=0,turn=0,running=false,visible=false,timer;
steps.forEach(([name,icon,title,desc,detail],i)=>{
  const tab=node('button','');
  tab.id='stage-'+i;
  tab.setAttribute('role','tab');
  tab.setAttribute('aria-controls','phase-'+i);
  tab.innerHTML=svgIcon(icon)+'<span>'+name+'</span>';
  wheel.append(tab);
  const card=node('div','');
  card.id='phase-'+i;
  card.setAttribute('role','tabpanel');
  card.setAttribute('aria-labelledby',tab.id);
  card.innerHTML='<div class="stepName">Step '+num(i)+' / 05'+svgIcon(icon,23)+'</div><h3>'+title+'</h3><p>'+desc+'</p>'+renderProcessDiagramSvg(i)+'<div class="example"><b>Ira’s classroom</b>'+detail+'</div>';
  deck.append(card);
  tab.onclick=()=>choose(i);
});
function setPhase(i,animate=true) {
  const next=(i+5)%5;
  turn+=(next-phase+7)%5-2;
  phase=next;
  $('#dial').style.transform='rotate('+turn*72+'deg)';
  $('#tryPhase').textContent=['See Ira’s assessment','Open Ira’s plan','Try the practice tasks','Compare Ira’s answers','See Ira’s next goal'][phase]+' →';
  $('#tryPhase').onclick=()=>{
    running=false;clock();stopReading();
    branches[0]=0;
    const stage=[0,1,1,2,3][phase];
    showAttempt(0,stage===2);selectReading(0);
    if(stage%2)showStage(stage);
    const target=phase===2?$('#workbook input'):all('[data-milestone]')[stage];
    target.focus({preventScroll:true});
    $('#journey').scrollIntoView({block:'start'});
  };
  $('#loopSummary p').textContent=steps[phase][4];
  $('#hubStep').textContent=num(phase)+' · '+steps[phase][0];
  $('.count').textContent=num(phase)+' / 05';
  Array.from(wheel.children).forEach((tab,k)=>{
    const active=k===phase,card=deck.children[k];
    tab.setAttribute('aria-selected',String(active));
    tab.tabIndex=active?0:-1;
    card.dataset.position=String((k-phase+5)%5);
    card.setAttribute('aria-hidden',String(!active));
    card.tabIndex=active?0:-1;
    card.classList.toggle('turnPage',active && animate && !reduceMotion.matches);
  });
}
function clock(){
  clearTimeout(timer);
  auto.setAttribute('aria-pressed',String(running));
  auto.lastChild.textContent=running?'Pause':'Play loop';
  if(running&&visible&&!document.hidden&&!$('dialog[open]')){
    timer=setTimeout(()=>{setPhase(phase+1);clock()},5200);
  }
}
function choose(i){running=false;setPhase(i);clock()}
$('#backStep').onclick=()=>choose(phase-1);
$('#nextStep').onclick=()=>choose(phase+1);
auto.onclick=()=>{running=!running;clock()};
wheel.addEventListener('focusin',()=>{running=false;clock()});
deck.addEventListener('focusin',()=>{running=false;clock()});
$('.orbitGrid').addEventListener('keydown',event=>{
  if(!event.target.closest('#cards,#steps'))return;
  const dest={ArrowRight:phase+1,ArrowDown:phase+1,ArrowLeft:phase-1,ArrowUp:phase-1,Home:0,End:4}[event.key];
  if(dest===undefined)return;
  event.preventDefault();
  choose(dest);
  (event.target.closest('#steps')?wheel:deck).children[phase].focus({preventScroll:true});
});
let touch;
deck.addEventListener('pointerdown',e=>{if(e.isPrimary&&e.pointerType!=='mouse')touch=e});
deck.addEventListener('pointercancel',()=>{touch=null});
deck.addEventListener('pointerup',e=>{
  if(!touch||touch.pointerId!==e.pointerId)return;
  const dx=e.clientX-touch.clientX,dy=e.clientY-touch.clientY;
  if(Math.abs(dx)>45&&Math.abs(dx)>1.6*Math.abs(dy))choose(phase-Math.sign(dx));
  touch=null;
});
document.addEventListener('visibilitychange',clock);
all('dialog').forEach(d=>new MutationObserver(clock).observe(d,{attributes:true,attributeFilter:['open']}));
setPhase(0,false);
$('.orbit').hidden=false;
$('#loopFallback').remove();
new IntersectionObserver(([entry])=>{
  visible=entry.intersectionRatio>=.2;
  $('.orbitGrid').classList.toggle('inView',visible);
  clock();
},{threshold:[0,.2]}).observe($('.orbitGrid'));

})();


// A single table of contents follows the chapter labels. Its links work with
// history, direct URLs and the self-contained client copy.
(()=>{
 const panel=node('div','');
 panel.id='guideList';panel.hidden=true;
 panel.setAttribute('role','navigation');
 document.body.append(panel);
 const pause=$('#pauseFlight');
 let opener=null;
 function dismiss(restore=false){
  if(!opener)return;
  const previous=opener;
  panel.hidden=true;opener=null;
  previous.setAttribute('aria-expanded','false');
  if(restore)previous.focus({preventScroll:true});
 }
 function place(){
  if(!opener)return;
  const box=opener.getBoundingClientRect(),min=18;
  const width=document.documentElement.clientWidth;
  const bottom=innerHeight-12,head=$('header').getBoundingClientRect().bottom;
  const where=width<410?(width-panel.offsetWidth)/2:Math.max(min,Math.min(box.left-16,width-panel.offsetWidth-min));
  const below=bottom-box.bottom-6,above=box.top-6-head;
  const up=below<Math.min(280,panel.scrollHeight)&&above>below;
  panel.style.left=where+'px';
  panel.style.maxHeight=Math.max(90,up?above:below)+'px';
  panel.style.top=Math.max(4,Math.min(up?box.top-6-panel.offsetHeight:box.bottom+6,bottom-panel.offsetHeight))+'px';
 }
 for(const page of views.slice(1)){
  const stops=Array.from(page.children).map((block,i)=>({
   target:i===0?page:block,label:block.querySelector('.label')
  }));
  const names=stops.map(({label})=>label.textContent.trim());
  stops.forEach(({label},index)=>{
   const control=node('button',names[index]);
   control.type='button';control.className='guideTrigger';
   control.setAttribute('aria-controls',panel.id);
   control.setAttribute('aria-expanded','false');
   control.setAttribute('aria-label',names[index]+' · Jump to a section');
   label.replaceChildren(control);
   function open(){
    if(control===opener){dismiss(true);return}
    dismiss();opener=control;
    const title=node('div','');title.className='guideHead';
    const toggleFlight=node('button','');
    toggleFlight.type='button';
    const refresh=()=>{
      toggleFlight.hidden=reduceMotion.matches;
      toggleFlight.textContent=pause.textContent;
    };
    refresh();
    toggleFlight.onclick=()=>{pause.click();refresh()};
    title.append(node('strong',names[0]),toggleFlight);
    panel.replaceChildren(title);
    panel.setAttribute('aria-label',names[0]+' sections');
    for(const color of ['--skyTop','--skyBottom'])panel.style.setProperty(color,getComputedStyle(page).getPropertyValue(color));
    stops.forEach(({target},i)=>{
     const link=node('a',i?names[i]:'Back to the top');
     link.href='#'+target.id;
     link.dataset.order=i?String(i).padStart(2,'0'):'↑';
     if(i===index)link.setAttribute('aria-current','location');
     link.onclick=e=>{
      if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
      dismiss();
      const destination=i?target:page.querySelector('h1');
      destination.tabIndex=-1;destination.focus({preventScroll:true});
     };
     panel.append(link);
    });
    control.setAttribute('aria-expanded','true');
    panel.hidden=false;place();
    const chosen=panel.querySelector('[aria-current]');
    chosen.focus({preventScroll:true});
    panel.scrollTop=Math.max(0,chosen.offsetTop-panel.clientHeight/2);
   }
   control.onclick=open;
   control.onkeydown=e=>{
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
     e.preventDefault();open();
     if(opener)panel.querySelector(e.key==='ArrowDown'?'a':'a:last-child').focus();
    }
   };
  });
 }
 panel.onkeydown=e=>{
  const items=[...panel.querySelectorAll('button:not([hidden]),a')];
  const i=items.indexOf(e.target);
  if(e.key==='Tab'&&((e.shiftKey&&i===0)||(!e.shiftKey&&i===items.length-1))){
   dismiss(true);return;
  }
  const jump={ArrowDown:i+1,ArrowUp:i-1,Home:0,End:items.length-1}[e.key];
  if(jump!==undefined){e.preventDefault();items[(jump+items.length)%items.length].focus()}
 };
 document.addEventListener('keydown',e=>{if(opener&&e.key==='Escape'){e.preventDefault();dismiss(true)}});
 const outside=e=>{if(opener&&!panel.contains(e.target)&&!opener.contains(e.target))dismiss()};
 document.addEventListener('pointerdown',outside);
 document.addEventListener('focusin',outside);
 window.addEventListener('parrot:view',()=>dismiss());
 // Momentum and keyboard scrolling can continue briefly after the tap.
 // Keep the list anchored until the trigger actually leaves the viewport.
 let pendingPlace=0;
 window.addEventListener('scroll',()=>{
  if(!opener||pendingPlace)return;
  pendingPlace=requestAnimationFrame(()=>{
   pendingPlace=0;
   if(!opener)return;
   const r=opener.getBoundingClientRect();
   if(r.bottom<=$('header').getBoundingClientRect().bottom||r.top>=innerHeight)dismiss(true);
   else place();
  });
 },{passive:true});
 window.addEventListener('resize',place);
 reduceMotion.addEventListener('change',()=>dismiss(true));
})();

// The paper bird follows page landmarks. The wings hinge independently at
// the two shoulders while the tail counters each bank. No scroll trapping.
(()=>{
 const header=$('header'),bird=$('#airborne'),option=$('#pauseFlight');
 const wing=$('#nearWing'),far=$('#farWing'),tail=$('#rudder');
 const home=$('.flight'),end=$('.smallbird');
 let lineAfterLoop=Infinity,paused=false,route=[],sectionY=[],finish=0,start=0,active=-1;
 let frame=0,dirty=true,lastScroll=0,lastTime=0,beats=0,power=0,bank=0;
 const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
 const mix=(a,b,u)=>a+(b-a)*u;
 const smooth=u=>u*u*(3-2*u);
 const measure=e=>{const b=e.getBoundingClientRect();return {x:b.left+b.width/2,y:b.top+scrollY+b.height/2,w:b.width,h:b.height,top:b.top+scrollY}};
 // The bird flies across the clear space between exercises and shrinks into
 // the outer margin while someone reads. The two bookends are real images.
 let previousView=null,arrival=-1,approachWidth=0;
 function layoutChapter(W,H,phone,side){
   const origin=measure(shown.querySelector('.guideBird'));
   const destination=measure(shown.querySelector('.perch'));
   start=Math.max(0,origin.y-H*.7);
   finish=Math.max(start+2,document.documentElement.scrollHeight-H);
   const space=finish-start;
   approachWidth=W-origin.x;
   const margin=Math.min(90,side*.5);
   const tiny=clamp(margin*2,22,102);
   const center=H*.45;
   const sections=[...shown.querySelectorAll(':scope > section')];
   const lanes=sections.map(section=>{
    const content=section.matches('.chapterBlock')?section:section.querySelector('.chapterBlock');
    const top=measure(content).top;
    const pad=parseFloat(getComputedStyle(content).paddingTop);
    return {y:top+pad*.11,w:Math.min(phone?85:137,pad*1.32)};
   });
   route=[];
   function mark(s,x,y,w,d,r,bow=0){route.push({s,x,y,w,d,r,bow})}
   const edge=right=>right?W-margin:margin;
   let right=!phone;
   mark(start,origin.x,origin.y,origin.w,1,0);
   // Constrain the times as well as the coordinates. Very tall viewports
   // can see the start and end of the page at the same time.
   const reserve=Math.min(132,H*.16,space/(lanes.length*4+4));
   let previous=start;
   lanes.forEach((lane,i)=>{
     const at=clamp(lane.y-center,previous+3*reserve,finish-(lanes.length-i)*3*reserve);
     const span=Math.min(reserve,Math.max(1,(at-previous)*.32));
     const direction=right?1:-1;
     if(!i){
       const departure=Math.min((at-start-span)*.7,phone?135:210);
       mark(start+departure,edge(right),Math.min(origin.y+departure*1.28,lane.y-45),tiny,direction,10,-19);
     }
     mark(at-span,edge(right),lane.y,tiny,direction,-10);
     mark(at,W*.52,lane.y,lane.w,direction,0,-5);
     right=!right;
     mark(at+span,edge(right),lane.y,tiny,direction,10,4);
     previous=at;
   });
   const last=route.at(-1);
   mark(mix(last.s,finish,.64),edge(right),destination.y-12,tiny,right?1:-1,4);
   if(!right)mark(mix(last.s,finish,.83),W*.45,destination.y-3,Math.min(92,destination.w),-1,-5,-7);
   mark(finish,destination.x,destination.y,destination.w,1,0,-5);
 }
 function layout(){
   dirty=false;
   const W=document.documentElement.clientWidth,H=innerHeight,phone=W<=760;
   const side=Math.max(12,(W-$('.bar').offsetWidth)/2);
   if(shown!==homeView)return layoutChapter(W,H,phone,side);
   const a=measure(home),b=measure(end);
   const gap=Math.min(side*.5,83),tiny=clamp(2*gap-3,phone?39:56,115),large=phone?76:126;
   const line=(el)=>measure($(el)).top;
   const center=Math.min(H*.54,line('#classroom')*.58);
   const reader=line('.disciplines'),lesson=line('#classroom'),loop=line('#how');
   const school=line('#reports'),contact=line('#contact');
   sectionY=shortcuts.map(a=>line(a.hash));
   start=Math.max(0,a.y-H*.62);
   finish=Math.max(start+1,document.documentElement.scrollHeight-H);
   route=[];
   // Points use document coordinates, so landings stay put when content grows.
   function point(scroll,x,y,width,direction,angle,bow=0){
     route.push({s:scroll,x,y,w:width,d:direction,r:angle,bow});
   }
   const exit=Math.max(start+90,Math.min(reader-H*.43,lesson-center-Math.min(118,H*.135)-32));
   point(start,a.x,a.y,a.w,1,0);
   point(exit,W-gap,reader-66,tiny,1,-10,-32);
   function cross(top,padding,dir){
     const y=top+padding;
     const span=Math.min(118,H*.135);
     const left=dir===1;
     point(y-center-span,left?W-gap:gap,y,tiny,dir,-12);
     point(y-center,W*.5,y,large,dir,2,-5);
     point(y-center+span,left?gap:W-gap,y,tiny,dir,15,4);
   }
   cross(lesson,parseFloat(getComputedStyle($('#classroom')).paddingTop)*.48,1);
   point(loop-center-140,gap,loop-100,tiny,-1,-22);
   cross(loop,parseFloat(getComputedStyle($('.orbit')).paddingTop)*.5,-1);
   const middle=measure($('.orbitWheel'));
   point(middle.y-center,W-gap,middle.y,tiny,1,0);
   const story=line('#lab');
   lineAfterLoop=story;
   cross(story,parseFloat(getComputedStyle($('.story')).paddingTop)*.44,1);
   point(school-center-145,gap,school-83,tiny,-1,-12);
   cross(school,parseFloat(getComputedStyle($('#reports')).paddingTop)*.49,-1);
   cross(line('#faq'),parseFloat(getComputedStyle($('#faq')).paddingTop)*.46,1);
   // Finish at the exact position reserved for the illustration above the CTA.
   const arrive=clamp(b.y-H*.44,0,finish);
   point(arrive-Math.min(220,H*.27),gap,contact-36,tiny,-1,-14);
   point(arrive,b.x,b.y,b.w,1,0,-30);
   route=route.filter((p,i)=>i===0||p.s>start&&p.s<=arrive).sort((p,q)=>p.s-q.s);
 }
 function draw(y,dt,now) {
   if(arrival>=0){
     const f=clamp((now-arrival)/940,0,1),land=route[0];
     if(f<1&&y<2&&!paused&&!reduceMotion.matches){
       const t=1-(1-f)**2;
       const arc=Math.sin(Math.PI*t);
       const stroke=(1-Math.cos(f*Math.PI*7))*.42*(1-f);
       pose(land.x+approachWidth*(1-t),land.y-y-arc*Math.min(44,land.w*.32),land.w*(.46+.54*t),1,-8*arc,stroke);
       requestFrame();return;
     }
     arrival=-1;
   }
   const dy=y-lastScroll;
   const t=clamp(dt,1,45);
   const fly=!paused&&!reduceMotion.matches&&y>start+1&&y<route.at(-1).s-1;
   if(!fly){
     bird.setAttribute('hidden','');
     document.body.classList.remove('inFlight');
     power=0;bank=0;
     return;
   }
   const i=route.findIndex(p=>p.s>=y);
   if(i<1)return;
   const a=route[i-1],b=route[i];
   const u=clamp((y-a.s)/Math.max(1,b.s-a.s),0,1),v=smooth(u);
   const fade=Math.min(1,(y-start)/80,(route.at(-1).s-y)/85);
   power=mix(power,Math.min(1,Math.abs(dy)*20/t),1-Math.exp(-t/83));
   bank=mix(bank,clamp(dy*4/t,-1,1),1-Math.exp(-t/110));
   beats+=t*(.011+.008*power);
   const stroke=(1-Math.cos(beats))*.5*power*fade;
   const w=mix(a.w,b.w,v);
   const turn=a.d===b.d?a.d:a.d*Math.cos(Math.PI*smooth(clamp((u-.78)*5,0,1)));
   const flip=(turn<0?-1:1)*(.74+.26*Math.abs(turn));
   const x=mix(a.x,b.x,v);
   // Stay just inside the page edge at narrow widths.
   const lean=a.x===b.x?Math.sin(u*2*Math.PI)*Math.min(4,w*.07):0;
   const z=mix(a.y,b.y,u)-y+b.bow*Math.sin(u*Math.PI)+stroke*w*.045;
   const tilt=mix(a.r,b.r,v)-bank*fade*9+lean*2;
   pose(x+lean,z,w,flip,tilt,stroke,fade);
   if(power>.015||Math.abs(bank)>.015)requestFrame();
 }
 function pose(x,z,w,flip,tilt,stroke,fade=0){
   bird.removeAttribute('hidden');
   document.body.classList.add('inFlight');
   bird.style.transform='translate3d('+x+'px,'+z+'px,0) scale('+(w/820*flip)+','+w/820+') rotate('+tilt+'deg) translate(-410px,-320px)';
   wing.setAttribute('transform','translate(284 329) rotate('+(30*stroke)+') skewX('+(-10*stroke)+') scale(1 '+(1-1.14*stroke)+') translate(-284 -329)');
   far.setAttribute('transform','translate(308 274) rotate('+(-28*stroke)+') scale(1 '+(1-1.14*stroke)+') translate(-308 -274)');
   tail.setAttribute('transform','rotate('+(-9*stroke+bank*fade*5)+' 433 391)');
 }
 function update(now){
   frame=0;
   const y=Math.max(0,scrollY);
   header.classList.toggle('pinned',y>14);
   if(dirty)layout();
   if(shown!==homeView){
     draw(y,now-lastTime,now);
     lastTime=now;lastScroll=y;return;
   }
   const target=y+header.offsetHeight+55>=lineAfterLoop?-1:sectionY.filter(v=>v<=y+header.offsetHeight+55).length-1;
   if(target!==active){
     active=target;
     shortcuts.forEach((el,i)=>{if(i===active)el.setAttribute('aria-current','location');else el.removeAttribute('aria-current')});
   }
   draw(y,now-lastTime,now);
   lastTime=now;lastScroll=y;
 }
 function requestFrame(){if(!frame)frame=requestAnimationFrame(update)}
 function resize(){dirty=true;requestFrame()}
 function syncView(){
   option.hidden=reduceMotion.matches;
   bird.toggleAttribute('data-guide',shown!==homeView);
   if(shown!==previousView){
     previousView=shown;bank=power=0;lastScroll=scrollY;
     arrival=shown!==homeView&&!paused&&!reduceMotion.matches&&scrollY<2?performance.now():-1;
   }
   active=-2;resize();
 }
 window.addEventListener('parrot:view',syncView);
 syncView();
 option.onclick=()=>{
   paused=!paused;
   option.setAttribute('aria-pressed',String(paused));
   option.textContent=paused?'Enable flight':'Pause flight';
   requestFrame();
 };
 reduceMotion.addEventListener('change',syncView);
 window.addEventListener('scroll',requestFrame,{passive:true});
 window.addEventListener('resize',resize);
 window.addEventListener('pageshow',resize);
 const observer=new ResizeObserver(resize);
 all('[data-view]>section,.chapterSky,.chapterClose,footer,.flight').forEach(e=>observer.observe(e));
 requestFrame();
})();
