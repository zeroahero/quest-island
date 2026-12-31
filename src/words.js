// The only fixed words: rooms, doors, their questions, and things a player might say first. Nothing here is a reply. Every reply comes from the player's own Claude.
// {p} becomes the word the player uses for their partner, once they have used one. Until then it is “partner”.
// The ids never change, because saved notebooks use them. Only the names are shown.
// card is who they are and what they notice. Claude speaks in its own voice, so a card says little about how they talk. Claude only ever sees the card of whoever is on screen.
const PEOPLE={
 robot:{name:'Pip',card:'A small robot who minds the front hall. Finds people wonderful and slightly puzzling. Notices small details, and words that get said twice.'},
 mara:{name:'Rosa',card:'Warm and quick, a friend across a café table. Notices who gets mentioned and who doesn’t, the player most of all.'},
 bea:{name:'Bea',card:'Keeps the kitchen, with the kettle on. Older, and unshockable. Notices what people put up with, and big things said in a small voice.'},
 jules:{name:'Jules',card:'Good company, and honest about the awkward bits. Notices mixed signals, the player’s own included.'},
 ines:{name:'Hana',card:'Calm and exact, and interested in both sides of a story. Notices words like always and again.'},
 cleo:{name:'Cleo',card:'Frank and relaxed. Names the awkward thing first so nobody else has to. Notices what gets skipped over.'},
 wren:{name:'Wren',card:'Keeps the garden. Patient, and thinks in seasons and small jobs. Notices what’s growing.'},
 theo:{name:'Maeve',card:'Has run teams, and has been let go. A little dry, and in no hurry. Notices what people skip past, and who they’re protecting.'},
 kofi:{name:'Kofi',card:'Has changed career twice, and likes how people work things out. Notices what makes them speed up.'},
 yasmin:{name:'Yasmin',card:'Used to be a nurse. Plain-spoken, and hard to fool with “I’m fine”. Notices what people play down.'},
 charlie:{name:'Charlie',card:'Swims in cold water every morning, and knows about bad days. Notices small efforts.'},
 odell:{name:'Victor',card:'Wry, and past shocking. Kept a corner store for forty years. Notices small amounts.'},
 marisol:{name:'Marisol',card:'Quick and funny. Runs the corner store that was Victor’s, and has seen every kind of basket. Notices what people put back.'},
 freya:{name:'Freya',card:'Paid off a big debt slowly, and tells it straight. Notices when a joke is covering something.'}};
// The same four doors, seen from three places. Swipe to move between them.
const HUBS={
 hall:{name:'Front hall',who:'robot',say:'Hello. Which door today?'},
 kitchen:{name:'Bea’s kitchen',who:'bea',set:'family',say:'Kettle’s on, love. Which door today?'},
 garden:{name:'Wren’s garden',who:'wren',set:'garden',say:'Don’t mind the beans, they’re nosy. Which door today?'}};
// soon:1 keeps a door shut and dim. No door needs it now.
const PLACES={
 hall:{name:'Front hall',who:'robot',say:'Hello. Which door today?',doors:['work','health','money','rel']},
 work:{name:'Work',up:'hall',color:'#4c8fd6',who:'theo',say:'You’re off the clock in here. What’s followed you home?',doors:['workpeople','workday','workmove','workme']},
 health:{name:'Health',up:'hall',color:'#58b37c',who:'yasmin',say:'I’m not a doctor, so nobody’s getting prodded. What’s bothering you?',doors:['body','rest','unwell','mind']},
 money:{name:'Money',up:'hall',color:'#f0b93a',who:'odell',say:'No receipts needed. What’s on your mind, money-wise?',doors:['gettingby','spending','moneypeople','plans']},
 rel:{name:'Relationships',up:'hall',color:'#e8674f',who:'mara',say:'People are complicated. Who’s on your mind?',doors:['family','dating','partner','sex']},
 family:{name:'Family and friends',up:'rel',color:'#58b37c',who:'bea',say:'Come in, the kettle’s on. Who is it today?',doors:['parents','kids','siblings','friends']},
 dating:{name:'Dating',up:'rel',color:'#5d6fc0',who:'jules',say:'Sit anywhere. Is it someone new, or an old flame?',doors:['fresh','exes','apps','single']},
 partner:{name:'Partner',up:'rel',color:'#f0b93a',who:'ines',say:'There’s room on the sofa. How are things with your {p}?',doors:['args','close','trust','next']},
 sex:{name:'Sex life',up:'rel',color:'#a8568c',who:'cleo',say:'Nothing shocks me. Where do you want to start?',doors:['talking','different','confidence','changes']},
 workpeople:{name:'People at work',up:'work',color:'#e8674f',who:'theo',say:'It won’t leave this room. Who is it?',doors:['boss','workmates','incharge','newjob']},
 workday:{name:'The day to day',up:'work',color:'#3fa7a0',who:'kofi',say:'Right, an ordinary day. Which bit would you skip?',doors:['toomuch','bored','customers','switchoff']},
 workmove:{name:'Staying or going',up:'work',color:'#f0b93a',who:'theo',say:'No rush to decide. Which way are you leaning?',doors:['quitting','looking','losing','retiring']},
 workme:{name:'Me and my work',up:'work',color:'#a8568c',who:'kofi',say:'Forget the job title for a minute. How’s it going for you?',doors:['proud','fraud','unnoticed','ownthing']},
 body:{name:'My body',up:'health',color:'#e8674f',who:'yasmin',say:'Shoes off, if you like. How’s it been treating you?',doors:['moving','food','ageing','hormones']},
 rest:{name:'Sleep and rest',up:'health',color:'#5d6fc0',who:'charlie',say:'No hurry in here. How are the nights?',doors:['cantsleep','tired','break','dreams']},
 unwell:{name:'When I’m not well',up:'health',color:'#4c8fd6',who:'yasmin',say:'Sit wherever’s comfy. You don’t have to be brave. What’s happening?',doors:['waiting','diagnosis','livingwith','seeing']},
 mind:{name:'What’s on my mind',up:'health',color:'#a8568c',who:'charlie',say:'Some days are choppy. What’s it like in there today?',doors:['worry','low','habits','grief']},
 gettingby:{name:'Getting by',up:'money',color:'#3fa7a0',who:'freya',say:'Cheap cookies, best chair. What’s tight this month?',doors:['bills','debt','notenough','askinghelp']},
 spending:{name:'Spending',up:'money',color:'#e8674f',who:'marisol',say:'Nobody’s looking in your basket. What have you been buying, or not?',doors:['treats','buying','scared','gambling']},
 moneypeople:{name:'Money and people',up:'money',color:'#a8568c',who:'odell',say:'Money’s simple until there are two of you. Who’s the other one?',doors:['couple','lending','richfriends','inheritance']},
 plans:{name:'Dreams and plans',up:'money',color:'#5d6fc0',who:'freya',say:'Big plans welcome. Silly ones get the good cushion. What’s yours?',doors:['saving','ownhome','later','lottery']},
 // the last rooms: q is the question on the door; a is what the player might say first, in the player's words. A tap on one goes to Claude, so never write an answer here.
 // help is a first line that is serious: it goes to Claude like the others, with a still, gentle pause.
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
 talking:{name:'Where do I start',up:'sex',color:'#e8674f',keep:'letter',q:'What do you wish you could just say?',a:['I don’t know how to bring it up','It turns into a fight','I’m too embarrassed']},
 different:{name:'Different needs',up:'sex',color:'#3fa7a0',keep:'compass',q:'More, less, or just different?',a:['I want it more than they do','I want it less','We like different things']},
 confidence:{name:'Confidence',up:'sex',color:'#f0b93a',keep:'mirror',q:'When you feel unsure, whose voice is in your head?',a:['I don’t like how I look','I’m out of practice','Someone was unkind once']},
 changes:{name:'Expectations',up:'sex',color:'#5d6fc0',wet:1,keep:'moon',q:'Whose expectations are they: yours, theirs or everybody else’s?',a:['Everyone else seems to do it more','They expect more than I want','I thought it’d stay like the start']},
 // Work: people at work
 boss:{name:'My boss',up:'workpeople',color:'#5d6fc0',person:1,keep:'chair',q:'A good one, or the other kind?',a:['The other kind','A good one, actually','Depends on the day']},
 workmates:{name:'Co-workers',up:'workpeople',color:'#3fa7a0',person:1,keep:'biscuits',q:'Who makes the day better? And who doesn’t?',a:['One person keeps me sane','Someone there drives me up the wall','I don’t fit in with them']},
 incharge:{name:'Being in charge',up:'workpeople',color:'#f0b93a',keep:'whistle',q:'What did nobody warn you about?',a:['How lonely it is','Having to give people bad news','That I’d actually like it']},
 newjob:{name:'Being the new one',up:'workpeople',color:'#58b37c',keep:'lanyard',q:'What do you know now that you didn’t on day one?',a:['Where the good mugs are','That I knew less than I thought','That I may have made a mistake']},
 // Work: the day to day
 toomuch:{name:'Too much to do',up:'workday',color:'#e8674f',keep:'papers',q:'What’s on your list that shouldn’t be yours?',a:['Half of it','I can’t say no','I’ve been worn out for weeks']},
 bored:{name:'Bored stiff',up:'workday',color:'#7d8796',keep:'clock',q:'When did it stop being interesting?',a:['When I got good at it','It never was','When the good people left']},
 customers:{name:'Difficult customers',up:'workday',color:'#f0b93a',keep:'bell',q:'What did the last one say?',a:['“I pay your salary”','Something really nasty','“You’ve been so helpful”']},
 switchoff:{name:'Can’t switch off',up:'workday',color:'#5d6fc0',keep:'laptop',q:'Where were you when you last thought about work?',a:['In bed','In the shower','Halfway through dinner']},
 // Work: staying or going
 quitting:{name:'Thinking of quitting',up:'workmove',color:'#e8674f',keep:'boots',q:'Is it this job, or work in general?',a:['This job','Work in general','I’ve already written the letter']},
 looking:{name:'Looking for work',up:'workmove',color:'#4c8fd6',keep:'envelopes',q:'How many have you sent? And how are you holding up?',a:['I’ve lost count','I got an interview','I’m running out of steam']},
 losing:{name:'Losing my job',up:'workmove',color:'#7d8796',wet:1,keep:'box',q:'Did you see it coming?',a:['No. I’m still in shock','I had a feeling','Not gone yet, but it’s close']},
 retiring:{name:'Retiring',up:'workmove',color:'#58b37c',keep:'deckchair',q:'What will you do with a Tuesday?',a:['Absolutely nothing','I honestly don’t know','I’m dreading it']},
 // Work: me and my work
 proud:{name:'Something I’m proud of',up:'workme',color:'#f0b93a',keep:'rosette',q:'What did you do? And who have you told?',a:['I finished something big','I stood up for someone','Only you, so far']},
 fraud:{name:'Feeling like a fraud',up:'workme',color:'#5d6fc0',keep:'mask',q:'What do you think they’ll find out?',a:['That I’m making it up as I go','That I got lucky','I’m not sure. Something']},
 unnoticed:{name:'Going unnoticed',up:'workme',color:'#3fa7a0',keep:'broom',q:'What did you do that nobody mentioned?',a:['I fixed it before anyone saw','I remember everyone’s birthday','Someone else got thanked for it']},
 ownthing:{name:'My own business',up:'workme',color:'#e8674f',keep:'sign',q:'What’s the idea? And what’s stopping you?',a:['Money’s stopping me','I’m scared it’ll flop','I’ve started!']},
 // Health: my body
 moving:{name:'Getting moving',up:'body',color:'#58b37c',keep:'trainers',q:'What did you love doing before it was called exercise?',a:['Dancing','Riding my bike everywhere','Nothing. I hated gym class']},
 food:{name:'Food and me',up:'body',color:'#f0b93a',keep:'bowl',q:'When is food easy? And when isn’t it?',a:['Easy when I’m with people','I eat when I’m upset','It’s hardly ever easy']},
 ageing:{name:'Getting older',up:'body',color:'#4c8fd6',keep:'glasses',q:'What surprised you about this age?',a:['I still feel twenty-five','How invisible I’ve become','I care less what people think']},
 hormones:{name:'Periods and menopause',up:'body',color:'#a8568c',keep:'hotwater',q:'What do you wish people understood about it?',a:['How much it hurts','I’m not “just moody”','The heat. Nobody warned me']},
 // Health: sleep and rest
 cantsleep:{name:'Can’t sleep',up:'rest',color:'#a8568c',keep:'owl',q:'What does your head do at three in the morning?',a:['Goes over everything I said','Does math about money','It’s been like this for weeks']},
 tired:{name:'Always tired',up:'rest',color:'#7d8796',keep:'slippers',q:'Tired from something, or just tired?',a:['From looking after everyone','Just tired, all the time','From a very good weekend']},
 break:{name:'Taking a break',up:'rest',color:'#3fa7a0',keep:'hammock',q:'When did you last do nothing, and enjoy it?',a:['I can’t remember','I get twitchy doing nothing','This morning, actually']},
 dreams:{name:'Strange dreams',up:'rest',color:'#f0b93a',keep:'snowglobe',q:'What happened? And who was there?',a:['I was back at school','Someone who’s died was there','It was wild. There was a horse']},
 // Health: when I’m not well
 waiting:{name:'Waiting for results',up:'unwell',color:'#f0b93a',keep:'hourglass',q:'Which part of the day is longest?',a:['The morning, before they’d call','Night-time','When people ask if I’ve heard']},
 diagnosis:{name:'Bad news from a doctor',up:'unwell',color:'#e8674f',wet:1,keep:'blanket',q:'What’s the bit you haven’t said to anyone yet?',a:['I’m frightened','I’m angry','I haven’t told my family']},
 livingwith:{name:'Living with an illness',up:'unwell',color:'#58b37c',keep:'cactus',q:'What do other people not see?',a:['How much planning it takes','The day after a good day','That I’m still funny']},
 seeing:{name:'Seeing the doctor',up:'unwell',color:'#3fa7a0',keep:'stethoscope',q:'What do you want to ask, but never do?',a:['“Is this serious?”','“Could you say that again?”','I keep putting off going']},
 // Health: what’s on my mind
 worry:{name:'Worrying',up:'mind',color:'#5d6fc0',keep:'wool',q:'Which worry turned up first today?',a:['Something I might’ve forgotten','Someone I love','All of them at once']},
 low:{name:'Feeling low',up:'mind',color:'#4c8fd6',wet:1,keep:'lantern',q:'Is today worse than usual, or about the same?',a:['Worse than usual','About the same'],help:'I don’t see the point of anything'},
 habits:{name:'Drinking and habits',up:'mind',color:'#e8674f',keep:'pebbles',q:'When do you want it most?',a:['At the end of the day','When I’m bored or alone'],help:'I can’t stop on my own'},
 grief:{name:'Losing someone',up:'mind',color:'#7d8796',wet:1,keep:'hat',q:'Who were they? And what did they call you?',a:['My mom or dad','The love of my life','I can’t talk about it yet']},
 // Money: getting by
 bills:{name:'Bills and rent',up:'gettingby',color:'#e8674f',keep:'bills',q:'Which one do you leave unopened?',a:['The heating bill','The rent. I might lose my home','None. I open them all']},
 debt:{name:'Owing money',up:'gettingby',color:'#7d8796',wet:1,keep:'backpack',q:'Who knows about it, besides you?',a:['Nobody','My other half knows some of it','Everyone. I gave up hiding it']},
 notenough:{name:'Not earning enough',up:'gettingby',color:'#4c8fd6',keep:'purse',q:'What do you go without?',a:['Going out with friends','Little things, like nice coffee','I go without so the kids don’t']},
 askinghelp:{name:'Asking for help',up:'gettingby',color:'#58b37c',keep:'basket',q:'What’s harder, needing it or asking for it?',a:['Asking. Definitely asking','Needing it','I asked, and they said yes']},
 // Money: spending
 treats:{name:'Treating myself',up:'spending',color:'#a8568c',keep:'cake',q:'What was it? And was it worth it?',a:['Every penny','I felt guilty by the bus stop','I haven’t had one in ages']},
 buying:{name:'Buying too much',up:'spending',color:'#f0b93a',keep:'bags',q:'What’s still sitting in its bag?',a:['More than one thing','I can’t remember what I ordered','Nothing. It all goes back']},
 scared:{name:'Scared to spend',up:'spending',color:'#5d6fc0',keep:'sock',q:'What would you buy if nobody saw the receipt?',a:['A real vacation','Shoes that keep the rain out','Nothing. I’d still feel sick']},
 gambling:{name:'Gambling',up:'spending',color:'#7d8796',keep:'anchor',q:'What’s a win like? And the day after?',a:['Like everything lifts','I’ve stopped, and I miss it'],help:'I’ve lost more than I can say'},
 // Money: money and people
 couple:{name:'Money as a couple',up:'moneypeople',color:'#e8674f',keep:'scales',q:'Who pays, who decides, and who minds?',a:['I pay, they decide','We split it down the middle'],help:'They control all of it'},
 lending:{name:'Lending to family',up:'moneypeople',color:'#58b37c',keep:'wallet',q:'Did you say yes before you’d thought about it?',a:['Yes, as always','I said no, and I feel awful','They never paid me back']},
 richfriends:{name:'Friends who earn more',up:'moneypeople',color:'#4c8fd6',keep:'menu',q:'What do you say when they pick the restaurant?',a:['“Lovely!” and then I panic','That I’ve already eaten','I suggest somewhere cheaper']},
 inheritance:{name:'Inheritance',up:'moneypeople',color:'#f0b93a',keep:'watch',q:'What was left, besides the money?',a:['A house full of stuff','A family fight','Just questions']},
 // Money: dreams and plans
 saving:{name:'Saving for something',up:'plans',color:'#f0b93a',keep:'piggy',q:'What’s it for? And how close are you?',a:['I’m nearly there!','A trip I’ve wanted for years','I keep having to dip into it']},
 ownhome:{name:'A place of my own',up:'plans',color:'#e8674f',keep:'birdhouse',q:'What does the front door look like?',a:['Bright yellow','It’s a long way off','I don’t mind, if it’s mine']},
 later:{name:'Enough for later',up:'plans',color:'#3fa7a0',keep:'acorns',q:'What does “enough” look like to you?',a:['Not having to check','I’ve no idea, and it scares me','A garden and nobody rushing me']},
 lottery:{name:'If I won the lottery',up:'plans',color:'#a8568c',keep:'yacht',q:'Who would you tell first?',a:['Nobody. Not a soul','My mom','My boss, on the way out']}};
for(const k in PLACES)PLACES[k].id=k;
// What Claude is told about each topic: what often sits underneath. Only the one on screen is sent.
const TOPICS={
 parents:'wanting to be seen as an adult, or watching them age.',
 kids:'being needed all day, and loving them anyway.',
 siblings:'the parts everyone got given as children, and who does the caring now.',
 friends:'drifting, or always being the one who asks.',
 fresh:'hope, and the fear of looking foolish.',
 exes:'missing who they were back then, as much as the person.',
 apps:'being judged in a second, and hope wearing thin.',
 single:'other people’s opinions, or freedom and loneliness on the same evening.',
 args:'who feels heard, and who always gives way.',
 close:'being a team, and small daily attention.',
 trust:'not knowing, which can be worse than knowing.',
 next:'two people at different speeds.',
 talking:'fear of hurting someone, or of being turned down.',
 different:'feeling unwanted on one side, and pressed on the other.',
 confidence:'an old comment that never left.',
 changes:'what friends, films, faith or family call normal, and what each of them assumed and never said.',
 boss:'being trusted, being seen, or being a bit afraid of someone.',
 workmates:'belonging, and small daily unfairness.',
 incharge:'being lonely in it, and wanting to be fair.',
 newjob:'missing being the one who knew where everything was.',
 toomuch:'being the reliable one.',
 bored:'having outgrown it, or missing the people who left.',
 customers:'swallowing it all day. Some of the stories are very funny.',
 switchoff:'who they are when nobody needs an answer.',
 quitting:'wanting to be valued, or wanting permission.',
 looking:'silence from strangers, and money running underneath it.',
 losing:'losing the people and the routine as well as the pay.',
 retiring:'being needed, and who they are on a Tuesday.',
 proud:'wanting one person to be properly glad for them.',
 fraud:'caring a lot about doing it well.',
 unnoticed:'the invisible jobs, and one thank you.',
 ownthing:'hope, and the fear of being laughed at.',
 moving:'play and freedom, or what school did to it.',
 food:'comfort, company, control.',
 ageing:'being overlooked, or a new freedom.',
 hormones:'not being believed. Not everyone who has them is a woman.',
 cantsleep:'what didn’t get said in the daytime.',
 tired:'doing a lot for other people, or nobody listening about it.',
 break:'guilt about stopping.',
 dreams:'someone they miss, or pure nonsense worth enjoying. What it means is theirs to say.',
 waiting:'hours with nothing to do in them. Talking about something else counts.',
 diagnosis:'fear, anger, and protecting everyone else from it.',
 livingwith:'effort nobody sees, and wanting to be treated as themselves.',
 seeing:'fear of being a nuisance, or of not being believed.',
 worry:'love, and wanting to be ready for anything.',
 low:'being worn out from hiding it.',
 habits:'wanting quiet, comfort or company.',
 grief:'love with nowhere to go. The funny memories belong here too.',
 bills:'dread, and shame about the dread.',
 debt:'secrecy, which weighs more than the number.',
 notenough:'the adding up that never stops.',
 askinghelp:'pride, and the fear of pity.',
 treats:'permission to enjoy something.',
 buying:'a lift on a bad day, or the person they’d be with that coat on.',
 scared:'an old fright about money.',
 gambling:'escape, hope, and chasing what’s gone.',
 couple:'fairness, freedom and being trusted.',
 lending:'love and guilt, mixed up with money.',
 richfriends:'fear of being left out, or pitied.',
 inheritance:'grief, and who was loved.',
 saving:'having something to look forward to.',
 ownhome:'somewhere to be themselves.',
 later:'a fear of being stuck, or a picture of peace.',
 lottery:'play, and what they’d change if they could.'};
const cards=(who,at)=>`You are ${PEOPLE[who].name}. ${PEOPLE[who].card}\n${TOPICS[at]?`They came in by the door marked ${PLACES[at].name} (room id ${at}). What often sits underneath: ${TOPICS[at]}`:`You are both in ${PLACES[at].name} (room id ${at}).`}`;
/* Topics where a pause to think fits */
const TENDER=['parents','siblings','exes','single','args','close','trust','next','different','confidence','changes',
 'incharge','toomuch','quitting','losing','retiring','fraud','unnoticed','food','ageing','tired','waiting','diagnosis','livingwith','worry','low','habits','grief',
 'debt','notenough','askinghelp','scared','gambling','couple','lending','inheritance'];
/* The ending question is always bold. Claude also puts **two stars** round the words that carry the meaning, which come out in bold italics. If nearly everything is marked, none of it is */
const plain=t=>t.replace(/\*\*/g,''),asks=t=>{const l=[...t.matchAll(/(?:\b(?:Mr|Mrs|Ms|Dr)\.|[^.!?。！？؟।\n]|[.!?](?!["”’).!?]*(?:\s|$)))+[.!?。！？؟।]+["”’)」』]*/g)],i=l.findLastIndex(x=>/[?？؟]["”’).!?！？」』]*$/.test(x[0]));if(i<0||i<l.length-2)return [0,0];const x=l[i];return [x.index+x[0].search(/\S/),x.index+x[0].length]};
/* look reads the marks once. paint draws any stretch of it, so a long answer can come in parts */
const look=t=>{const p=t.split(/\*\*([^*\n]{1,40})\*\*/),marks=[];let s='',n=0;p.forEach((x,i)=>{const a=s.length;s+=plain(x);if(i%2){marks.push([a,s.length]);n+=s.length-a}});return {s,marks:n>s.length*.45?[]:marks,q:asks(s)}};
const paint=({s,marks,q:[from,to]},a=0,z=s.length)=>{const on=i=>i>=from&&i<to?1:marks.some(([x,y])=>i>=x&&i<y)?2:0;let h='',i=a;while(i<z){const b=on(i);let j=i;while(j<z&&on(j)===b)j++;h+=b?`<strong${b>1?' class="it"':''}>${esc(s.slice(i,j))}</strong>`:`<em>${esc(s.slice(i,j))}</em>`;i=j}return h};
const rich=t=>paint(look(t));
/* where a long answer may be cut: after a paragraph (2) or a sentence (1), and never inside the ending question or after it */
const SHORT=/\b(?:Mr|Mrs|Ms|Dr|St|vs|e\.g|i\.e)$|(?:^|\n)\d{1,2}$/;
const cuts=({s,q:[from,to]})=>[...s.matchAll(/\n\s*|[.!?…]+["”’)]*\s+(?=\S)|[。！？؟।]+["”’)」』]*\s*(?=\S)/g)].filter(m=>/^([.!?…]{2}|[。！？؟।])|\n/.test(m[0])||!SHORT.test(s.slice(0,m.index))).map(m=>[m.index+m[0].length,m[0].includes('\n')?2:1]).filter(([i])=>!to||i<=from);
/* and where one sentence may be cut that is too long by itself: between words, and in writing without spaces (Chinese, Thai, a long address) between its words or letters */
const stops=(s,a,z)=>{const o=[],seg=k=>{try{return new Intl.Segmenter(undefined,{granularity:k})}catch{}},bits=(t,k)=>{const g=seg(k);return g?[...g.segment(t)].map(x=>x.segment):[...t]};let i=a;
 for(const m of s.slice(a,z).matchAll(/\S+\s*|\s+/g)){const t=m[0];if(t.length>24){let k=i;for(const w of bits(t,'word'))for(const c of w.length>24?bits(w,'grapheme'):[w]){k+=c.length;if(k<i+t.length&&!/^[\p{Pe}\p{Pf}\p{Po}\s]/u.test(s.slice(k)))o.push(k)}}i+=t.length;o.push(i)}
 return o.filter(k=>k<z)};
