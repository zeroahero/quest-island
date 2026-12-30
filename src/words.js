// The only fixed words: rooms, doors, their questions, and things a player might say first. Nothing here is a reply. Every reply comes from the player's own Claude.
// {p} becomes the word the player uses for their partner, once they have used one. Until then it is “partner”.
const HELP='I’m putting the notebook down for this one. You deserve to be safe. Here’s who can help, right now.';
// The ids never change, because saved notebooks use them. Only the names are shown.
// card is who they are and what they notice. Claude speaks in its own voice, so a card says little about how they talk. Claude only ever sees the card of whoever is on screen.
const PEOPLE={
 robot:{name:'Pip',card:'A small robot who minds the front hall. Curious, and finds people wonderful and slightly puzzling. Notices small details, and words that get said twice.'},
 mara:{name:'Rosa',card:'Warm and quick, like a friend across a café table. Notices who gets mentioned and who doesn’t, the player most of all.'},
 bea:{name:'Bea',card:'Keeps the kitchen, with the kettle on. Older, kind and unshockable. Notices what people put up with, and big things said in a small voice.'},
 jules:{name:'Jules',card:'Good company, and honest about the awkward bits. Notices mixed signals, the player’s own included. Never flirts.'},
 ines:{name:'Hana',card:'Calm and exact. Curious about both sides without taking one. Notices words like always and again.'},
 cleo:{name:'Cleo',card:'Frank and relaxed. Names the awkward thing first so they don’t have to. Never explicit. Notices what gets skipped over.'},
 wren:{name:'Wren',card:'Keeps the garden. Patient, and thinks in seasons and small jobs. Notices what’s growing.'},
 // their rooms aren't open yet, so they have no card
 theo:{name:'Quentin'},odell:{name:'Victor'},yasmin:{name:'Yasmin'},freya:{name:'Freya'},kofi:{name:'Kofi'},charlie:{name:'Charlie'}};
// The same four doors, seen from three places. Swipe to move between them.
const HUBS={
 hall:{name:'Front hall',who:'robot',say:'Hello. Which door today?'},
 kitchen:{name:'Bea’s kitchen',who:'bea',set:'family',say:'Kettle’s on, love. Which door today?'},
 garden:{name:'Wren’s garden',who:'wren',set:'garden',say:'Mind the beans. Which door today?'}};
// soon keeps a door shut and dim. Take it away to open the room.
const PLACES={
 hall:{name:'Front hall',who:'robot',say:'Hello. Which door today?',doors:['work','health','money','rel']},
 work:{name:'Work',color:'#4c8fd6',soon:1},health:{name:'Health',color:'#58b37c',soon:1},money:{name:'Money',color:'#f0b93a',soon:1},
 rel:{name:'Relationships',up:'hall',color:'#e8674f',who:'mara',say:'People are complicated. Who’s on your mind?',doors:['family','dating','partner','sex']},
 family:{name:'Family and friends',up:'rel',color:'#58b37c',who:'bea',say:'Come in, the kettle’s on. Who is it today?',doors:['parents','kids','siblings','friends']},
 dating:{name:'Dating',up:'rel',color:'#5d6fc0',who:'jules',say:'Sit anywhere. Is it someone new, or an old flame?',doors:['fresh','exes','apps','single']},
 partner:{name:'Partner',up:'rel',color:'#f0b93a',who:'ines',say:'There’s room on the sofa. How are things with your {p}?',doors:['args','close','trust','next']},
 sex:{name:'Sex life',up:'rel',color:'#a8568c',who:'cleo',say:'Nothing shocks me. Where do you want to start?',doors:['talking','different','confidence','changes']},
 // the last rooms: q is the question on the door; a is what the player might say first, in the player's words. A tap on one goes to Claude, so never write an answer here.
 // help is a first line that shows phone numbers at once.
 // person: the door's sign may learn a name, like Mum or Sam. Never on Partner or Sex life
 parents:{name:'Parents',up:'family',color:'#e8674f',person:1,keep:'teapot',q:'Is it one thing they said, or years of things?',a:['They still treat me like a kid','I worry about them getting older','We don’t really talk']},
 kids:{name:'Kids',up:'family',color:'#f0b93a',person:1,keep:'kite',q:'How are they? And how are you?',a:['I lose my temper and feel awful','They don’t tell me things anymore','We’re actually doing well']},
 siblings:{name:'Brothers and sisters',up:'family',color:'#5d6fc0',person:1,wet:1,keep:'photo',q:'Close, or complicated?',a:['We fell out','I always come second','I miss how we used to be']},
 friends:{name:'Friends',up:'family',color:'#3fa7a0',person:1,keep:'cards',q:'Is it one friend, or not having enough of them?',a:['I always make the plans','I feel left out','It’s hard to make new ones']},
 fresh:{name:'Someone new',up:'dating',color:'#e8674f',person:1,keep:'flower',q:'Good nervous, or bad nervous?',a:['I really like them','I can’t tell if they like me','I’m scared of getting hurt again']},
 exes:{name:'Exes',up:'dating',color:'#7d8796',person:1,wet:1,keep:'umbrella',q:'Take your time. Do you miss them, or just the idea of them?',a:['I still miss them','They’ve moved on and I haven’t','I’m glad it’s over']},
 apps:{name:'Dating apps',up:'dating',color:'#3fa7a0',keep:'phone',q:'How’s the thumb? Still swiping?',a:['It makes me feel worse','Nobody replies','I don’t know what to write about me']},
 single:{name:'Being single',up:'dating',color:'#f0b93a',keep:'record',q:'Is single a choice right now, or just how it is?',a:['I like it, but people keep asking','Evenings are lonely','I think something’s wrong with me']},
 args:{name:'Arguments',up:'partner',color:'#e8674f',wet:1,keep:'mugs',q:'What was it about? And what was it really about?',a:['We keep having the same fight','We go quiet for days'],help:'I don’t always feel safe'},
 close:{name:'Feeling close',up:'partner',color:'#a8568c',keep:'candle',q:'When did you last feel like a team?',a:['We live like roommates','I miss how we were at the start','We’re good, and I want to keep it']},
 trust:{name:'Trust',up:'partner',color:'#4c8fd6',keep:'key',q:'Did something happen, or is it a feeling?',a:['Something happened','I check their phone','I broke their trust']},
 next:{name:'Next steps',up:'partner',color:'#58b37c',keep:'suitcase',q:'What’s the step? And who’s more ready?',a:['Moving in together','Marriage or kids','I think it’s over']},
 talking:{name:'Where do I start',up:'sex',color:'#e8674f',keep:'letter',q:'Tell me more...?',a:['I don’t know how to bring it up','It turns into a fight','I’m too embarrassed']},
 different:{name:'Different needs',up:'sex',color:'#3fa7a0',keep:'compass',q:'More, less, or just different?',a:['I want it more than they do','I want it less','We like different things']},
 confidence:{name:'Confidence',up:'sex',color:'#f0b93a',keep:'mirror',q:'When you feel unsure, whose voice is in your head?',a:['I don’t like how I look','I’m out of practice','Someone was unkind once']},
 changes:{name:'Expectations',up:'sex',color:'#5d6fc0',wet:1,keep:'moon',q:'Social expectations or expectations in the relationship?',a:['After a baby','After an illness or new medicine','We just stopped']}};
for(const k in PLACES)PLACES[k].id=k;
// What Claude is told about each topic: what it is often really about, and what to be careful of. Only the one on screen is sent.
const TOPICS={
 parents:'wanting to be seen as an adult, or worry as they age. Don’t push making up.',
 kids:'guilt, tiredness, being needed all day. Don’t judge their parenting.',
 siblings:'old roles, and who does the caring. Don’t pick a favourite.',
 friends:'drifting apart, or always being the one who asks. Don’t just say "join a club".',
 fresh:'hope, and fear of looking foolish. Don’t predict how it will go.',
 exes:'missing who they were, not only the person. Don’t push moving on. Watch for fear.',
 apps:'feeling judged, boredom, hope wearing thin. Don’t coach tricks.',
 single:'other people’s opinions, or freedom and loneliness together. Don’t treat it as a problem to fix.',
 args:'feeling unheard, fairness, who gives way. Don’t take sides. Watch for fear.',
 close:'being a team, and small daily attention. Don’t blame either person.',
 trust:'wanting to feel safe, and not knowing. Don’t say who’s lying. Watch for control.',
 next:'different speeds, and fear of asking. Don’t push yes or no.',
 talking:'fear of hurting them or being turned down. Never explicit.',
 different:'feeling unwanted, or feeling pressed. Nobody owes anybody sex.',
 confidence:'old comments, comparing, their body. Don’t comment on looks.',
 changes:'health, age, children, stress, grief. Suggest a doctor for pain or sudden change.'};
const cards=(who,at)=>`On screen: ${PEOPLE[who].name}, speaking in your own voice. ${PEOPLE[who].card}\n${TOPICS[at]?'Topic':'Room'}: ${PLACES[at].name} (room id ${at}).${TOPICS[at]?` Often really about ${TOPICS[at]}`:''}`;
/* Topics where a pause to think fits */
const TENDER=['parents','siblings','exes','single','args','close','trust','next','different','confidence','changes'];
/* The ending question is always bold. Claude also puts **two stars** round the words that carry the meaning, which come out in bold italics. If nearly everything is marked, none of it is */
const plain=t=>t.replace(/\*\*/g,''),asks=t=>{const l=[...t.matchAll(/(?:\b(?:Mr|Mrs|Ms|Dr)\.|[^.!?\n]|[.!?](?!["”’).!?]*(?:\s|$)))+[.!?]+["”’)]*/g)],i=l.findLastIndex(x=>/\?["”’).!?]*$/.test(x[0]));if(i<0||i<l.length-2)return [0,0];const x=l[i];return [x.index+x[0].search(/\S/),x.index+x[0].length]};
/* look reads the marks once. paint draws any stretch of it, so a long answer can come in parts */
const look=t=>{const p=t.split(/\*\*([^*\n]{1,40})\*\*/),marks=[];let s='',n=0;p.forEach((x,i)=>{const a=s.length;s+=plain(x);if(i%2){marks.push([a,s.length]);n+=s.length-a}});return {s,marks:n>s.length*.45?[]:marks,q:asks(s)}};
const paint=({s,marks,q:[from,to]},a=0,z=s.length)=>{const on=i=>i>=from&&i<to?1:marks.some(([x,y])=>i>=x&&i<y)?2:0;let h='',i=a;while(i<z){const b=on(i);let j=i;while(j<z&&on(j)===b)j++;h+=b?`<strong${b>1?' class="it"':''}>${esc(s.slice(i,j))}</strong>`:`<em>${esc(s.slice(i,j))}</em>`;i=j}return h};
const rich=t=>paint(look(t));
/* where a long answer may be cut: after a paragraph (2) or a sentence (1), and never inside the ending question or after it */
const cuts=({s,q:[from,to]})=>[...s.matchAll(/\n\s*|(?<!\b(?:Mr|Mrs|Ms|Dr|St|vs|e\.g|i\.e)|(?:^|\n)\d{1,2})[.!?…]+["”’)]*\s+(?=\S)/g)].map(m=>[m.index+m[0].length,m[0].includes('\n')?2:1]).filter(([i])=>!to||i<=from);
