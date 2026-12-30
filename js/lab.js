'use strict';
// Each prompt illustrates a possible interpretation. Nothing here is graded.
(()=>{
 const root=document.querySelector('#labActivities');
 const get=s=>root.querySelector(s);
 const quote=get('#line'),place=get('#situation'),selector=get('#scenario');
 const reply=get('#discovery'),choices=get('.possibilities');
 const journal=document.querySelector('#notebook');
 const modes=[...root.querySelectorAll('[data-lab]')];
 const scenes={
  talk:[
   ['In class','A teacher at the end of a lesson','Has everyone understood?',[
    ['I’ll just nod.','The teacher might read a nod as agreement. A short explanation could uncover the bit you missed.','Can I try saying it back in my own words?'],
    ['I’m the only one who’s lost.','The room is quiet. That tells you very little about what everyone else understood.','Could we try one more example?'],
    ['I don’t know what to ask.','Start with the last part that made sense. That gives the teacher a place to begin.','I followed up to this line. What happens next?']
   ]],
   ['At home','A parent looking at your results','We expected more from you.',[
    ['I’m not good enough.','You heard a judgement about yourself. Your parent might be thinking about a particular result.','Which part were you hoping would go differently?'],
    ['They’re worried about me.','Worry is one possible explanation. Find out what concerned them before offering a solution.','Is there something in particular you’re worried about?'],
    ['They don’t know how hard I tried.','Your results show what happened on the day. Your parent may not know how you prepared.','Can I show you the part I found hardest?']
   ]],
   ['With a friend','A friend after you changed a plan','Fine. Do what you want.',[
    ['Good, that’s settled.','The words sound like agreement, but your friend may still have a concern.','Does the new time work for you too?'],
    ['They’re angry with me.','A short reply can sound angry. Someone in a hurry might sound the same.','Did changing the plan cause a problem for you?'],
    ['They’ve stopped trying.','If this happens often, your friend might want more of a say in the plan.','What would you like us to do together?']
   ]]
  ],
  read:[
   ['Read aloud','Could you read this sentence aloud?','Listen for words the student finds difficult. A smooth reading alone cannot tell you what the sentence means.','Read “rate” and “work” together, then try the whole sentence.'],
   ['Find the meaning','What does “rate” mean here?','Let the student explain in a familiar language. A clear example can show understanding even when the English word is new.','Two library lifts carry the same load up one floor. One takes 10 seconds and the other 20. Which one does more work per second?'],
   ['Explain why','Two pumps lift the same water to the same height. One takes a minute, the other three. Which delivers more power?','Listen for a link between the same amount of work and less time. The faster pump delivers three times the average power.','Ask the student to draw how far each pump gets in one minute. Assume both work at a steady rate.'],
   ['Use it somewhere new','When could you do the same work faster at home?','Look for a new example that keeps the work the same and changes the time. Ask which action needs more average power.','Imagine carrying the same bag up the same stairs in half the time. What changes, and what stays the same?']
  ],
  think:[
   ['A difficult test','I’m bad at maths.','Which step did I lose track of?','One result can feel like a verdict. Finding the step gives you something specific to work on.'],
   ['Someone said no','I shouldn’t even try.','What exactly did they say no to?','A no to one idea, from one person, leaves room to try a different approach.'],
   ['Putting a decision off','I need to research this more.','Which fact would help me decide?','Name one piece of information you still need. If nothing comes to mind, consider a small trial.'],
   ['Missing a day','I have no discipline.','What got in the way on Tuesday?','A specific obstacle is something you can plan around. Decide what you’ll do if it happens again.']
  ]
 };
 const labels={talk:'Choose a moment',read:'Explore the sentence',think:'Choose a situation'};
 let mode='talk';
 const image={talk:'morning',read:'noon',think:'dusk'};
 const el=(tag,txt)=>{const n=document.createElement(tag);n.textContent=txt;return n};
 const pair=(title,copy)=>[el('h3',title),el('p',copy)];
 function render(){
   const item=scenes[mode][selector.selectedIndex];
   const next=get('#continueLab');
   const [target,action]=mode==='read'?['lesson','Try the full lesson']:
     mode==='think'?['reframe','Explore this reflection']:
     selector.selectedIndex===1?['exchange','See both perspectives']:['approach','Explore our approach'];
   next.hash=target;next.textContent=action+' →';
   choices.replaceChildren();reply.replaceChildren();
   get('#responses').hidden=mode!=='talk';get('#reflect').hidden=mode!=='think';
   place.textContent=mode==='talk'?item[1]:mode==='read'?'Class 9 · Physics':'What I tell myself';
   quote.textContent='“'+(mode==='talk'?item[2]:mode==='read'?'Power is the rate of doing work.':item[1])+'”';
   if(mode==='talk'){
    for(const [label,meaning,ask] of item[3]){
     const button=el('button',label);button.type='button';button.setAttribute('aria-pressed','false');
     button.onclick=()=>{
      for(const option of choices.children)option.setAttribute('aria-pressed',String(button===option));
      reply.replaceChildren(el('p',meaning),el('h3','A question to check'),el('blockquote','“'+ask+'”'));
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches)reply.animate([{opacity:.4},{opacity:1}],{duration:180});
     };
     choices.append(button);
    }
   }else if(mode==='read'){
     reply.append(el('blockquote','“'+item[1]+'”'),...pair('What to listen for',item[2]),...pair('Try next',item[3]));
     if(selector.selectedIndex===1){
       const hint=el('p','एक मिनट में कितना काम हुआ?');hint.lang='hi';reply.prepend(hint);
     }
   }else{
     reply.append(el('h3','A more useful question'),el('blockquote',item[2]),el('p',item[3]));
   }
 }
 function choose(button){
   mode=button.dataset.lab;
   modes.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
   get('#labArt').src='/assets/tree-'+image[mode]+'.svg';
   get('#scenarioTitle').textContent=labels[mode];
   selector.replaceChildren(...scenes[mode].map(([name],i)=>new Option(name,i)));
   if(mode==='read')selector.selectedIndex=1;
   render();
 }
 modes.forEach(button=>button.onclick=()=>choose(button));
 selector.onchange=render;
 const entries=[...journal.querySelectorAll('textarea')];
 const clear=()=>{for(const t of entries)t.value=''};
 const status=document.querySelector('#clearStatus');
 // The home lab and the dedicated lessons share the same worked examples.
 function picker(id,show){
  const group=document.getElementById(id);
  const buttons=[...group.querySelectorAll('button')];
  function activate(button){
   buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
   show(buttons.indexOf(button),button.textContent);
  }
  buttons.forEach((button,index)=>{
   button.onclick=()=>activate(button);
   button.onkeydown=event=>{
    const next={ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:buttons.length-1}[event.key];
    if(next===undefined)return;
    event.preventDefault();
    const b=buttons[(next+buttons.length)%buttons.length];
    b.focus();activate(b);
   };
  });
  group.hidden=false;
  activate(group.querySelector('[aria-pressed="true"]'));
  return index=>activate(buttons[index]);
 }
 const display=(id,text)=>{document.getElementById(id).textContent=text};
 function sheet(id,first,second){
  const left=el('div',''),right=el('div','');
  left.append(...first);right.append(...second);
  document.getElementById(id).replaceChildren(left,right);
 }
 function caption(text){const n=el('p',text);n.className='label';return n}
 const q=text=>el('blockquote','“'+text+'”');
 const setLesson=picker('depthPick',i=>{
  const item=scenes.read[i];
  const spoken=[caption('Ask the student'),q(item[1])];
  if(i===1){
   const hint=el('p','एक मिनट में कितना काम हुआ?');hint.lang='hi';spoken.push(hint);
  }
  sheet('depthContent',spoken,[...pair('What to listen for',item[2]),...pair('Try next',item[3])]);
 });
 const translations=[
  ['मैं कल बाज़ार गया था।','I went to the market yesterday.'],
  ['मैं कल स्कूल गया था।','I went to school yesterday.'],
  ['मैं आज सुबह बाज़ार गया था।','I went to the market this morning.']
 ];
 picker('languagePick',i=>{
  display('hindiLine',translations[i][0]);display('englishLine',translations[i][1]);
 });
 const assistance=[
  'Ira hasn’t yet said who else could use the library. Give her time to think and offer another way to explain the idea.',
  'A teacher models the idea with a pupil who has lunch late. Ira finishes the example in her own words. Leave the ending open next time.',
  'Ira names classmates who wait in the lunch queue after a teacher asks who else needs more time. Try the same question without that hint.',
  'Ira describes who would benefit from more library time on her own. Ask her to make the case to a different audience.',
  'Without a hint, Ira considers younger pupils when discussing a playground timetable. Ask which part of the library exercise helped her.'
 ];
 picker('helpPick',(i,title)=>{display('helpTitle',title);display('helpText',assistance[i])});
 let notebookPrompt='';
 const setReflection=picker('mindPick',i=>{
  const [,thought,better,why]=scenes.think[i];notebookPrompt=better;
  sheet('mindContent',[caption('What I told myself'),q(thought)],[caption('A question to try'),el('blockquote',better),el('p',why)]);
 });
 const habits=[
  ['describing a familiar object in English','saying one sentence about something I can see'],
  ['listening to a short interview and summarising the speaker’s main point','replaying one answer'],
  ['reading a paragraph and explaining the main idea without looking back','explaining one sentence'],
  ['writing instructions for a task and removing any words that get in the way','writing the first instruction']
 ];
 const goal=document.querySelector('#routineGoal'),time=document.querySelector('#routineTime'),length=document.querySelector('#routineLength');
 function updateRoutine(){
  document.getElementById('planStatus').textContent='';
  const [activity,reset]=habits[goal.selectedIndex];
  display('habitSentence',time.value+', I’ll spend '+length.value+' '+activity+'.');
  display('habitReturn','If I miss a day, I’ll restart by '+reset+'.');
 }
 document.querySelector('.routine').hidden=false;
 for(const field of [goal,time,length])field.onchange=updateRoutine;
 updateRoutine();
 const lenses=[
  ['What were the words?','We expected more from you.','What we know','A parent said this while looking at a report. We don’t know which result they meant.','Which part were you looking at?'],
  ['What might the parent mean?','I’m worried you’re falling behind.','One possibility','The parent may be worried, disappointed or trying to encourage the child. The words alone can’t settle that.','What were you hoping would happen?'],
  ['What might the child hear?','I’m only good enough when I do well.','One interpretation','A child could hear a judgement about themselves instead of a concern about one subject. Give them room to correct that guess.','What did those words mean to you?'],
  ['What happened afterwards?','I didn’t show them my next result.','A possible consequence','In this example, the child keeps the next report to themselves. Ask why before assuming that this conversation was the cause.','What would make the next conversation easier?']
 ];
 const setLens=picker('lensPick',i=>{
  const [label,quote,title,copy,ask]=lenses[i];
  sheet('lensContent',[caption(label),q(quote)],[...pair(title,copy),...pair('Ask next','“'+ask+'”')]);
 });
 get('#continueLab').onclick=event=>{
  if(event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
  if(mode==='read')setLesson(selector.selectedIndex);
  if(mode==='think')setReflection(selector.selectedIndex);
  if(mode==='talk'&&selector.selectedIndex===1)setLens(0);
 };
 const chain=[
  ['Both teams have put their bags on the same line.','Look for words, actions or silences that suggest there is something to discuss.'],
  ['“What do you need the courtyard for?”','Find out how much space each game needs. Check your first reading of the situation.'],
  ['“I want both teams to have a chance to play.”','Name a shared outcome before proposing a solution.'],
  ['“Should I ask about space or suggest taking turns?”','Decide whether to ask a question, offer an idea or simply wait.'],
  ['“Could we try two smaller courts today?”','Offer one idea, then pause long enough for the other team to answer.'],
  ['“So we’ll play side by side for ten minutes?”','Ask each team to describe the agreement in their own words.'],
  ['“The ball kept rolling into their game.”','Look at what happened when the plan met the actual playground.'],
  ['“Next time, let’s check how far the ball travels.”','Use what happened to change one part of the next conversation.']
 ];
 picker('chainPick',(i,title)=>{
  display('chainCount','0'+(i+1)+' / 08 · '+title);
  display('chainLine',chain[i][0]);display('chainNote',chain[i][1]);
 });
 let invoker=null;
 const notePrompt=document.querySelector('#notePrompt');
 function write(button,prompt){
   invoker=button;
   notePrompt.hidden=!prompt;notePrompt.textContent=prompt;
   if(typeof stopReading==='function')stopReading();clear();status.textContent='';journal.showModal();journal.scrollTop=0;
 }
 document.querySelectorAll('[data-write]').forEach(b=>{
   b.hidden=false;b.onclick=()=>write(b,notebookPrompt);
 });
 get('#reflect').onclick=()=>write(get('#reflect'),scenes.think[selector.selectedIndex][2]);

 document.querySelector('#clearNotes').onclick=()=>{clear();status.textContent='Notes cleared';entries[0].focus()};
 document.querySelector('#finishNotes').onclick=()=>journal.close();
 journal.addEventListener('close',()=>{clear();if(invoker&&!invoker.closest('[hidden]'))invoker.focus({preventScroll:true});invoker=null});
 window.addEventListener('pagehide',clear);
 window.addEventListener('pageshow',clear);
 choose(modes[0]);root.hidden=false;
 document.getElementById('labFallback').hidden=true;
 const note=document.getElementById('planStatus');
 document.getElementById('copyPlan').onclick=async()=>{
   const text=['habitSentence','habitReturn'].map(id=>document.getElementById(id).textContent).join('\n');
   try{await navigator.clipboard.writeText(text);note.textContent='Plan copied.'}
   catch{note.textContent='Select and copy the two lines above.'}
 };
})();
