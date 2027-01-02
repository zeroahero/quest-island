/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */
(()=>{'use strict';
/* SIM: the rules. No page, no clock, no chance outside the seeded numbers. Runs alone in Node. */
/* GUESTS. p: what they wear (s stripes, o spots, z zigzags). h: a hat. t: how rare, 0 is in everybody's first book.
   m and s: what the card says in short. d: what it says in full. f: what they do to the laugh. w: the ways to win it helps. */
const B=BigInt,PAT={s:'stripes',o:'spots',z:'zigzags'};
const G={
/* the first twelve */
pim:{n:'Aunt Pim',p:'s',t:0,m:'+3',d:'Adds 3.',q:'Laughs first, asks later.',f:c=>c.add(3),w:'add'},
oblong:{n:'Mr. Oblong',p:'o',t:0,m:'+4',d:'Adds 4.',q:'Once smiled at a bridge.',f:c=>c.add(4),w:'add'},
cone:{n:'Colonel Cone',p:'s',h:1,t:0,m:'+5',d:'Adds 5.',q:'Retired from nothing in particular.',f:c=>c.add(5),w:'add hat'},
dot:{n:'Dot',p:'o',t:0,m:'+2',s:'hat +7',d:'Adds 2. Beside a hat, adds 7.',q:'Has never owned a hat. Talks of little else.',f:c=>c.add(c.beside(c.hat)?7:2),w:'hat'},
hoop:{n:'Mrs. Hoop',p:'z',t:0,m:'×2',d:'Doubles it.',q:'Everything is twice as funny to her.',f:c=>c.mul(2),w:'mul'},
knob:{n:'Herr Knob',p:'s',t:0,m:'×3',s:'last',d:'In the last chair, makes it three times as big. Anywhere else, adds 2.',q:'Gets the joke eventually.',f:c=>c.last?c.mul(3):c.add(2),w:'mul'},
pleat:{n:'Miss Pleat',p:'z',t:0,m:'+8',s:'first',d:'In the first chair, adds 8. Anywhere else, adds 2.',q:'Always early. Always hungry.',f:c=>c.add(c.first?8:2),w:'add'},
bobbin:{n:'Tante Bobbin',p:'z',h:1,t:0,m:'+2',s:'a hat',d:'Adds 2 for every hat at the table, hers too.',q:'Counts hats in church.',f:c=>c.add(2*c.all(c.hat)),w:'hat'},
echo:{n:'Cousin Echo',p:'o',t:0,m:'again',d:'The guest before laughs again.',q:'Laughs again. Laughs again.',f:c=>c.again(c.prev()),w:'echo'},
otto:{n:'Little Otto',p:'z',t:0,m:'+2',s:'a laugh',d:'Adds 2 for every laugh before his.',q:'Waits for his turn, then takes two.',f:c=>c.add(2*c.laughs),w:'echo'},
button:{n:'Mr. Button',p:'o',h:1,t:0,m:'later',s:'+8',d:'Holds it in. The next course starts 8 bigger.',q:'Held one in from March to June.',f:c=>c.later(8),w:'hold'},
ruff:{n:'Lady Ruff',p:'s',h:1,t:0,m:'×2',s:'odd',d:'Doubles it if the number is odd. If it is even, adds 3.',q:'Only laughs at things that are slightly off.',f:c=>c.odd?c.mul(2):c.add(3),w:'num'},

/* hats */
brim:{n:'Madame Brim',p:'z',h:1,t:1,m:'×2',s:'by a hat',d:'Doubles it beside a hat. Otherwise adds 4.',q:'Her hat has its own chair at home.',f:c=>c.beside(c.hat)?c.mul(2):c.add(4),w:'hat'},
hal:{n:'Hat-Check Hal',p:'o',t:1,m:'hats',s:'+4',d:'Adds 4, and lends a hat to the guests beside him.',q:'None of them are his.',f:c=>{c.add(4);c.give(c.i-1);c.give(c.i+1)},w:'hat'},
crown:{n:'Old Mrs. Steeple',p:'s',h:1,t:1,m:'+4',s:'a hat',d:'Adds 4 for every hat at the table, hers too.',q:'You can see her from the next village.',f:c=>c.add(4*c.all(c.hat)),w:'hat'},
fez:{n:'The Brothers Lid',p:'o',h:1,t:2,m:'×3',s:'2 hats',d:'Three times as big with a hat on both sides. Otherwise doubles it.',q:'One brother. Two hats. Long story.',f:c=>c.mul(c.hat(c.i-1)&&c.hat(c.i+1)?3:2),w:'hat'},
tower:{n:'Miss Tower',p:'z',h:1,t:3,m:'×hats',d:'As many times as big as there are hats at the table.',q:'Ducks under the moon.',f:c=>c.mul(Math.max(1,c.all(c.hat))),w:'hat'},
bare:{n:'Bare-Headed Ben',p:'s',t:2,m:'×3',s:'no hats',d:'Three times as big if nobody at the table has a hat. Otherwise adds 3.',q:'Lost a hat once. Never speaks of it.',f:c=>c.all(c.hat)?c.add(3):c.mul(3),w:'pat'},

/* stripes, spots, zigzags */
ned:{n:'Ned Awning',p:'s',t:1,m:'+4',s:'stripes',d:'Adds 4 for every guest in stripes, himself too.',q:'Folds away in the rain.',f:c=>c.add(4*c.all(c.pat('s'))),w:'pat s'},
speck:{n:'Miss Speck',p:'o',t:1,m:'+4',s:'spots',d:'Adds 4 for every guest in spots, herself too.',q:'It is not a rash. It is a choice.',f:c=>c.add(4*c.all(c.pat('o'))),w:'pat o'},
zig:{n:'Young Zig',p:'z',t:1,m:'+4',s:'zigzags',d:'Adds 4 for every guest in zigzags, himself too.',q:'Takes the long way to the salt.',f:c=>c.add(4*c.all(c.pat('z'))),w:'pat z'},
deck:{n:'Lady Deckchair',p:'s',t:3,h:1,m:'×stripes',d:'As many times as big as there are guests in stripes.',q:'Collapses without warning.',f:c=>c.mul(Math.max(1,c.all(c.pat('s')))),w:'pat s'},
domino:{n:'Sir Domino',p:'o',t:3,m:'×spots',d:'As many times as big as there are guests in spots.',q:'When he goes, they all go.',f:c=>c.mul(Math.max(1,c.all(c.pat('o')))),w:'pat o'},
bolt:{n:'Madame Bolt',p:'z',t:3,m:'×zigzags',d:'As many times as big as there are guests in zigzags.',q:'Arrives twice: once to see, once to hear.',f:c=>c.mul(Math.max(1,c.all(c.pat('z')))),w:'pat z'},
same:{n:'The Lookalike',p:'s',t:2,m:'×3',s:'same',d:'Three times as big if the guest before wears the same pattern. Otherwise adds 4.',q:'Waves at mirrors.',f:c=>{const j=c.prev();j>=0&&c.g(j).p===c.who.p?c.mul(3):c.add(4)},w:'pat s'},
mixed:{n:'Motley Jo',p:'z',h:1,t:2,m:'×3',s:'all 3',d:'Three times as big with stripes, spots and zigzags at the table. Otherwise adds 4.',q:'Gets dressed in the dark. Likes the result.',f:c=>['s','o','z'].every(k=>c.all(c.pat(k)))?c.mul(3):c.add(4),w:'mul'},

/* again and again */
boom:{n:'Old Boomer',p:'s',h:1,t:1,m:'back',d:'Sends the laugh back to the start, once: everybody before him laughs again. Then he adds 2.',q:'What goes round comes round. Loudly.',f:c=>c.back(),w:'echo'},
gran:{n:'Gran Pardon',p:'o',t:1,m:'again',s:'+4',d:'Adds 4. Then the guest before laughs again.',q:'Heard it the first time. Wanted it twice.',f:c=>{c.add(4);c.again(c.prev())},w:'echo'},
twins:{n:'The Twins',p:'z',t:1,m:'+3 +3',d:'Add 3, and then 3 more.',q:'They finish each other’s soup.',f:c=>{c.add(3);c.add(3)},w:'add'},
after:{n:'Mr. Afteryou',p:'s',t:2,m:'next 2×',d:'Adds 3. The guest after him laughs twice.',q:'Still standing at a door from last week.',f:c=>{c.add(3);c.twice()},w:'echo'},
both:{n:'Dame Ditto',p:'o',h:1,t:3,m:'again',s:'both',d:'The guests on both sides of her laugh again.',q:'Agrees with everybody, loudly.',f:c=>{const a=c.i-c.dir,b=c.i+c.dir;c.again(a);c.again(b)},w:'echo'},
tally:{n:'Tally Marks',p:'z',t:1,m:'+3',s:'a laugh',d:'Adds 3 for every laugh so far this course.',q:'Keeps count on the tablecloth.',f:c=>c.add(3*c.laughs),w:'echo'},
under:{n:'The Understudy',p:'o',t:2,m:'as first',d:'Does what the guest in the first chair does. In the first chair herself, adds 3.',q:'Knows everyone’s lines but her own.',f:c=>c.copy(c.path[0]),w:'echo'},
fit:{n:'Giggling Fitz',p:'s',t:2,m:'×2',s:'again 3',d:'Doubles it. Three times as big from his second laugh on.',q:'Is fine. Is fine. Is not fine.',f:c=>c.mul(c.times>1?3:2),w:'echo'},

/* numbers */
bill:{n:'Backwards Bill',p:'z',t:2,m:'17→71',d:'Turns the number round if that makes it bigger. Otherwise adds 9.',q:'Starts every story at the end.',f:c=>c.turn(9),w:'num'},
even:{n:'Miss Evens',p:'o',t:1,m:'×2',s:'even',d:'Doubles it if the number is even. If it is odd, adds 5.',q:'Cuts toast into exact halves. And eats both.',f:c=>c.odd?c.add(5):c.mul(2),w:'num'},
odds:{n:'Mr. Oddly',p:'s',t:2,m:'×3',s:'odd',d:'Three times as big if the number is odd. If it is even, adds 1.',q:'Three gloves. Won’t explain.',f:c=>c.odd?c.mul(3):c.add(1),w:'num'},
tens:{n:'Mrs. Round',p:'o',h:1,t:2,m:'×4',s:'ends 0',d:'Four times as big if the number ends in 0. Otherwise adds up to the next ten.',q:'Cannot leave a shelf alone.',f:c=>c.v%10n===0n?c.mul(4):c.raw(10n-c.v%10n),w:'num'},
pal:{n:'Anna Mirror',p:'z',t:2,m:'×4',s:'5, 44',d:'Four times as big if the number reads the same both ways, like 5 or 44 or 272. Otherwise adds 6.',q:'Same coming as going.',f:c=>{const s=''+c.v;s===[...s].reverse().join('')?c.mul(4):c.add(6)},w:'num'},
seven:{n:'Lucky Sevenson',p:'s',h:1,t:2,m:'×5',s:'has a 7',d:'Five times as big if there is a 7 in the number. Otherwise adds 7.',q:'Found a spoon once. Has never been the same.',f:c=>(''+c.v).includes('7')?c.mul(5):c.add(7),w:'num'},
digits:{n:'Count Figures',p:'o',h:1,t:1,m:'+8',s:'a digit',d:'Adds 8 for every digit in the number.',q:'Reads the bill for pleasure.',f:c=>c.add(8*(''+c.v).length),w:'num'},
heap:{n:'Digit Dora',p:'z',h:1,t:3,m:'×digits',s:'+1',d:'As many times as big as the number has digits, and one more.',q:'Long numbers run in the family.',f:c=>c.mul((''+c.v).length+1),w:'num'},

/* few at the table */
elbow:{n:'Mrs. Elbows',p:'s',t:1,m:'+9',s:'empty',d:'Adds 9 for every empty chair beside her. Otherwise adds 3.',q:'Needs room to agree with you.',f:c=>c.add(9*((c.empty(c.i-1)?1:0)+(c.empty(c.i+1)?1:0))||3),w:'few'},
alone:{n:'The Hermit',p:'o',t:1,m:'×2',s:'empty',d:'Doubles it for every empty chair at the table. With none, adds 3.',q:'Came for the quiet.',f:c=>c.empties?c.mul(2**c.empties):c.add(3),w:'few'},
ghost:{n:'Nobody’s Uncle',p:'z',h:1,t:3,m:'×3',s:'empty',d:'Three times as big for every empty chair at the table. With none, adds 5.',q:'Was not invited. Was not surprised.',f:c=>c.empties?c.mul(3**c.empties):c.add(5),w:'few'},
coat:{n:'The Coat',p:'s',h:1,t:2,m:'+12',s:'empty',d:'Adds 12 for every empty chair at the table, and starts the next course 6 bigger.',q:'Nobody is sure there is a person in it.',f:c=>{c.add(12*c.empties);c.later(6)},w:'few hold'},

/* holding it in */
bottle:{n:'Miss Cork',p:'z',t:1,m:'later',s:'+5 each',d:'Holds it in. The next course starts 5 bigger for every laugh so far.',q:'Do not shake.',f:c=>c.later(5*Math.max(1,c.laughs)),w:'hold'},
pearl:{n:'Patient Pearl',p:'o',t:1,m:'+12',s:'a wait',d:'Adds 4, and 12 more for every course she has stood waiting tonight.',q:'Has time. Has all the time.',f:c=>c.add(4+12*c.waited),w:'hold'},
slow:{n:'Slow Hand Lowe',p:'s',t:2,m:'×2',s:'a wait ×2',d:'Doubles it, and once more for every course he has stood waiting tonight.',q:'Applauded a play from 1911 just now.',f:c=>c.mul(2**Math.min(5,1+c.waited)),w:'hold'},
burst:{n:'Bursting Bernard',p:'z',h:1,t:3,m:'×2',s:'started 20+',d:'Doubles it. Five times as big if the course started at 20 or more.',q:'Was told not to laugh. That was the mistake.',f:c=>c.mul(c.start>=20n?5:2),w:'hold'},
saver:{n:'Auntie Jar',p:'o',h:1,t:2,m:'+5',s:'and later',d:'Adds 5, and the next course starts 10 bigger.',q:'Keeps string, buttons and grudges.',f:c=>{c.add(5);c.later(10)},w:'hold'},

/* running jokes: they grow for the whole season */
gus:{n:'Running Gus',p:'s',h:1,t:1,m:'+3',s:'grows 2',d:'Adds 3. Every time he laughs he grows by 2, for the whole season.',q:'The same joke since Tuesday. Better every time.',f:c=>{c.add(3+c.grown);c.grow(2)},w:'grow',g:x=>'+'+(3+x)},
balloon:{n:'Mr. Balloon',p:'o',t:2,m:'×2',s:'grows',d:'Doubles it. One more for every 8 times he has laughed this season, up to 6.',q:'Lighter than he looks. And he looks light.',f:c=>{c.mul(Math.min(6,2+Math.floor(c.grown/8)));c.grow(1)},w:'grow',g:x=>'×'+Math.min(6,2+Math.floor(x/8))},
moss:{n:'Mrs. Moss',p:'z',t:1,m:'+4',s:'grows 5',d:'Adds 4. Every evening she is in your book she grows by 5.',q:'Starts small. Is on everything by Friday.',f:c=>c.add(4+c.grown),w:'grow',g:x=>'+'+(4+x)},
gossip:{n:'Word-of-Mouth May',p:'s',t:3,m:'+2',s:'all grow',d:'Adds 2. Everybody who laughed before her grows by 2, for the whole season.',q:'You didn’t hear it from her. You did.',f:c=>{c.add(2);c.growAll(2)},w:'grow'},

/* people who change what the others do */
tickle:{n:'Doctor Tickle',p:'z',t:2,m:'all +3',d:'Adds 1. While she is at the table, everybody who adds adds 3 more.',q:'A feather on prescription.',f:c=>c.add(1),aura:{plus:3},w:'add'},
loud:{n:'The Megaphone',p:'s',t:3,h:1,m:'all × +1',d:'Adds 1. While he is at the table, every × is one bigger.',q:'WHAT DID YOU SAY HIS NAME WAS?',f:c=>c.add(1),aura:{times:1},w:'mul'},
wheeze:{n:'Wheezing Walt',p:'o',t:2,m:'×4',s:'next: –',d:'Four times as big, but the guest after him misses the joke.',q:'Squeaks like a gate when it gets good.',f:c=>{c.mul(4);c.skip()},w:'mul'},
sneeze:{n:'Count Achoo',p:'z',t:2,m:'×3',s:'hats off',d:'Three times as big, but hats beside him fly off first.',q:'Bless him. Somebody, quickly.',f:c=>{c.blow(c.i-1);c.blow(c.i+1);c.mul(3)},w:'mul'},
june:{n:'Jealous June',p:'o',t:1,m:'×3',s:'no hat by',d:'Three times as big if there is no hat beside her. Otherwise adds 2.',q:'It was her idea for a hat.',f:c=>c.beside(c.hat)?c.add(2):c.mul(3),w:'mul pat'},
mid:{n:'Miss Middleton',p:'s',t:1,m:'×3',s:'middle',d:'In the middle chair, makes it three times as big. Of six, that is the fourth. Anywhere else, adds 4.',q:'Sees both sides. Likes neither.',f:c=>c.i===c.mid?c.mul(3):c.add(4),w:'mul'},
grump:{n:'Mr. Grump',p:'o',h:1,t:3,m:'half',s:'then ×+2',d:'Halves it. After him, every × this course is 2 bigger.',q:'Not funny. Not funny. Oh, go on then.',f:c=>{c.half();c.more(2)},w:'mul'},
whisper:{n:'Miss Hush',p:'z',t:1,m:'×4',s:'under 12',d:'Four times as big while the number is under 12. Otherwise adds 3.',q:'Tells the best ones into her sleeve.',f:c=>c.v<12n?c.mul(4):c.add(3),w:'num'}
};
for(const k in G){G[k].id=k;G[k].h=G[k].h?1:0;G[k].s=G[k].s||''}
const IDS=Object.keys(G);
/* HOUSE THINGS. They stand on the shelf all season and change a rule.
   on: start(c) before the laugh starts, each(c) after every laugh, end(c) at the far end. Others are read by name. */
const T={
spoons:{n:'Tiny spoons',t:1,d:'Every course starts 4 bigger.',on:'start',f:c=>c.up(4)},
bubbles:{n:'Soup with bubbles',t:1,d:'The soup course starts 15 bigger.',on:'start',f:c=>c.course===0&&c.up(15)},
clock:{n:'Impatient clock',t:1,d:'Each course starts 5 bigger than the one before.',on:'start',f:c=>c.up(5*c.course)},
umbrellas:{n:'Umbrella stand',t:1,d:'Every course starts 3 bigger for each guest still standing.',on:'start',f:c=>c.up(3*c.standing)},
list:{n:'Short guest list',t:2,d:'Every course starts 6 bigger for each guest fewer than 15 in your book.',on:'start',f:c=>c.up(6*Math.max(0,15-c.book))},
book:{n:'Fat visitors’ book',t:2,d:'Every course starts 4 bigger for each guest more than 10 in your book.',on:'start',f:c=>c.up(4*Math.max(0,c.book-10))},
candle:{n:'Lonely candle',t:1,d:'If a chair is empty, the course starts 12 bigger.',on:'start',f:c=>c.empties&&c.up(12)},
butler:{n:'Butler with hiccups',t:1,d:'He hiccups after every third laugh and adds 10.',on:'each',f:c=>c.laughs%3===0&&c.plus(10)},
cuckoo:{n:'Nosy cuckoo clock',t:2,d:'It calls after every fifth laugh and doubles it.',on:'each',f:c=>c.laughs%5===0&&c.times2(2)},
wall:{n:'Striped wallpaper',t:1,d:'Guests in stripes add 3 more when they laugh.',on:'each',f:c=>c.who.p==='s'&&c.plus(3)},
spots:{n:'Spotty curtains',t:1,d:'Guests in spots add 3 more when they laugh.',on:'each',f:c=>c.who.p==='o'&&c.plus(3)},
rug:{n:'Zigzag rug',t:1,d:'Guests in zigzags add 3 more when they laugh.',on:'each',f:c=>c.who.p==='z'&&c.plus(3)},
pins:{n:'Rattling hatpins',t:1,d:'Guests in hats add 4 more when they laugh.',on:'each',f:c=>c.hat(c.i)&&c.plus(4)},
trumpet:{n:'Ear trumpet',t:2,d:'Anybody who laughs again in the same course adds 8 more.',on:'each',f:c=>c.times>1&&c.plus(8)},
stairs:{n:'Creaky stairs',t:2,d:'When a guest laughs for the third time in a course, it doubles.',on:'each',f:c=>c.times===3&&c.times2(2)},
board:{n:'Loose floorboard',t:1,d:'The second chair adds 8 more.',on:'each',f:c=>c.i===1&&c.plus(8)},
squeak:{n:'Squeaky chair',t:3,d:'Whoever sits in the middle chair laughs twice. Of six, that is the fourth.',key:1},
rude:{n:'Rude cushion',t:2,d:'Whoever sits in the first chair laughs twice.',key:1},
mirror:{n:'Hall mirror',t:3,d:'At the far end, the guest in the first chair laughs once more.',on:'end',f:c=>c.mirror()},
valet:{n:'Second butler',t:3,d:'The first guest still standing laughs too, at the very end.',on:'end',f:c=>c.stand()},
spoon:{n:'Lucky spoon',t:2,d:'If there is a 7 in the number at the end, it doubles.',on:'end',f:c=>(''+c.v).includes('7')&&c.times2(2)},
abacus:{n:'Generous abacus',t:1,d:'At the end, rounds up to the next hundred.',on:'end',f:c=>c.plus(Number((100n-c.v%100n)%100n))},
flags:{n:'Paper flags',t:2,d:'If stripes, spots and zigzags are all at the table, it doubles at the end.',on:'end',f:c=>['s','o','z'].every(k=>c.all(c.pat(k)))&&c.times2(2)},
pair:{n:'Matching napkins',t:1,d:'At the end, adds 12 for every two neighbors in the same pattern.',on:'end',f:c=>{let k=0;for(let i=1;i<c.n;i++)if(c.g(i)&&c.g(i-1)&&c.g(i).p===c.g(i-1).p)k++;k&&c.plus(12*k)}},
coatrack:{n:'Long coat rack',t:2,d:'If there are three or more hats, it doubles at the end.',on:'end',f:c=>c.all(c.hat)>2&&c.times2(2)},
empty:{n:'Chair nobody uses',t:1,d:'Every empty chair adds 15 at the end.',on:'end',f:c=>c.empties&&c.plus(15*c.empties)},
draught:{n:'Draughty window',t:2,d:'If nobody has a hat, it doubles at the end.',on:'end',f:c=>!c.all(c.hat)&&c.all(()=>1)>0&&c.times2(2)},
fish:{n:'Fish on the wall',t:2,d:'The fish course counts twice.',on:'end',f:c=>c.course===1&&c.times2(2)},
pudding:{n:'Very long pudding',t:2,d:'The last course counts three times.',on:'end',f:c=>c.course===c.courses-1&&c.times2(3)},
hatstand:{n:'Helpful hat stand',t:2,d:'The first two chairs lend their guests a hat.',key:1},
chair:{n:'Borrowed chair',t:3,d:'One more chair at the table.',key:1},
porch:{n:'Bigger porch',t:2,d:'One more guest comes to the door.',key:1},
bell:{n:'Second bell',t:1,d:'Ring for other guests twice more each evening.',key:1},
wobble:{n:'Wobbly table',t:1,d:'Everybody who adds adds 2 more.',key:1},
lemon:{n:'Lemonade fountain',t:3,d:'The first × in every course is 2 bigger.',key:1},
screen:{n:'Folding screen',t:1,d:'Guests who wait count one course more, and wait with a smile: each starts the course 2 bigger.',on:'start',f:c=>c.up(2*c.standing),key:1},
gran:{n:'Proud portrait',t:1,d:'Running jokes grow twice as fast.',key:1},
jar:{n:'Jar for later',t:2,d:'Whatever is held in for the next course is doubled.',key:1},
mat:{n:'Rude doormat',t:1,d:'Every course starts 10 bigger for each guest you have sent home this season.',on:'start',f:c=>c.up(10*c.gone)},
left:{n:'Lovely leftovers',t:1,d:'Each time you finish an evening with a course to spare, every course starts 8 bigger from then on.',on:'start',f:c=>c.up(8*c.spare)}
};
for(const k in T)T[k].id=k;
const TIDS=Object.keys(T);
/* HOSTS. Each one has a rule of their own for the evening. hard: how much it hurts, used for the target */
const H={
welcome:{n:'Mrs. Welcome',d:'No rules tonight. Sit, sit.',k:1},
straight:{n:'Lady Straight',d:'No two hats together. A hat beside a hat may not laugh.',k:.88},
centre:{n:'Count Middling',d:'The laugh starts in the middle, and goes round by the near end.',k:1},
creak:{n:'The Wobblers',d:'The fourth chair is broken. Nobody can sit there.',k:.66},
hush:{n:'Miss Quietly',d:'Whisper, please. Every course counts half, but the last counts four times.',k:1.2},
judge:{n:'Judge Poker',d:'The first guest to hear it must keep a straight face.',k:.66},
back:{n:'Captain Aft',d:'The laugh starts at the far end and runs the other way.',k:1},
brisk:{n:'Doctor Brisk',d:'Three courses only. He has a train.',k:.8},
porch:{n:'Baron Small',d:'The hall is narrow. Only six guests come to the door.',k:.9},
nobell:{n:'Madame Encore',d:'No bell tonight. Whoever comes, comes.',k:1},
fair:{n:'Professor Fair',d:'Every × is one smaller, but never less than ×2. Every + is 4 bigger.',k:.95},
plain:{n:'The Misses Same',d:'Nobody laughs right after somebody in the same pattern.',k:.8},
never:{n:'Great-Aunt Nought',d:'She has never laughed. Each laugh must be bigger than every one before it, or she doesn’t hear it.',k:1,last:1}
};
for(const k in H)H[k].id=k;
const HIDS=Object.keys(H).filter(k=>!H[k].last);

const rnd=s=>{let a=s.r=(s.r+0x6D2B79F5)|0;a=Math.imul(a^a>>>15,1|a);a^=a+Math.imul(a^a>>>7,61|a);return((a^a>>>14)>>>0)/4294967296};
const mix=(s,l)=>{for(let i=l.length-1;i>0;i--){const j=Math.floor(rnd(s)*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
/* one laugh down the table.
   e: seats (guests {u,id,g,x,w} or null), things, host, course, courses, start, standing, book, gone, spare, prevBest
   gives back every step, so that what is shown is what happened */
const LIMIT=160;
const laugh=e=>{
 const n=e.seats.length,S=e.seats,has=k=>e.things.includes(k),host=e.host,steps=[],hats=S.map((g,i)=>!!g&&(!!G[g.id].h||e.allHats||has('hatstand')&&i<2)),used={},times=S.map(()=>0),grow=S.map(()=>0),extra=S.map(()=>0);
 const after={};let v=1n,laughs=0,hold=0,more=0,lemon=has('lemon')?2:0,jump=false,asleep=-1,dbl=false,depth=0,step=null,cur=-1,why=[],stood=null,stoodG=0,lastIn=-1;const mid=n%2?(n-1)/2:n/2;
 let path=S.map((_,i)=>i);if(host==='back')path.reverse();if(host==='centre'){const m=n>>1;path=[...path.slice(m),...path.slice(0,m)]}if(host==='creak')path=path.filter(i=>i!==3);
 const ok=path.slice(),empt=ok.filter(i=>!S[i]).length,who=i=>i===99?stood&&G[stood.id]:S[i]&&G[S[i].id],inst=i=>i===99?stood:S[i];
 let plusAll=(has('wobble')?2:0)+(host==='fair'?4:0),timesAll=0;const auraP=[],auraT=[];
 for(const i of ok){const a=who(i)?.aura;if(a?.plus){plusAll+=a.plus;auraP.push(i)}if(a?.times){timesAll+=a.times;auraT.push(i)}}
 const c={path,n,mid,course:e.course,courses:e.courses,standing:e.standing.length,book:e.book,gone:e.gone||0,spare:e.spare||0,empties:empt,dir:host==='back'?-1:1,start:1n,
  get v(){return v},get odd(){return v%2n===1n},get i(){return cur},get laughs(){return laughs},get times(){return times[cur]||1},get who(){return who(cur)},
  get first(){return cur===path[0]},get last(){return cur===path[path.length-1]},get waited(){const g=inst(cur);return(g?.w||0)+(has('screen')?1:0)},get grown(){return(inst(cur)?.g||0)+(cur===99?stoodG:grow[cur]||0)},
  g:i=>S[i]&&who(i),empty:i=>ok.includes(i)&&!S[i],hat:i=>i===99?!!(who(99)?.h||e.allHats):!!S[i]&&ok.includes(i)&&hats[i],pat:p=>i=>!!S[i]&&ok.includes(i)&&who(i).p===p,
  all:f=>ok.filter(i=>S[i]&&f(i)).length,beside:f=>[cur-1,cur+1].some(i=>i>=0&&i<n&&S[i]&&f(i)),
  prev:()=>{if(cur===99)return lastIn;for(let k=path.indexOf(cur)-1;k>=0;k--)if(S[path[k]])return path[k];return -1},
  set:(a,lab)=>{v=a;step.lab.push(lab)},
  add:x=>{const a=x+plusAll;if(plusAll&&x>=0)why.push(['plus',plusAll]);c.set(v+B(a),'+'+a)},raw:x=>c.set(v+x,'+'+x),
  mul:x=>{let a=x;if(x>1){a+=timesAll+more;if(lemon){a+=lemon;why.push(['lemon',lemon]);lemon=0}if(timesAll)why.push(['times',timesAll]);if(more)why.push(['more',more]);if(host==='fair'){a=Math.max(2,a-1)}}c.set(v*B(a),'×'+a)},
  half:()=>c.set(v/2n>0n?v/2n:1n,'half'),more:x=>{more+=x},
  turn:x=>{const r=B([...(''+v)].reverse().join(''));if(r>v)c.set(r,'turned');else c.add(x)},
  later:x=>{const a=x*(has('jar')?2:1);hold+=a;step.lab.push('later +'+a)},grow:x=>{const a=x*(has('gran')?2:1);if(cur===99)stoodG+=a;else grow[cur]+=a},growAll:x=>{const s=new Set(steps.filter(q=>q.k==='g'&&q.seat!==cur&&q.seat!==99&&!q.miss).map(q=>q.seat));for(const i of s)extra[i]+=x*(has('gran')?2:1);step.lab.push('all grow')},
  give:i=>{if(S[i]&&ok.includes(i)&&!hats[i]){hats[i]=true;steps.push({k:'hat',seat:i,on:true,v})}},blow:i=>{if(S[i]&&ok.includes(i)&&hats[i]){hats[i]=false;steps.push({k:'hat',seat:i,on:false,v})}},
  skip:()=>{asleep=1},twice:()=>{dbl=true},
  back:()=>{if(cur===99)return c.add(2);if(!used[cur]){used[cur]=1;jump=true;step.lab.push('back')}else c.add(2)},
  again:i=>{if(i===undefined||i<0||!S[i]||!ok.includes(i)||depth>4||steps.length>LIMIT){return}step.lab.push('again');const keep=cur,ks=step,kw=why;depth++;step.v=v;step.split=1;cur=i;fire(i,keep);depth--;cur=keep;step=ks;why=kw},
  copy:i=>{if(i===undefined||!S[i]||i===cur||who(i).id==='under'){c.add(3);return}step.lab.push('as '+who(i).n);who(i).f(c)},
  /* things */
  up:x=>{if(!x)return;v+=B(x);steps.push({k:'t',t:th,lab:'+'+x,v,v0:v-B(x)})},plus:x=>{if(!x)return;const v0=v;v+=B(x);steps.push({k:'t',t:th,lab:'+'+x,seat:cur,v,v0})},times2:x=>{const v0=v;v*=B(x);steps.push({k:'t',t:th,lab:'×'+x,seat:cur,v,v0})},
  mirror:()=>{const i=path[0];if(!S[i])return;steps.push({k:'t',t:th,lab:'again',v,v0:v});cur=i;fire(i,'mirror')},
  stand:()=>{if(e.standing[0]){stood=e.standing[0];cur=99;fire(99)}}};
 let th='';const hook=on=>{for(const k of e.things){const t=T[k];if(t.on===on){th=k;t.f(c)}}};
 const mute=i=>{if(i===99)return'';if(host==='judge'&&i===path.find(k=>S[k]))return'straight face';if(host==='straight'&&hats[i]&&(hats[i-1]&&S[i-1]&&ok.includes(i-1)||hats[i+1]&&S[i+1]&&ok.includes(i+1)))return'two hats';if(host==='plain'){const p=c.prev();if(p>=0&&who(p).p===who(i).p)return'same pattern'}return''};
 const fire=(i,by)=>{const m=mute(i),v0=v;step={k:'g',seat:i,v0,v,lab:[],by,why:[]};why=step.why;const me=step;steps.push(me);if(m){me.miss=m;return}
  /* whoever laughs again in the middle of this one counts too, and nobody is counted twice */times[i]=(times[i]||0)+1;who(i).f(c);laughs++;if(!me.split)me.v=v;const x=(inst(i).x||0);if(x){const z=v;v+=B(x);steps.push({k:'x',seat:i,lab:'+'+x,v0:z,v})}cur=i;hook('each')};
 if(e.start)v+=B(e.start);hook('start');c.start=v;const begin=v;
 for(let k=0;k<path.length&&steps.length<LIMIT;k++){const i=path[k];if(!S[i]){continue}if(asleep===1){asleep=-1;steps.push({k:'g',seat:i,v0:v,v,lab:[],why:[],miss:'missed it'});dbl=false;continue}
  const two=(dbl?1:0)+(has('squeak')&&i===mid?1:0)+(has('rude')&&k===0?1:0);dbl=false;cur=i;fire(i);lastIn=i;for(let t=0;t<two&&!jump;t++){cur=i;fire(i,i)}after[i]=v;
  if(jump){jump=false;steps.push({k:'back',seat:i,v,v0:v});k=-1}}
 cur=lastIn;if(lastIn>=0)hook('end');
 let total=v,note='';if(host==='hush'){const last=e.course===e.courses-1;total=last?v*4n:v/2n;note=last?'×4':'half'}
 if(host==='never'&&e.best!==undefined&&v<=e.best){total=0n;note='not bigger'}
 if(lastIn<0){total=0n}
 return{after,steps,v,total,note,begin,hold,grow,extra,path,empties:empt,stood,stoodG}};

/* a season: eight evenings in eight houses, and then the last one */
const EVE=9,COURSES=['soup','fish','roast','pudding'];
const TARGET=[110,220,400,740,1350,2500,4500,8200,13000];
const ODD={
 none:{n:'The usual way',d:'No odd rule.'},
 hats:{n:'Hats for everyone',d:'Everybody arrives in a hat.'},
 six:{n:'Always six',d:'Six chairs from the first evening. Everything must be three times as funny.'},
 strangers:{n:'Total strangers',d:'Your first book is filled with people picked at random.'},
 few:{n:'A very small book',d:'You begin with nine guests.'},
 junk:{n:'Full of things',d:'You begin with three things for the house. Everything must be twice as funny.'},
 twins:{n:'Everybody brought a twin',d:'Each new guest comes with a second one just like them.'}
};
/* after every lost season the houses ask a little less, until one is won */
const EASE=.1,easeOf=M=>Math.min(7,M.row||0);
const need=S=>{let t=TARGET[S.ev]*(1-EASE*(S.ease||0))*H[S.host].k*Math.pow(1.35,S.heat||0)*(S.odd==='six'?3:S.odd==='junk'?2:1)*Math.pow(1+.04*(S.heat||0),S.ev);const p=Math.pow(10,Math.max(0,Math.floor(Math.log10(t))-1));return B(Math.max(5,Math.round(t/p)))*B(p)};
const fresh=()=>({won:0,seasons:0,lost:0,row:0,met:{},things:{},hosts:{},best:'0',heat:0,top:0});
const pool=(M,ev)=>{const open=IDS.filter((k,i)=>G[k].t>0&&(G[k].t<3||M.won+ev>=4+(i%5)));return open};
const tier=(S,l,of)=>{const w=S.ev<2?[1,.25,0]:S.ev<4?[.8,1,.25]:S.ev<6?[.4,1,.8]:[.25,.9,1.2];return l.map(k=>({k,w:w[of[k].t-1]||0})).filter(o=>o.w>0)};
const pick=(S,l)=>{const sum=l.reduce((a,o)=>a+o.w,0);let r=rnd(S)*sum;for(const o of l)if((r-=o.w)<=0)return o.k;return l[l.length-1]?.k};
const add=(S,id)=>{S.book.push({u:S.nu++,id,g:0,x:0,w:0})};
const season=(M,seed,{heat=0,odd='none',friend=null}={})=>{const S={v:1,r:seed|0,nu:1,ev:0,heat,odd,ease:heat?0:easeOf(M),book:[],things:[],gone:0,spare:0,host:'welcome',phase:'table',offers:null};
 let first=IDS.filter(k=>G[k].t===0);if(odd==='strangers')first=mix(S,IDS.filter(k=>G[k].t<3)).slice(0,12);if(odd==='few')first=mix(S,first).slice(0,9);for(const k of first)add(S,k);if(friend)add(S,friend);
 if(odd==='junk')S.things=mix(S,TIDS.filter(k=>T[k].t<3&&k!=='book')).slice(0,3);table(S);return S};
const seatsN=S=>5+(S.things.includes('chair')?1:0)+(S.odd==='six'?1:0);
const handN=S=>7+(S.things.includes('porch')?1:0)-(S.host==='porch'?1:0)+(seatsN(S)>6?1:0);
const byU=(S,u)=>S.book.find(g=>g.u===u);
const table=S=>{S.phase='table';S.course=0;S.courses=S.host==='brisk'?3:4;S.sum='0';S.bells=S.host==='nobell'?0:2+(S.things.includes('bell')?2:0);S.start=0;S.best=null;S.disc=[];S.hand=[];S.seats=Array(seatsN(S)).fill(0);S.hist=[];for(const g of S.book)g.w=0;S.draw=mix(S,S.book.map(g=>g.u));S.target=''+need(S);fill(S)};
const fill=S=>{while(S.hand.length<handN(S)){if(!S.draw.length){if(!S.disc.length)break;S.draw=mix(S,S.disc);S.disc=[]}S.hand.push(S.draw.pop())}};
const broken=(S,i)=>S.host==='creak'&&i===3;
/* hand and chairs hold numbers of guests in the book, 0 is an empty chair */
const sit=(S,u,i)=>{if(broken(S,i)||i<0||i>=S.seats.length)return false;const h=S.hand.indexOf(u),f=S.seats.indexOf(u),o=S.seats[i];if(f===i)return false;if(f>=0){S.seats[f]=o;S.seats[i]=u;return true}if(h<0)return false;if(o)S.hand[h]=o;else S.hand.splice(h,1);S.seats[i]=u;return true};
const stand=(S,i)=>{const u=S.seats[i];if(!u)return false;S.seats[i]=0;S.hand.push(u);return true};
const env=S=>({seats:S.seats.map(u=>{const g=u?byU(S,u):null;return g}),things:S.things,host:S.host,course:S.course,courses:S.courses,start:S.start,standing:S.hand.map(u=>byU(S,u)),allHats:S.odd==='hats',book:S.book.length,gone:S.gone,spare:S.spare,best:S.best===null?undefined:B(S.best)});
const canRing=S=>S.phase==='table'&&S.bells>0&&S.hand.length>0&&S.draw.length+S.disc.length>0;
const ring=S=>{if(!canRing(S))return false;S.bells--;const old=S.hand,k=Math.min(old.length,S.draw.length+S.disc.length);S.hand=[];for(let i=0;i<k;i++){if(!S.draw.length){S.draw=mix(S,S.disc);S.disc=[]}S.hand.push(S.draw.pop())}/* whoever leaves waits outside with the rest */for(const u of old)byU(S,u).w=0;if(k<old.length)S.hand.push(...old.slice(k));S.disc.push(...old.slice(0,k));return true};
const tell=(S,M)=>{if(S.phase!=='table'||!S.seats.some(u=>u))return null;const e=env(S),r=laugh(e);e.seats.forEach((g,i)=>{if(g){g.g+=r.grow[i];g.x+=r.extra[i]}});if(r.stood)r.stood.g+=r.stoodG;
 S.sum=''+(B(S.sum)+r.total);S.start=r.hold;if(S.best===null||r.v>B(S.best))S.best=''+r.v;S.hist.push(''+r.total);if(M&&r.total>B(M.best))M.best=''+r.total;
 for(const u of S.hand)byU(S,u).w++;for(const u of S.seats)if(u){byU(S,u).w=0;S.disc.push(u)}S.seats.fill(0);S.course++;
 if(B(S.sum)>=B(S.target))won(S,M);else if(S.course>=S.courses){S.phase='lost';if(M){M.lost++;M.row=(M.row||0)+1}}else fill(S);return r};
const won=(S,M)=>{const left=S.courses-S.course;S.left=left;if(left>0)S.spare++;if(M){M.won++;M.hosts[S.host]=1;M.top=Math.max(M.top,S.ev+1)}for(const g of S.book)if(g.id==='moss')g.g+=5*(S.things.includes('gran')?2:1);
 if(S.ev===EVE-1){S.phase='end';if(M){M.seasons++;M.row=0;if(S.heat>=M.heat)M.heat=Math.min(8,S.heat+1)}return}
 S.phase='guest';const n=3+(left>0?1:0);S.offers=newGuests(S,M||fresh(),n)};
const newGuests=(S,M,n)=>{const have=new Set(S.book.map(g=>g.id)),l=tier(S,pool(M,S.ev).filter(k=>!have.has(k)),G),out=[];/* the first one fits somebody already in the book */const ways={};for(const g of S.book)if(G[g.id].t)for(const w of G[g.id].w.split(' '))ways[w]=(ways[w]||0)+1;const best=Object.keys(ways).sort((a,b)=>ways[b]-ways[a])[0];
 while(out.length<n&&l.length){let q=l;if(!out.length&&best){const f=l.filter(o=>G[o.k].w.split(' ').includes(best));if(f.length)q=f}const k=pick(S,q);out.push(k);l.splice(l.findIndex(o=>o.k===k),1)}return out};
const newThings=(S,n)=>{const l=tier(S,TIDS.filter(k=>!S.things.includes(k)),T),out=[];while(out.length<n&&l.length){const k=pick(S,l);out.push(k);l.splice(l.findIndex(o=>o.k===k),1)}return out};
const takeGuest=(S,M,id)=>{if(S.phase!=='guest'||id&&!S.offers.includes(id))return false;if(id){add(S,id);if(S.odd==='twins')add(S,id);if(M)M.met[id]=1}S.phase='thing';S.offers=newThings(S,2);return true};
/* something for the house, or somebody goes home for good */
const takeThing=(S,M,k)=>{if(S.phase!=='thing'||k&&!S.offers.includes(k))return false;if(k){S.things.push(k);if(M)M.things[k]=1}next(S);return true};
const sendHome=(S,u)=>{if(S.phase!=='thing'||S.book.length<=7)return false;const i=S.book.findIndex(g=>g.u===u);if(i<0)return false;S.book.splice(i,1);S.gone++;next(S);return true};
const next=S=>{S.ev++;if(S.ev===EVE-1){S.host='never';S.phase='invite';S.offers=['never'];return}S.seen=S.seen||['welcome'];const l=HIDS.filter(k=>k!=='welcome'&&!S.seen.includes(k)&&!(S.ev<3&&(k==='brisk'||k==='judge'||k==='creak')));mix(S,l);S.offers=l.slice(0,2);S.phase='invite'};
const accept=(S,k)=>{if(S.phase!=='invite'||!S.offers.includes(k))return false;S.host=k;(S.seen=S.seen||[]).push(k);S.offers=null;table(S);return true};
/* END SIM */

/* FIGURES: everybody is built from a few plain solids, and every head opens like a box */
const C={k:'#14110e',k2:'#2b2620',c:'#f7eeda',c2:'#dccdae',r:'#dd3a22',r2:'#a82410',b:'#2f6bd0',b2:'#1f4a98',y:'#f5b916',y2:'#c98c05',p:'#f0b896',p2:'#cf8d69',n:'#a4683f',n2:'#7a4726',w:'#ffffff',w2:'#d6d3cc',g:'#9a968c',g2:'#6f6b63',t:'#1f9a84',t2:'#136b5b'};
const MAIN={s:'r',o:'b',z:'y'};
/* body head top eyes nose extra, head colour, accent */
const LOOK={
pim:'bell ball bun dot ball ruff p y',oblong:'cube cube tuft half long tie c r',cone:'cone egg cone mono ball tash p y',dot:'ball ball puffs wide tip none n y',hoop:'rings egg bob dot tip beads p r',knob:'cyl ball knob half ball tash c b',pleat:'hour disc comb wide long ruff p b',bobbin:'discs ball stack dot ball beads n b',echo:'bell disc swirl wide tip none p r',otto:'cone ball tuft wide ball tie c r',button:'cyl cyl bowl half ball none p y',ruff:'cone egg brim lash long ruff c b',
brim:'rings ball brim lash tip beads c b',hal:'cube egg comb dot ball tie p r',crown:'steps cone steeple half long none n y',fez:'cyl cube fez mono ball tash p r',tower:'hour egg stack lash tip beads n r',bare:'inv ball bald wide ball tie p b',
ned:'inv cube flat half long none c y',speck:'ball egg bun wide tip ruff p r',zig:'steps disc spikes wide tip none n b',deck:'hour ball brim lash long beads p b',domino:'cube cyl bald half ball tie c r',bolt:'cone disc spikes lash tip ruff p r',same:'cyl disc bob dot tip tie c b',mixed:'discs ball jester wide ball none n r',
boom:'ball ball sailor half ball tash p b',gran:'bell egg bun specs long ruff c r',twins:'rings two puffs dot tip none p r',after:'inv long flat half long tie n y',both:'hour ball crown lash tip beads c r',tally:'discs cube comb specs tip tie p b',under:'bell long swirl lash tip ruff c y',fit:'ball egg tuft wide ball none p y',
bill:'inv cone tuft specs long tie c b',even:'cube disc bob dot tip beads n r',odds:'steps cube swirl mono long tie p b',tens:'rings ball bowl specs ball beads p y',pal:'hour disc puffs lash tip ruff c r',seven:'cyl ball top wide ball tie n y',digits:'cone long top specs long tie c r',heap:'discs egg stack specs tip beads p r',
elbow:'inv ball bun half long none p y',alone:'bell cone bald half ball none c y',ghost:'cone cyl top wide long none w r',coat:'steps none top wide long none k y',
bottle:'cyl long knob wide tip ruff n b',pearl:'ball disc bob half tip beads c y',slow:'steps egg flat half ball tash p b',burst:'ball cube fez wide ball tie p r',saver:'bell ball crown specs tip beads n y',
gus:'cube ball cap wide ball tie c y',balloon:'ball long knob wide ball none p r',moss:'steps ball spikes dot ball none t b',gossip:'rings disc comb lash long beads n y',
tickle:'hour egg swirl specs tip none p r',loud:'cone cube cap wide tip tash c b',wheeze:'bell cyl bald mono ball tash p r',sneeze:'discs cone bald specs ball ruff c b',june:'rings disc bun lash tip beads p r',mid:'cyl cube bob dot tip ruff n b',grump:'cube cyl bowl half ball none c r',whisper:'cone ball comb dot tip ruff c b'};
const SPEC={};for(const k in LOOK){const [body,head,top,eyes,nose,extra,hc,ac]=LOOK[k].split(' ');SPEC[k]={body,head,top,eyes,nose,extra,hc,ac,m:MAIN[G[k].p],p:G[k].p}}
const HOSTLOOK={welcome:'bell ball bun dot ball beads p r o',straight:'cyl long steeple lash long none c b z',centre:'discs ball top mono ball tash p y s',creak:'steps cube tuft wide ball none n b z',hush:'cone egg bun lash tip ruff c b o',judge:'inv cube swirl half long ruff p y s',back:'ball ball sailor mono ball tash n y o',brisk:'hour long top specs long tie c r z',porch:'cyl disc fez wide ball tie p y s',nobell:'rings ball crown lash tip beads n r o',fair:'inv cyl flat specs long tie c b z',plain:'rings two bob dot tip none p y s',never:'cone long bun half long ruff w k k'};
for(const k in HOSTLOOK){const [body,head,top,eyes,nose,extra,hc,ac,p]=HOSTLOOK[k].split(' ');SPEC['host-'+k]={body,head,top,eyes,nose,extra,hc,ac,p,m:p==='k'?'k2':MAIN[p]}}
const TAU=Math.PI*2,poly=(x,a)=>{x.beginPath();x.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)x.lineTo(a[i],a[i+1]);x.closePath()},disc=(x,a,b,r,ry)=>{x.beginPath();x.ellipse(a,b,Math.max(.1,r),Math.max(.1,ry||r),0,0,TAU)},dk=c=>C[c+'2']||C[c]||c;
const pattern=(x,p,main,l,t,r,b)=>{const alt=main==='y'?C.k:C.c;x.fillStyle=alt;if(p==='s'){for(let a=l;a<r;a+=13)x.fillRect(a,t,6,b-t)}else if(p==='o'){let k=0;for(let j=t+5;j<b+8;j+=11,k++)for(let i=l+(k%2?8:0);i<r+6;i+=16){disc(x,i,j,3.5);x.fill()}}else if(p==='z'){x.strokeStyle=alt;x.lineWidth=3.6;x.lineJoin='miter';for(let j=t+4;j<b+14;j+=13){x.beginPath();let u=1;for(let i=l-6;i<=r+8;i+=8,u=-u)x.lineTo(i,j+u*3.6);x.stroke()}}};
/* one piece of body: its outline is filled, patterned, then shaded on the right */
const solid=(x,path,main,p,l,t,r,b,shade=.55)=>{path();x.fillStyle=C[main];x.fill();x.save();path();x.clip();if(p)pattern(x,p,main,l,t,r,b);const w=r-l;x.fillStyle='rgba(15,8,0,.24)';x.fillRect(l+w*(.5+shade*.3),t,w,b-t);x.fillStyle='rgba(255,255,255,.16)';x.fillRect(l,t,w*.12,b-t);x.restore()};
const BODY={
cone:(x,m,p)=>solid(x,()=>poly(x,[-38,6,0,-62,38,6]),m,p,-38,-62,38,6,.1),
bell:(x,m,p)=>solid(x,()=>{x.beginPath();x.moveTo(-36,6);x.bezierCurveTo(-36,-38,-20,-58,0,-58);x.bezierCurveTo(20,-58,36,-38,36,6);x.closePath()},m,p,-36,-58,36,6),
ball:(x,m,p)=>solid(x,()=>disc(x,0,-26,35,33),m,p,-35,-60,35,8),
rings:(x,m,p)=>{for(let i=0;i<5;i++){const w=36-i*6,y=-4-i*12;solid(x,()=>disc(x,0,y,w,9),i%2?'c':m,i%2?'':p,-w,y-9,w,y+9)}},
discs:(x,m,p)=>{for(let i=0;i<4;i++){const w=[34,18,28,14][i],y=-i*15;solid(x,()=>{x.beginPath();x.rect(-w,y-15,w*2,16)},i%2?'c':m,i%2?'':p,-w,y-15,w,y+1)}x.fillStyle=C[m];x.fillRect(-34,0,68,8)},
hour:(x,m,p)=>{solid(x,()=>poly(x,[-36,6,0,-36,36,6]),m,p,-36,-36,36,6,.1);solid(x,()=>poly(x,[-30,-60,30,-60,0,-22]),m,p,-30,-60,30,-22,.1)},
cube:(x,m,p)=>{solid(x,()=>{x.beginPath();x.rect(-31,-52,48,60)},m,p,-31,-52,17,8,.9);poly(x,[17,-52,31,-60,31,8,17,8]);x.fillStyle=dk(m);x.fill();poly(x,[-31,-52,-17,-60,31,-60,17,-52]);x.fillStyle=C.c;x.fill()},
cyl:(x,m,p)=>{solid(x,()=>{x.beginPath();x.rect(-27,-54,54,62)},m,p,-27,-54,27,8);disc(x,0,-54,27,7);x.fillStyle=C.c;x.fill()},
inv:(x,m,p)=>solid(x,()=>poly(x,[-42,-56,42,-56,20,8,-20,8]),m,p,-42,-56,42,8),
steps:(x,m,p)=>{for(let i=0;i<4;i++){const w=38-i*9,y=6-i*16;solid(x,()=>{x.beginPath();x.rect(-w,y-17,w*2,17.5)},m,i%2?'':p,-w,y-17,w,y)}}};
const HEADPATH={ball:x=>disc(x,0,0,23),egg:x=>disc(x,0,0,20,25),disc:x=>disc(x,0,0,24),cube:x=>{x.beginPath();x.rect(-21,-22,42,44)},cyl:x=>{x.beginPath();x.rect(-18,-24,36,48)},cone:x=>poly(x,[-25,22,-13,-26,13,-26,25,22]),long:x=>disc(x,0,-3,16,29),two:x=>{x.beginPath();x.ellipse(-17,2,17,20,0,0,TAU);x.moveTo(34,0);x.ellipse(17,0,17,20,0,0,TAU)},none:x=>{x.beginPath();x.rect(0,0,.1,.1)}};
const headFill=(x,q)=>{const P=HEADPATH[q.head];P(x);x.fillStyle=C[q.hc];x.fill();x.save();P(x);x.clip();if(q.head==='disc'){x.fillStyle=C[q.ac];x.fillRect(0,-30,30,60)}else{x.fillStyle=dk(q.hc);if(q.head==='two'){x.fillRect(-7,-30,7,60);x.fillRect(26,-30,12,60)}else x.fillRect(11,-34,30,70)}x.fillStyle='rgba(221,58,34,.34)';if(q.hc!=='w'&&q.head!=='disc'){disc(x,-14,6,5);x.fill();disc(x,13,6,5);x.fill()}x.restore()};
const eye=(x,a,b,r,o,q)=>{const {shut,look=0,wow}=o;if(shut){x.strokeStyle=q.dark?C.c:C.k;x.lineWidth=2.6;x.lineCap='round';x.beginPath();x.arc(a,b+2.5,r*.8,Math.PI*1.08,Math.PI*1.92);x.stroke();return}if(o.blink){x.strokeStyle=C.k;x.lineWidth=2.4;x.beginPath();x.moveTo(a-r,b);x.lineTo(a+r,b);x.stroke();return}
 const R=r*(wow?1.15:1);x.fillStyle=C.w;disc(x,a,b,R);x.fill();x.strokeStyle=C.k;x.lineWidth=1.3;x.stroke();x.fillStyle=C.k;disc(x,a+look*R*.38,b+(wow?0:R*.1),R*.5);x.fill();if(q.eyes==='half'||o.bored){x.save();disc(x,a,b,R+.8);x.clip();x.fillStyle=dk(q.hc);x.fillRect(a-R-1,b-R-1,R*2+2,R*(o.bored?1.15:.95));x.restore()}if(q.eyes==='lash'){x.strokeStyle=C.k;x.lineWidth=1.8;x.beginPath();for(const s of[-1,0,1]){x.moveTo(a+s*R*.7,b-R*.8);x.lineTo(a+s*R*1.15,b-R*1.5)}x.stroke()}};
const face=(x,q,o)=>{const y=-5;if(q.head==='none'){x.fillStyle=C.y;disc(x,-8,-2,5);x.fill();disc(x,8,-2,5);x.fill();x.fillStyle=C.k;disc(x,-8+(o.look||0)*2,-2,2);x.fill();disc(x,8+(o.look||0)*2,-2,2);x.fill();return}if(q.head==='two'){for(const s of[-17,17]){eye(x,s-6,y,4.4,o,q);eye(x,s+6,y,4.4,o,q);x.fillStyle=C[q.ac];poly(x,[s-3,7,s,-1,s+3,7]);x.fill()}return}
 const r=q.eyes==='wide'?7.4:5.8,w=q.head==='long'||q.head==='cyl'?7.5:9.5;if(q.eyes==='specs'){x.strokeStyle=C.k;x.lineWidth=2.4;for(const s of[-w,w]){x.fillStyle=C.w;disc(x,s,y,8);x.fill();x.stroke()}x.beginPath();x.moveTo(-2,y);x.lineTo(2,y);x.stroke();eye(x,-w,y,5,o,q);eye(x,w,y,5,o,q)}else{eye(x,-w,y,r,o,q);eye(x,w,y,r,o,q);if(q.eyes==='mono'){x.strokeStyle=C.y;x.lineWidth=2.6;disc(x,w,y,9);x.stroke();x.lineWidth=1.4;x.beginPath();x.moveTo(w+6,y+7);x.lineTo(w+9,y+26);x.stroke()}}
 /* brows */if(!o.shut){x.strokeStyle=C.k;x.lineWidth=2.6;x.lineCap='butt';const up=o.wow?-4:o.bored?2:0;if(q.eyes!=='lash'){x.beginPath();x.moveTo(-w-6,y-10+up+(q.eyes==='half'?1:0));x.lineTo(-w+5,y-10+up-(q.eyes==='wide'?2:0));x.moveTo(w-5,y-10+up-(q.eyes==='wide'?2:0));x.lineTo(w+6,y-10+up);x.stroke()}}
 x.fillStyle=C[q.ac===q.hc?'r':q.ac];if(q.nose==='ball'){disc(x,0,3,5);x.fill();x.fillStyle='rgba(15,8,0,.22)';x.beginPath();x.arc(0,3,5,-1.2,1.9);x.fill()}else if(q.nose==='tip'){poly(x,[-4,7,0,-3,4,7]);x.fill()}else{poly(x,[-2,-4,3,-4,7,8,-3,8]);x.fill();x.fillStyle='rgba(15,8,0,.2)';poly(x,[1,-4,3,-4,7,8,2,8]);x.fill()}
 if(q.extra==='tash'){x.fillStyle=C.k;poly(x,[0,7,-15,13,-4,13]);x.fill();poly(x,[0,7,15,13,4,13]);x.fill()}};
/* hair and hats sit on a head whose top is at y=0 */
const TOP={
bald:()=>{},bun:(x,a,w)=>{x.fillStyle=C.k2;x.beginPath();x.ellipse(0,7,w,11,0,Math.PI,0);x.fill();disc(x,0,-8,9);x.fillStyle=C[a];x.fill()},tuft:(x,a)=>{x.fillStyle=C[a];poly(x,[-9,5,-13,-11,-3,-1,0,-17,4,-1,13,-11,9,5]);x.fill()},puffs:(x,a,w)=>{x.fillStyle=C[a];disc(x,-w+1,3,9.5);x.fill();x.fillStyle=dk(a);disc(x,w-1,3,9.5);x.fill()},bob:(x,a,w)=>{x.fillStyle=C[a];x.beginPath();x.moveTo(-w-4,30);x.lineTo(-w-4,12);x.bezierCurveTo(-w-4,-8,w+4,-8,w+4,12);x.lineTo(w+4,30);x.lineTo(w-3,30);x.lineTo(w-4,12);x.lineTo(-w+4,12);x.lineTo(-w+3,30);x.closePath();x.fill()},knob:(x,a)=>{x.fillStyle=C[a];x.fillRect(-2.5,-10,5,14);disc(x,0,-13,6);x.fill()},comb:(x,a)=>{x.fillStyle=C[a];for(let i=-2;i<3;i++){poly(x,[i*7-3.5,6,i*8.5,-12+Math.abs(i)*3,i*7+3.5,6]);x.fill()}},swirl:(x,a)=>{x.strokeStyle=C[a];x.lineWidth=5;x.lineCap='round';x.beginPath();for(let i=0;i<26;i++){const t=i/25*9,r=1+t*1.25;x.lineTo(Math.cos(t)*r+1,-5+Math.sin(t)*r)}x.stroke()},spikes:(x,a,w)=>{x.fillStyle=C[a];for(let i=-2;i<3;i++){poly(x,[i*w*.4-7,8+Math.abs(i)*3,i*w*.62,-13+Math.abs(i)*6,i*w*.4+7,8+Math.abs(i)*3]);x.fill()}},
flat:(x,a,w)=>{x.fillStyle=C[a];x.fillRect(-w*.8,-4,w*1.6,10);x.fillStyle=dk(a);x.fillRect(w*.3,-4,w*.5,10)},
/* hats */
cone:(x,a)=>{solid(x,()=>poly(x,[-17,5,0,-36,17,5]),a,'',-17,-36,17,5,.1);x.fillStyle=C.c;disc(x,0,-37,5);x.fill();x.fillRect(-17,1,34,5)},steeple:(x,a)=>{solid(x,()=>poly(x,[-15,5,0,-52,15,5]),a,'',-15,-52,15,5,.1);x.fillStyle=C.r;x.fillRect(-15,-1,30,6)},brim:(x,a)=>{solid(x,()=>{x.beginPath();x.ellipse(0,2,20,20,0,Math.PI,0);x.closePath()},a,'',-20,-20,20,2);solid(x,()=>disc(x,0,3,37,6),'c','',-37,-4,37,9)},bowl:(x,a)=>{solid(x,()=>{x.beginPath();x.ellipse(0,4,21,24,0,Math.PI,0);x.closePath()},a,'',-21,-20,21,4);x.fillStyle=C.c;x.fillRect(-26,2,52,5)},fez:(x,a)=>{solid(x,()=>poly(x,[-16,5,-12,-21,12,-21,16,5]),a,'',-16,-21,16,5);x.strokeStyle=C.y;x.lineWidth=2.4;x.beginPath();x.moveTo(0,-21);x.lineTo(15,-17);x.lineTo(17,-5);x.stroke();x.fillStyle=C.y;disc(x,17,-4,3);x.fill()},stack:(x,a)=>{const l=[[22,a],[17,'c'],[13,a],[9,'c'],[5,'r']];l.forEach(([w,c],i)=>solid(x,()=>{x.beginPath();x.rect(-w,-6-i*9,w*2,10)},c,'',-w,-6-i*9,w,4-i*9))},crown:(x,a)=>{solid(x,()=>poly(x,[-20,5,-24,-19,-10,-6,0,-25,10,-6,24,-19,20,5]),a,'',-22,-25,22,5);x.fillStyle=C.r;for(const [u,v] of[[-24,-20],[0,-26],[24,-20]]){disc(x,u,v,3.6);x.fill()}},sailor:(x,a)=>{solid(x,()=>poly(x,[-27,-7,-20,6,20,6,27,-7]),'c','',-27,-7,27,6);solid(x,()=>{x.beginPath();x.ellipse(0,-6,19,12,0,Math.PI,0);x.closePath()},a,'',-19,-18,19,-6)},top:(x,a)=>{solid(x,()=>{x.beginPath();x.rect(-15,-34,30,38)},a,'',-15,-34,15,4);x.fillStyle=C.c;x.fillRect(-15,-7,30,6);solid(x,()=>disc(x,0,4,26,5),a,'',-26,-1,26,9)},jester:(x,a)=>{solid(x,()=>poly(x,[-20,5,-34,-17,-9,-10,0,-30,9,-10,34,-17,20,5]),a,'',-34,-30,34,5,.1);for(const [u,v,c] of[[-34,-16,'y'],[0,-31,'b'],[34,-16,'y']]){x.fillStyle=C[c];disc(x,u,v,4.6);x.fill()}x.fillStyle=C.c;x.fillRect(-20,1,40,5)},cap:(x,a)=>{solid(x,()=>{x.beginPath();x.ellipse(0,4,22,19,0,Math.PI,0);x.closePath()},a,'',-22,-15,22,4);solid(x,()=>{x.beginPath();x.rect(4,1,32,6)},'c','',4,1,36,7);x.fillStyle=C.c;disc(x,0,-16,3.5);x.fill()}};
const HATS='cone steeple brim bowl fez stack crown sailor top jester cap'.split(' ');
const loan=x=>{solid(x,()=>poly(x,[-13,5,0,-27,13,5]),'c','',-13,-27,13,5,.1);x.fillStyle=C.r;disc(x,0,-28,4.5);x.fill();x.fillRect(-13,1,26,5)};
const neck=(x,q)=>{if(q.extra==='ruff'){x.fillStyle=C.c;for(let i=-3;i<4;i++){poly(x,[i*8-7,-54,i*8,-63,i*8+7,-54,i*8,-47]);x.fill()}x.fillStyle=C.c2;for(let i=1;i<4;i++){poly(x,[i*8,-63,i*8+7,-54,i*8,-47]);x.fill()}}else if(q.extra==='tie'){x.fillStyle=C[q.ac];poly(x,[0,-50,-14,-58,-14,-42]);x.fill();x.fillStyle=dk(q.ac);poly(x,[0,-50,14,-58,14,-42]);x.fill();x.fillStyle=C.c;disc(x,0,-50,3.4);x.fill()}else if(q.extra==='beads'){for(let i=-3;i<4;i++){x.fillStyle=i%2?C.c:C[q.ac];disc(x,i*6.4,-52+(9-i*i)*1.1,4);x.fill()}}};
const HEADTOP={ball:-23,egg:-25,disc:-24,cube:-22,cyl:-24,cone:-26,long:-32,two:-19,none:-16},HEADW={ball:22,egg:19,disc:23,cube:21,cyl:18,cone:14,long:15,two:33,none:10};
/* o: open 0..1, tilt, hop, sq (squash), look, hat (true, false), shut, wow, bored, blink, grey */
const fig=(x,id,px,py,s,o={})=>{const q=SPEC[id];if(!q)return;const open=o.open||0,hop=o.hop||0;x.save();x.translate(px,py-hop*s);x.scale(s*(1+(o.sq||0)*.5),s*(1-(o.sq||0)));
 x.rotate((o.lean||0)*.1);BODY[q.body](x,q.m,q.p==='k'?'':q.p);
 x.save();x.translate(0,-56+(o.sq||0)*6);x.rotate((o.tilt||0)*.3);x.translate(0,-22);const own=HATS.includes(q.top),hat=o.hat===undefined?own:o.hat,mouth=q.head==='two'?11:13,gap=open*15;
 if(q.head==='none'){/* a coat with nobody in it */x.fillStyle=C.r;poly(x,[-24,30,-20,4,0,16,20,4,24,30]);x.fill();x.translate(0,-open*12);face(x,q,o);x.translate(0,-12);if(hat)TOP[q.top](x,q.ac);x.restore();x.restore();return}
 if(open>.03){const cut=(a,b)=>{x.save();x.beginPath();x.rect(-60,a,120,b-a);x.clip()};/* the jaw */cut(mouth,60);headFill(x,q);x.restore();
  /* what is inside */x.save();const w=HEADW[q.head]*.86;if(q.head==='two'){for(const u of[-17,17]){x.fillStyle='#7d160c';x.fillRect(u-13,mouth-gap-3,26,gap+5);x.fillStyle='#f2856b';x.beginPath();x.ellipse(u,mouth+2,8,Math.min(7,gap*.6),0,Math.PI,0);x.fill();x.fillStyle=C.w;x.fillRect(u-11,mouth-gap-2,22,Math.min(4,gap*.4))}}else{x.fillStyle='#7d160c';x.fillRect(-w,mouth-gap-4,w*2,gap+6);x.fillStyle='#5a0d06';x.fillRect(w*.5,mouth-gap-4,w*.5,gap+6);x.fillStyle='#f2856b';x.beginPath();x.ellipse(0,mouth+2,w*.6,Math.min(9,gap*.65),0,Math.PI,0);x.fill();x.fillStyle=C.w;for(let i=-3;i<3;i++)x.fillRect(i*w*.3+.7,mouth-gap-2,w*.3-1.4,Math.min(5,gap*.4))}x.restore();
  x.translate(0,-gap);x.rotate(-open*.1*(o.dir||1));cut(-90,mouth);headFill(x,q);face(x,q,{...o,shut:open>.35||o.shut});x.restore()}
 else{headFill(x,q);face(x,q,o);x.strokeStyle=C.k;x.lineWidth=2.4;x.lineCap='round';const ms=q.head==='two'?[-17,17]:[0];for(const u of ms){x.beginPath();if(o.bored){const c=(o.crack||0)*5;x.moveTo(u-7,mouth+1);x.quadraticCurveTo(u+2,mouth+1,u+8,mouth+1-c)}else if(o.wow)x.ellipse(u,mouth+2,3.4,4,0,0,TAU);else{x.moveTo(u-6,mouth);x.quadraticCurveTo(u,mouth+4.5,u+6,mouth)}x.stroke()}}
 x.translate(0,HEADTOP[q.head]+4);if(q.head==='two'){for(const u of[-17,17]){x.save();x.translate(u,0);x.scale(.72,.72);if(own?hat:true)TOP[q.top](x,q.ac,18);if(!own&&hat)loan(x);x.restore()}}else{const a=q.ac===q.hc?'r':q.ac;if(own){if(hat)TOP[q.top](x,a,HEADW[q.head])}else{TOP[q.top](x,a,HEADW[q.head]);if(hat){x.translate(0,q.top==='bun'?-13:q.top==='bald'?0:-5);loan(x)}}}
 x.restore();neck(x,q);x.restore()};

/* SOUND: every voice is made here. A buzz and a breath go through three mouth shapes, ha by ha */
let AC=null,out=null,mus=null,hall=null,noiseB=null,muted=false;
const graph=K=>{AC=K;out=AC.createGain();out.gain.value=.9;const l=AC.createDynamicsCompressor();l.threshold.value=-16;l.ratio.value=5;out.connect(l);l.connect(AC.destination);mus=AC.createGain();mus.gain.value=.3;mus.connect(out);
 /* a small hall: three soft echoes */hall=AC.createGain();hall.gain.value=.2;let p=hall;for(const d of[.043,.071,.113]){const e=AC.createDelay(.5),g=AC.createGain(),f=AC.createBiquadFilter();e.delayTime.value=d;g.gain.value=.55;f.type='lowpass';f.frequency.value=2600;p.connect(e);e.connect(f);f.connect(g);g.connect(out);p=g}
 noiseB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=noiseB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1};
const wake=()=>{if(muted||demo)return;if(!AC){const K=window.AudioContext||window.webkitAudioContext;if(!K)return;try{graph(new K())}catch{return}}if(AC.state!=='running')AC.resume?.().catch(()=>{})};
const ready=()=>AC&&!muted&&!demo&&AC.state==='running';
const MOUTH={a:[760,1220,2600],o:[480,860,2450],e:[540,1850,2500],i:[330,2250,3000],u:[340,720,2300]};
/* one ha: t when, f pitch, v mouth shape, d how long, g how loud, o: breath, rough, slide, nose */
const ha=(t,f,v,d,g,o={})=>{const M=MOUTH[v]||MOUTH.a,big=o.size||1,sum=AC.createGain(),env=AC.createGain();env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(g,t+.018+.02*(o.breath||.5));env.gain.setTargetAtTime(0,t+d*.42,d*.2);sum.connect(env);env.connect(out);env.connect(hall);
 const a=AC.createOscillator();a.type='sawtooth';const top=f*(1+(o.slide??.14));a.frequency.setValueAtTime(top,t);a.frequency.exponentialRampToValueAtTime(Math.max(40,f*.86),t+d);
 if(o.rough){const r=AC.createOscillator(),rg=AC.createGain();r.frequency.value=o.rough;rg.gain.value=f*.16;r.connect(rg);rg.connect(a.frequency);r.start(t);r.stop(t+d+.1)}
 const ag=AC.createGain();ag.gain.setValueAtTime(0,t);ag.gain.linearRampToValueAtTime(1,t+.05);a.connect(ag);
 const n=AC.createBufferSource(),ng=AC.createGain();n.buffer=noiseB;const br=o.breath??.5;ng.gain.setValueAtTime(br*1.5,t);ng.gain.setTargetAtTime(br*.12,t+.035,.03);n.connect(ng);
 M.forEach((m,i)=>{const b=AC.createBiquadFilter(),k=AC.createGain();b.type='bandpass';b.frequency.setValueAtTime(m*big*.92,t);b.frequency.linearRampToValueAtTime(m*big,t+d*.3);b.Q.value=[6,9,10][i];k.gain.value=[2.1,1.25,.55][i];ag.connect(b);ng.connect(b);b.connect(k);k.connect(sum)});
 const lo=AC.createBiquadFilter();lo.type='lowpass';lo.frequency.value=420;const lg=AC.createGain();lg.gain.value=.16;ag.connect(lo);lo.connect(lg);lg.connect(sum);a.start(t);a.stop(t+d+.12);n.start(t,Math.random()*.7,d+.1)};
const puff=(t,f,d,g,q=1.4,to=0)=>{const s=AC.createBufferSource(),b=AC.createBiquadFilter(),e=AC.createGain();s.buffer=noiseB;b.type='bandpass';b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+d);b.Q.value=q;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g,t+.01);e.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(b);b.connect(e);e.connect(out);s.start(t,Math.random()*.6,d+.05);return e};
/* a snort: breath pulled in, chopped thirty times a second */
const snort=(t,g,low=1)=>{const e=puff(t,420*low,.34,Math.min(3,g*9),1.6,820*low),l=AC.createOscillator(),lg=AC.createGain(),am=AC.createGain();am.gain.value=.5;l.type='square';l.frequency.setValueAtTime(34,t);l.frequency.linearRampToValueAtTime(24,t+.3);lg.gain.value=.5;l.connect(lg);lg.connect(am.gain);try{e.disconnect();e.connect(am);am.connect(out)}catch{}l.start(t);l.stop(t+.34)};
const wheeze=(t,f,d,g)=>{const o=AC.createOscillator(),e=AC.createGain();o.type='sine';o.frequency.setValueAtTime(f,t);o.frequency.linearRampToValueAtTime(f*1.3,t+d*.5);o.frequency.linearRampToValueAtTime(f*.95,t+d);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g*.3,t+d*.3);e.gain.linearRampToValueAtTime(0,t+d);o.connect(e);e.connect(out);e.connect(hall);o.start(t);o.stop(t+d+.02);puff(t,f*1.6,d,g*.55,5)};
/* everybody's own way of laughing: pitch, mouth, ha's a second, and what else */
const VOX={},KINDS=['ha','ha','ha','hee','ho','snort','wheeze','giggle','bark','ha'];Object.keys(SPEC).forEach((k,i)=>{const q=SPEC[k],h=(i*7919+k.length*131)%97/97,deep={cube:.62,inv:.5,steps:.66,ball:.8,cyl:.7,cone:1.05,bell:1.1,rings:1.35,discs:1.15,hour:1.5}[q.body];VOX[k]={f:215*deep*(.88+h*.3),v:q.nose==='tip'?'eai'[i%3]:q.nose==='ball'?'ao'[i%2]:'aoe'[i%3],r:5+h*2.6,kind:KINDS[(i*3+(k.charCodeAt(1)||0))%KINDS.length],size:.86+.3*Math.min(1,deep/1.5)}});
Object.assign(VOX.wheeze,{kind:'wheeze',f:190});Object.assign(VOX.fit,{kind:'giggle',f:330,v:'i'});Object.assign(VOX.boom,{kind:'ho',f:98,v:'o',r:4});Object.assign(VOX.gus,{kind:'ha',f:170,v:'a'});Object.assign(VOX.grump,{kind:'bark',f:105,v:'o'});Object.assign(VOX.whisper,{kind:'giggle',f:420,v:'i'});Object.assign(VOX.loud,{kind:'bark',f:160,v:'a'});Object.assign(VOX.sneeze,{kind:'snort'});Object.assign(VOX.ghost,{kind:'ho',f:150,v:'u',r:3.4});Object.assign(VOX.ned,{kind:'snort'});Object.assign(VOX.pim,{kind:'giggle',f:300,v:'e'});Object.assign(VOX.oblong,{kind:'ho',f:118,v:'o'});Object.assign(VOX.hoop,{kind:'ha',f:310,v:'a'});Object.assign(VOX.cone,{kind:'bark',f:130,v:'a'});Object.assign(VOX.knob,{kind:'snort',f:140});Object.assign(VOX['host-never'],{kind:'ha',f:205,v:'a',r:4.6,size:1});
/* id laughs n times from now+at. big 0..1: how far gone the table already is */
const giggle=(id,n=3,big=0,at=0,loud=1)=>{if(!ready())return;const q=VOX[id]||VOX.pim;let t=AC.currentTime+at;const up=1+big*.45,g=(.3+.2*big)*loud,step=1/(q.r*(1+big*.35));if(q.kind==='snort'){snort(t,g*.8,q.f<150?.8:1.15);t+=.3}if(q.kind==='wheeze'&&n>2){wheeze(t,q.f*4.6,.34,g);t+=.36}
 for(let i=0;i<n;i++){const k=i/Math.max(1,n-1),arc=1+.12*Math.sin(k*3)-.16*k,f=q.f*up*arc*(1+(Math.random()-.5)*.05),d=step*(q.kind==='bark'?.6:q.kind==='giggle'?.66:.86),v=q.kind==='hee'?'i':q.v;ha(t,f*(q.kind==='giggle'?1.12:1),v,d,g*(1-.35*k),{size:q.size,breath:q.kind==='wheeze'?1.1:q.kind==='ho'?.3:.55,rough:q.kind==='bark'?38:big>.75?30:0,slide:q.kind==='hee'||q.kind==='giggle'?.3:.14});t+=step*(.94+Math.random()*.14)}
 if(big>.55&&n>3)wheeze(t+.02,q.f*3.4,.28,g*.7);return t-AC.currentTime};
const pluck=(f,d,v,at=0,type='triangle',to)=>{if(!ready())return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.005);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(to||out);o.start(t);o.stop(t+d+.05)};
const N=n=>261.63*2**(n/12),glass=(n,v=.1,at=0)=>{pluck(N(n+24),.9,v,at,'sine');pluck(N(n+24)*2.76,.4,v*.4,at,'sine')},thud=(f,v,at=0)=>{if(!ready())return;pluck(f,.16,v,at,'sine');puff(AC.currentTime+at,f*5,.07,v*.7)};
const SND={tick:()=>pluck(N(12),.07,.1),sit:i=>{thud(120+i*14,.34);glass([0,2,4,7,9,12][i%6],.05,.05)},up:()=>{thud(170,.18);pluck(N(7),.1,.08)},swap:()=>{thud(130,.26);thud(160,.26,.07)},bell:()=>{for(const d of[0,.16])glass(7,.16,d)},no:()=>{thud(90,.3);thud(80,.3,.1)},page:()=>{if(ready())puff(AC.currentTime,2600,.14,.3,1,4200)},thing:()=>{pluck(N(19),.16,.12);pluck(N(24),.2,.1,.05)},hat:()=>{if(ready())puff(AC.currentTime,900,.16,.3,1,2400);pluck(N(16),.1,.08,.08)},back:()=>{if(ready())puff(AC.currentTime,2400,.34,.5,1.2,500)},joke:()=>{for(let i=0;i<3;i++)glass(0,.11,i*.11)},count:k=>pluck(N([0,2,4,7,9,12,14,16,19,21,24][k%11]),.14,.1),total:b=>{[0,4,7,12,16].slice(0,2+Math.round(b*3)).forEach((n,i)=>{pluck(N(n),.6,.14,i*.06);pluck(N(n-12),.6,.1,i*.06)})},
 chandelier:()=>{for(let i=0;i<16;i++)glass([0,4,7,11,14,16][i%6]+(i%3)*2,.05+.03*Math.random(),i*.1+Math.random()*.06)},lose:()=>{[4,2,-1,-5].forEach((n,i)=>pluck(N(n),.5,.14,i*.2));for(let i=0;i<4;i++)thud(110,.16,.9+i*.17)},take:()=>{[0,7,12].forEach((n,i)=>pluck(N(n),.4,.13,i*.07));thud(140,.2,.2)},crash:()=>{thud(60,.6);for(let i=0;i<20;i++)glass(i*3%19,.07,i*.05)}};
const snd=(k,a)=>{if(!ready())return;try{SND[k]?.(a)}catch{}};
/* a small band in the next room: bassoon on one and three, plucked strings between */
const TUNES=[[0,4,7,9,12],[0,3,7,10,12],[0,2,5,7,9],[0,4,6,7,11],[0,3,5,8,12],[0,2,7,9,14],[0,4,7,10,12],[0,2,6,9,11],[0,1,5,7,8]];let mAt=0,mI=0,mN=2;
const band=(k,soft)=>{if(!ready())return;const t=AC.currentTime,T=TUNES[k%9];if(mAt<t-.3)mAt=t+.05;mus.gain.setTargetAtTime(soft?.1:.3,t,.2);const b=k===8?.36:.25;while(mAt<t+.2){const at=mAt-t,s=mI%8,root=[-24,-24,-19,-17][(mI>>3)%4];if(s===0)pluck(N(root),.3,.3,at,'triangle',mus);if(s===4)pluck(N(root+7),.25,.22,at,'triangle',mus);if(s%4===2){pluck(N(T[1]),.1,.12,at,'triangle',mus);pluck(N(T[2]),.1,.12,at,'triangle',mus)}if(Math.random()<(s%2?.12:.34)){mN=Math.max(0,Math.min(9,mN+Math.floor(Math.random()*5)-2));pluck(N(T[mN%5]+(mN>4?12:0)),.22,.16,at,'sine',mus)}mAt+=b*(s%2?.84:1.16);mI++}};

/* WORDS: nobody ever hears the whole joke, only the end of it */
const JOKES=['…and that was never an umbrella.','…so the bishop sat on it.','…“No,” said the goose, “that’s my wife.”','…which is why we keep it in the bath.','…and the other one was a trombone.','…“Then whose leg is this?”','…so I said, that’s not soup.','…and he’d been the piano all along.','…“I thought you were holding the ladder.”','…and that’s the last time I trust a pelican.','…so now there are two mayors.','…“Not in front of the cheese,” she said.','…and it still had the price on.','…but the cow had already signed.','…“Madam, this is the lift.”','…and they buried the wrong canoe.','…so we ate the map.','…“Three, if you count the vicar.”','…and the door was painted on.','…which explains the marmalade.','…“He’s not lost. He’s a statue.”','…and it was Wednesday the whole time.','…so the dentist kept it as a pet.','…“That’s what the other horse said.”','…and nobody has mentioned the boat since.','…but he had it on upside down.','…“Well, it isn’t my trifle.”','…and that was the short version.','…so I gave her back the chimney.','…“You should see the other scarecrow.”','…and there was Uncle, inside the cello.','…which is not what you say to a judge.','…“I only asked for the salt.”','…and it turned out to be load-bearing.','…so the wedding went ahead without the floor.','…“Ours has wheels.”','…and the penguin took the blame.','…but it was the wrong moon.'];
const SHY=['Hm.','Pardon?','I don’t get it.','Is that the end?','What did she say?','Was there a horse in it?'],WARM=['Ha!','Oh, that’s good.','A horse! Ha!','Stop it.','Again, again!'],SAVED=['Nobody is going home now!','Oh, we are staying. We are staying!','Sit down, everybody! Ha!','I knew it. I knew it!','Who invited you? Ha! Me!'],WILD=['I can’t breathe!','My sides! My good sides!','Somebody hold my teeth!','Oh no. Oh no no no.','It hurts! More!'];
const SIZES=[[0,'Silence.'],[1,'A cough'],[6,'A smirk'],[15,'A titter'],[35,'A giggle'],[80,'A good laugh'],[200,'A very good laugh'],[500,'A roar'],[1500,'A table in tears'],[5000,'Heard next door'],[20000,'Heard across the river'],[100000,'The soup is on the ceiling'],[1000000,'Birds have left the city'],[20000000,'Felt by ships at sea'],[1000000000,'The moon looked round'],[1000000000000,'There is no word for this']];
const sizeWord=v=>{let w='';for(const [n,t] of SIZES)if(v>=B(n))w=t;return w};
const HOUSES=['The Narrow House','Too Many Stairs','The Glasshouse','The Lighthouse','The House on Its Side','The Houseboat','The Opera Box','The Observatory','Great-Aunt Nought’s'];
const COURSE={soup:'Soup',fish:'Fish',roast:'Roast',pudding:'Pudding'};
/* big numbers: every digit as long as it can be read, then in words, and the exact one is a tap away */
const NAMES=['','thousand','million','billion','trillion','quadrillion','quintillion','sextillion','septillion','octillion','nonillion','decillion'];
const exact=v=>(''+v).replace(/\B(?=(\d{3})+(?!\d))/g,',');
const fmt=(v,max=12)=>{const s=''+v;if(s.length<=max)return exact(v);const k=Math.floor((s.length-1)/3),h=s.length-k*3;return NAMES[k]?`${s.slice(0,h)}.${s.slice(h,h+2)} ${NAMES[k]}`:`${s[0]}.${s.slice(1,3)}, and ${s.length-1} more digits`};
/* drawings for the things: a few solids each, in a box of 24 */
const ICON={spoons:'e r 7 7 3 5|l 7 11 7 21|e y 16 7 3 5|l 16 11 16 21',bubbles:'h b 12 13 9|c c 8 7 2.5|c c 14 5 3|c y 17 9 2',clock:'c c 12 13 9|l 12 13 12 7|l 12 13 17 15|r r 9 1 6 3',umbrellas:'r b 5 12 14 11|l 9 12 7 2|l 15 12 17 3|t r 2 8 7 1 12 8',list:'r c 6 2 12 20|l 9 7 15 7|l 9 12 13 12',book:'r r 3 5 18 15|r c 11 5 2 15|l 5 9 9 9|l 15 9 19 9',candle:'r c 9 9 6 13|t y 9 9 12 1 15 9|r r 5 20 14 3',butler:'t k 3 22 12 9 21 22|c c 12 7 5|t r 12 14 7 11 7 17|t r 12 14 17 11 17 17',cuckoo:'t r 2 10 12 1 22 10|r y 5 10 14 12|c k 12 15 4|t c 10 15 20 14 10 18',wall:'r r 2 2 4 20|r c 6 2 4 20|r r 10 2 4 20|r c 14 2 4 20|r r 18 2 4 20',spots:'r b 2 3 20 18|c c 7 8 2.4|c c 16 8 2.4|c c 11 14 2.4|c c 19 17 2|c c 5 18 2',rug:'r y 2 6 20 12|l 3 12 7 8|l 7 8 11 14|l 11 14 15 8|l 15 8 20 14',pins:'l 6 21 10 5|l 14 21 16 6|c r 10 5 3.5|c b 17 5 3.5',trumpet:'t y 2 4 2 20 15 12|r y 12 10 10 4|c r 21 12 3',stairs:'r r 2 17 20 5|r r 8 12 14 5|r r 14 7 8 5|r c 2 16 6 2|r c 8 11 6 2|r c 14 6 8 2',board:'r y 1 9 22 6|c k 4 12 1|c k 20 12 1|l 12 9 14 15',squeak:'r r 6 2 3 20|r r 6 12 12 3|r r 15 12 3 10|l 20 6 23 4|l 20 9 23 10',rude:'e r 12 14 10 6|r k 20 12 4 4|c c 8 12 2',mirror:'e y 12 11 8 10|e c 12 11 6 8|r y 10 20 4 4|l 9 12 14 6',valet:'t b 3 22 12 9 21 22|c n 12 7 5|t c 12 14 7 11 7 17|t c 12 14 17 11 17 17',spoon:'e y 12 7 5 6|l 12 12 12 22|l 9 5 15 5|l 15 5 11 10',abacus:'r r 2 3 20 2|r r 2 19 20 2|l 7 4 7 20|l 12 4 12 20|l 17 4 17 20|c b 7 9 2.6|c y 12 14 2.6|c b 17 8 2.6|c r 7 15 2.6',flags:'l 1 5 23 5|t r 2 5 8 5 5 14|t b 9 5 15 5 12 14|t y 16 5 22 5 19 14',pair:'t c 3 20 7 5 11 20|t c 13 20 17 5 21 20|r r 3 16 8 3|r r 13 16 8 3',coatrack:'r y 11 3 2 19|r y 6 21 12 2|l 12 7 5 4|l 12 7 19 4|l 12 12 5 9|l 12 12 19 9|c r 5 4 2.4|c r 19 4 2.4',empty:'r k 6 2 3 20|r k 6 12 12 3|r k 15 12 3 10|r y 9 11 7 2',draught:'r b 3 2 18 20|r c 11 2 2 20|r c 3 10 18 2|l 1 7 9 7|l 13 16 23 16',fish:'e b 10 12 8 5|t b 16 12 23 6 23 18|c c 6 11 1.6|l 11 8 11 16',pudding:'h r 12 15 9|r c 1 15 22 4|c y 12 4 3',hatstand:'r n 11 6 2 16|r n 6 21 12 2|t r 5 9 12 0 19 9|r c 4 8 16 2',chair:'r y 6 2 3 20|r y 6 12 12 3|r y 15 12 3 10|r r 18 3 2 7|r r 15.5 5.5 7 2',porch:'t r 1 9 12 1 23 9|r c 4 9 3 13|r c 17 9 3 13|r b 9 11 6 11',bell:'h y 12 16 9|r k 2 16 20 4|c r 12 6 2.5',wobble:'r c 1 6 22 4|l 5 10 3 21|l 19 10 21 18|c r 9 3 2.5',lemon:'e y 12 8 9 6|t y 9 12 15 12 12 22|r c 7 21 10 2|c c 9 7 1.6',screen:'t b 2 4 8 2 8 22|t b 2 4 2 20 8 22|t y 8 2 15 4 15 20|t y 8 2 8 22 15 20|t r 15 4 22 2 22 22|t r 15 4 15 20 22 22',gran:'r y 3 1 18 22|r b 6 4 12 16|c p 12 10 4|t r 6 20 12 13 18 20',jar:'r b 5 7 14 15|r c 4 3 16 4|c y 10 16 3|c r 15 13 2.5',mat:'r n 1 8 22 10|l 5 11 5 15|l 10 11 10 15|l 15 11 19 15|l 19 11 15 15',left:'e c 12 17 10 4|h y 12 16 7|c r 12 8 2'};
const iconDraw=(x,k,px,py,s)=>{x.save();x.translate(px-s/2,py-s/2);x.scale(s/24,s/24);for(const q of ICON[k].split('|')){const a=q.split(' ');if(a[0]==='l'){const [,p,r,u,v]=a.map(Number);x.strokeStyle=C.k;x.lineWidth=2.2;x.lineCap='round';x.beginPath();x.moveTo(p,r);x.lineTo(u,v);x.stroke();continue}x.fillStyle=C[a[1]];const n=a.slice(2).map(Number);if(a[0]==='r')x.fillRect(...n);else if(a[0]==='t'){poly(x,n);x.fill()}else if(a[0]==='c'){disc(x,...n);x.fill()}else if(a[0]==='e'){disc(x,...n);x.fill()}else if(a[0]==='h'){x.beginPath();x.arc(n[0],n[1],n[2],Math.PI,0);x.closePath();x.fill()}}x.restore()};

/* THE PAGE */
const cv=document.getElementById('cv'),KEY='funnier-at-the-other-end-1',calm=matchMedia('(prefers-reduced-motion:reduce)').matches,F='Futura,"Century Gothic","Avenir Next","Trebuchet MS",sans-serif';
let X=cv.getContext('2d');const Xmain=X;
let W=0,HH=0,dpr=1,topPad=0,lowPad=0,y0=0,y1=0,wide=false,M=null,S=null,now=0,last=0,hits=[],fx=[],scr='table',sel=null,play=null,paused=false,demo=false,hint=null,press=null,focus=-1,keys=false,say='',sayAt=-9e9,arm=false,slow=0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=t=>1-(1-clamp(t,0,1))**3,back=t=>{t=clamp(t,0,1);const c=1.9;return 1+(c+1)*(t-1)**3+c*(t-1)**2},lerp=(a,b,t)=>a+(b-a)*t,$=id=>document.getElementById(id);
const voice=s=>{if(demo)return;const e=$('tell');if(e.textContent!==s)e.textContent=s};

/* ---- saving ---- */
const whole=(v,d=0)=>Number.isFinite(v)?Math.max(0,Math.floor(v)):d,digitsOk=s=>typeof s==='string'&&/^\d{1,400}$/.test(s);/* in a feed the feed shows the name and the way in */const alone=()=>document.documentElement.dataset.feed===undefined;
const goodSeason=s=>{try{if(!s||s.v!==1||!Array.isArray(s.book)||s.book.length<1||s.book.length>80||typeof s.host!=='string'||!Object.hasOwn(H,s.host)||!Number.isInteger(s.ev)||s.ev<0||s.ev>=EVE||!Number.isFinite(s.r)||!Number.isInteger(s.nu))return false;const us=new Set();for(const g of s.book){if(!Object.hasOwn(G,g.id)||!Number.isInteger(g.u)||g.u<1||us.has(g.u))return false;us.add(g.u);g.g=whole(g.g);g.x=whole(g.x);g.w=whole(g.w)}
 if(!Array.isArray(s.things)||s.things.some(k=>!Object.hasOwn(T,k))||!Object.hasOwn(ODD,s.odd)||!['table','guest','thing','invite','lost','end'].includes(s.phase)||!digitsOk(s.sum)||!digitsOk(s.target)||!/[1-9]/.test(s.target)||!(s.best===null||digitsOk(s.best)))return false;s.things=[...new Set(s.things)];s.seen=Array.isArray(s.seen)?s.seen.filter(k=>Object.hasOwn(H,k)):['welcome'];s.left=whole(s.left);s.heat=Math.min(8,whole(s.heat));s.gone=whole(s.gone);s.ease=Math.min(7,whole(s.ease));s.spare=whole(s.spare);s.bells=whole(s.bells);s.start=whole(s.start);s.course=whole(s.course);s.courses=s.courses===3?3:4;if(!Array.isArray(s.hist))s.hist=[];
 /* between evenings nobody is at the table, and somebody may just have gone home */if(s.phase!=='table')for(const k of ['hand','draw','disc','seats'])if(Array.isArray(s[k]))s[k]=s[k].filter(u=>!u||us.has(u));const all=[];for(const k of ['hand','draw','disc','seats']){if(!Array.isArray(s[k]))return false;for(const u of s[k])if(u)all.push(u)}if(new Set(all).size!==all.length||all.some(u=>!us.has(u)))return false;
 if(s.phase==='table'){if(s.seats.length!==seatsN(s)||s.course>=s.courses||!s.hand.length&&!s.seats.some(u=>u)||all.length!==s.book.length)return false}
 if(['guest','thing','invite'].includes(s.phase)&&(!Array.isArray(s.offers)||s.phase==='invite'&&!s.offers.length||s.offers.some(k=>!Object.hasOwn({guest:G,thing:T,invite:H}[s.phase],k))))return false;return true}catch{return false}};
const load=()=>{const m=fresh();let s=null;try{const o=JSON.parse(localStorage.getItem(KEY)||'null');if(o&&o.v===1){const q=o.M||{};for(const k of ['won','seasons','lost','row','heat','top'])m[k]=whole(q[k]);m.heat=Math.min(8,m.heat);for(const [k,D] of [['met',G],['things',T],['hosts',H]])for(const i in q[k]||{})if(Object.hasOwn(D,i))m[k][i]=1;if(digitsOk(q.best))m.best=q.best;m.hints=q.hints&&typeof q.hints==='object'?{sit:whole(q.hints.sit),joke:whole(q.hints.joke),swap:whole(q.hints.swap),bell:whole(q.hints.bell)}:{sit:0,joke:0,swap:0,bell:0};muted=!!o.muted;if(goodSeason(o.S))s=o.S;if(o.friends&&Array.isArray(o.friends))m.friends=o.friends.filter(k=>Object.hasOwn(G,k)).slice(0,3)}}catch{}m.hints=m.hints||{sit:0,joke:0,swap:0,bell:0};return [m,s]};
const save=()=>{if(demo)return;try{localStorage.setItem(KEY,JSON.stringify({v:1,M,S,muted,friends:M.friends}))}catch{}};
/* the very first table: three are seated, somebody waits, one chair is free */
const firstTable=()=>{const s=season(M,71);const id=k=>s.book.find(g=>g.id===k).u;s.seats=[id('pim'),id('oblong'),id('hoop'),0,id('knob')];s.hand=[id('cone'),id('dot'),id('echo')];s.draw=s.book.map(g=>g.u).filter(u=>!s.seats.includes(u)&&!s.hand.includes(u));return s};

/* ---- the size of everything ---- */
const size=()=>{W=Page.innerWidth;HH=Page.innerHeight;const p=getComputedStyle($('pad'));topPad=parseFloat(p.paddingTop)||0;lowPad=parseFloat(p.paddingBottom)||0;const feed=document.documentElement.dataset.feed!==undefined||document.body.dataset.feed!==undefined;dpr=Math.min(2,window.devicePixelRatio||1)*(slow>2?.7:1);cv.width=Math.round(W*dpr);cv.height=Math.round(HH*dpr);y0=topPad+4;y1=HH-lowPad-(feed?4:HH>560?46:12);if(y1-y0<300)y1=Math.min(HH-4,y0+300);wide=W>(y1-y0)*1.12&&W>560;cards.clear();bgKey='';pvKey=''};
const txt=(s,x,y,px,o={})=>{X.font=`${o.w||700} ${px}px ${F}`;if(o.max){const w=X.measureText(s).width;if(w>o.max){px=Math.max(o.min||11,px*o.max/w);X.font=`${o.w||700} ${px}px ${F}`}}X.textAlign=o.a||'center';X.textBaseline=o.b||'middle';if(o.line){X.lineWidth=o.lw||5;X.lineJoin='round';X.strokeStyle=o.line;X.strokeText(s,x,y)}X.fillStyle=o.c||C.k;X.fillText(s,x,y)};
const wrap=(s,px,max,w=600)=>{X.font=`${w} ${px}px ${F}`;const out=[];let l='';for(const q of s.split(' ')){const t=l?l+' '+q:q;if(l&&X.measureText(t).width>max){out.push(l);l=q}else l=t}if(l)out.push(l);return out};
/* words that fill a box: as large as they fit, never under 13 */
const para=(s,x,y,w,h,px,o={})=>{let l,lh;for(;;px-=.5){l=wrap(s,px,w,o.w);lh=px*1.2;if(l.length*lh<=h||px<=(o.min||13))break}const top=o.mid?y+(h-l.length*lh)/2:y;l.forEach((t,i)=>txt(t,o.a==='left'?x:x+w/2,top+lh*(i+.5),px,{...o,w:o.w||600,max:w,min:10}));return l.length*lh};
const box=(x,y,w,h,c)=>{X.fillStyle=c;X.fillRect(x,y,w,h)};
const hit=(id,x,y,w,h,label,o={})=>{hits.push({id,x,y,w,h,label,...o});return press?.id===id&&!press.off};

/* ---- the rooms: each house its own poster ---- */
let bg=null,bgKey='';
const roomKey=()=>S&&!demo?S.phase==='lost'?S.ev:S.ev:S?S.ev:0;
const ROOM=[
(x,w,h)=>{x.fillStyle=C.c2;x.fillRect(0,0,w,h);x.fillStyle=C.r;disc(x,w*.5,h*.42,Math.min(w,h)*.42);x.fill();x.fillStyle=C.c;for(let i=-2;i<3;i++){x.fillRect(w*.5+i*w*.17-w*.02,0,w*.04,h)}x.fillStyle=C.y;x.fillRect(0,h*.62,w,h*.05)},
(x,w,h)=>{x.fillStyle=C.y;x.fillRect(0,0,w,h);const n=9,a=w/n;for(let i=0;i<n;i++){x.fillStyle=i%2?C.c:C.c2;x.fillRect(i*a,h-(i+1)*h/n*.95,a+1,h);x.fillStyle=C.b;x.fillRect(i*a,h-(i+1)*h/n*.95,a+1,h*.022)}x.fillStyle=C.r;disc(x,w*.2,h*.22,Math.min(w,h)*.13);x.fill()},
(x,w,h)=>{x.fillStyle=C.c;x.fillRect(0,0,w,h);const a=Math.max(58,Math.min(w,h)/5);let k=3;for(let j=0;j*a<h;j++)for(let i=0;i*a<w;i++){k=(k*31+17)%97;x.fillStyle=[C.c,C.c2,C.c,C.b,C.c2,C.y,C.c,C.c2,C.r,C.c][k%10];x.fillRect(i*a+2,j*a+2,a-4,a-4);if(k%4===1){x.fillStyle='rgba(20,17,14,.14)';poly(x,[i*a+2,j*a+a-2,i*a+a-2,j*a+2,i*a+a-2,j*a+a-2]);x.fill()}}},
(x,w,h)=>{x.fillStyle=C.b2;x.fillRect(0,0,w,h);x.fillStyle=C.y;poly(x,[w*.5,h*.16,-w*.1,-h*.1,-w*.1,h*.42]);x.fill();x.fillStyle='#f8d15c';poly(x,[w*.5,h*.16,w*1.1,h*.02,w*1.1,h*.5]);x.fill();const t=Math.min(w*.22,h*.3);for(let i=0;i<7;i++){x.fillStyle=i%2?C.r:C.c;x.fillRect(w*.5-t*(.32+i*.05),h*.2+i*h*.13,t*(.64+i*.1),h*.131)}x.fillStyle=C.c;disc(x,w*.5,h*.16,t*.4);x.fill();x.fillStyle=C.b;for(let i=0;i<14;i++){disc(x,i*w/12,h*.98,w/16);x.fill()}},
(x,w,h)=>{x.fillStyle=C.r;x.fillRect(0,0,w,h);x.save();x.translate(w/2,h/2);x.rotate(-.24);const a=Math.max(w,h);for(let i=-4;i<5;i++){x.fillStyle=i%2?C.c:C.r2;x.fillRect(i*a*.16,-a,a*.07,a*2)}x.fillStyle=C.b;x.fillRect(-a*.3,-a*.18,a*.16,a*.24);x.fillStyle=C.y;x.fillRect(a*.1,-a*.2,a*.2,a*.16);x.fillStyle=C.k;x.fillRect(a*.195,-a*.2,a*.012,a*.16);x.fillRect(a*.1,-a*.126,a*.2,a*.012);x.restore()},
(x,w,h)=>{x.fillStyle=C.c;x.fillRect(0,0,w,h);const r=Math.min(w/5,h*.13);for(let i=0;i<Math.ceil(w/(r*2.6))+1;i++){const a=i*r*2.6+r*.9;x.fillStyle=C.k;disc(x,a,h*.24,r);x.fill();x.fillStyle=i%3===1?C.y:C.b;disc(x,a,h*.24,r*.78);x.fill();x.fillStyle=C.c;x.fillRect(a-r*.78,h*.24+r*.2,r*1.56,r*.1)}for(let j=0;j<5;j++){x.fillStyle=[C.b,C.b2][j%2];x.beginPath();const b=h*(.5+j*.11);x.moveTo(0,h);for(let i=0;i<=24;i++)x.lineTo(i/24*w,b+Math.sin(i*1.3+j*1.7)*h*.02);x.lineTo(w,h);x.fill()}},
(x,w,h)=>{x.fillStyle=C.k2;x.fillRect(0,0,w,h);for(let i=5;i>0;i--){x.fillStyle=[C.r,C.y,C.r,C.c,C.b][i-1];disc(x,w/2,h*.66,Math.min(w*.16,h*.17)*i);x.fill()}for(const s of[0,1]){x.save();if(s){x.translate(w,0);x.scale(-1,1)}for(let i=0;i<4;i++){x.fillStyle=i%2?C.r2:C.r;x.beginPath();x.moveTo(i*w*.05,0);x.lineTo((i+1)*w*.05,0);x.quadraticCurveTo((i+1)*w*.05,h*.6,(i*.4+.3)*w*.05,h);x.lineTo(0,h);x.lineTo(i?i*w*.03:0,h);x.fill()}x.restore()}},
(x,w,h)=>{x.fillStyle='#17213d';x.fillRect(0,0,w,h);const m=Math.min(w,h);x.lineWidth=m*.008;for(let i=1;i<7;i++){x.strokeStyle=i%2?C.c2:C.b;disc(x,w*.62,h*.34,m*.12*i);x.stroke();x.fillStyle=[C.r,C.y,C.c,C.b][i%4];disc(x,w*.62+Math.cos(i*2.1)*m*.12*i,h*.34+Math.sin(i*2.1)*m*.12*i,m*.02+i*m*.003);x.fill()}x.fillStyle=C.y;disc(x,w*.62,h*.34,m*.075);x.fill();let k=5;for(let i=0;i<60;i++){k=(k*73+41)%9973;x.fillStyle=C.c;x.fillRect(k%w,(k*7)%h,2,2)}},
(x,w,h)=>{x.fillStyle='#b9b5ab';x.fillRect(0,0,w,h);const a=Math.max(44,w/14);for(let i=0;i*a<w;i++){x.fillStyle=i%2?'#a8a49a':'#b9b5ab';x.fillRect(i*a,0,a,h)}x.fillStyle=C.g2;x.fillRect(w*.5-Math.min(w,h)*.17,h*.06,Math.min(w,h)*.34,h*.3);x.fillStyle='#d9d6cd';x.fillRect(w*.5-Math.min(w,h)*.145,h*.08,Math.min(w,h)*.29,h*.26);x.fillStyle=C.k;x.fillRect(w*.5-1.5,h*.08,3,h*.26);x.fillRect(w*.5-Math.min(w,h)*.145,h*.2,Math.min(w,h)*.29,3);x.fillStyle=C.g;x.fillRect(0,h*.55,w,h*.02)},
(x,w,h)=>{x.fillStyle=C.y;x.fillRect(0,0,w,h);const n=22,m=Math.hypot(w,h);for(let i=0;i<n;i++){x.fillStyle=[C.r,C.c,C.b,C.c,C.y][i%5];x.beginPath();x.moveTo(w/2,h*.4);x.arc(w/2,h*.4,m,i/n*TAU,(i+1)/n*TAU);x.fill()}}];
const room=k=>{const key=k+'|'+W+'|'+HH+'|'+dpr;if(bgKey===key)return;bgKey=key;bg=bg||document.createElement('canvas');bg.width=cv.width;bg.height=cv.height;const x=bg.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);ROOM[k](x,W,L.floor);x.fillStyle=k===8?'#4d4a43':C.k;x.fillRect(0,L.floor,W,HH);x.fillStyle=k===8?'#5b5850':'#221d18';const a=W/(wide?16:8);for(let i=0;i<=W/a;i++)if(i%2)poly(x,[i*a,L.floor,(i+1)*a,L.floor,W/2+((i+1)*a-W/2)*2.2,HH,W/2+(i*a-W/2)*2.2,HH]),x.fill()};
/* where things stand */
let L={};
const place=()=>{const n=S?S.seats.length:5,hn=Math.max(7,S?handN(S):7),avail=y1-y0,bar=wide?52:48,info=wide?50:clamp(avail*.1,44,58),hh=wide?clamp(avail*.25,92,190):clamp(avail*.2,80,128);const o={n,bar,info,hh,hy:y1-hh,iy:y1-hh-info-4};o.shelf=!wide&&S?.things.length?26:0;o.ty=y0+bar+o.shelf;o.th=o.iy-o.ty-4;const gap=wide?10:3;o.cw=Math.min(wide?hh*.86:86,(Math.min(W,1500)-8-gap*(hn-1))/hn);o.gap=gap;o.seats=[];
 if(wide){const slots=n+1.55,tw=Math.min(W-24,o.th*3.6+200),cw=tw/slots,band=clamp(o.th*.16,30,58),s=Math.min((o.th-band-14)/142,cw/88),x0=(W-tw)/2+cw*.75;o.band=band;o.s=s;o.col=cw;o.y=[o.ty+o.th-band];for(let i=0;i<n;i++)o.seats.push({x:x0+i*cw,y:o.y[0],s});o.host={x:x0+n*cw+cw*.12,y:o.y[0],s:s*.94};o.mouth={x:x0-cw*.62,y:o.y[0]-s*70};o.left=(W-tw)/2;o.right=(W+tw)/2;o.floor=o.y[0]+band*.9}
 else{const cols=n>5?4:3,cw=(W-20)/cols,rh=o.th/2,band=clamp(rh*.19,22,30),s=Math.min((rh-band-3)/136,cw/88);o.band=band;o.s=s;o.col=cw;o.y=[o.ty+rh-band,o.ty+rh*2-band];for(let i=0;i<cols;i++)o.seats.push({x:6+cw*(i+.5),y:o.y[0],s});for(let i=cols;i<n;i++)o.seats.push({x:6+cw*(cols-1-(i-cols)+.5),y:o.y[1],s});o.host={x:6+cw*.5,y:o.y[1],s:s*.96};o.mouth={x:10,y:o.y[0]-s*100};o.floor=o.y[1]+band}
 L=o};

/* ---- what the next laugh would do, for the chairs that are taken ---- */
let pv=null,pvKey='';
const preview=()=>{if(!S||S.phase!=='table')return null;const k=S.seats.join()+'|'+S.hand.length+'|'+S.course+'|'+S.ev+'|'+S.start+'|'+S.host;if(k!==pvKey){pvKey=k;const r=laugh(env(S));pv=S.seats.map((u,i)=>{if(!u)return null;const q=r.steps.find(t=>t.k==='g'&&t.seat===i&&t.by===undefined);const x=byU(S,u).x;return q?{lab:q.miss?'–':short(q.lab)+(x?' +'+x:''),miss:q.miss,hat:null}:{lab:'–'}});pv.hats=hatsOf(r,S);pv.begin=r.begin}return pv};
const short=l=>{const o=[];for(const t of l){const s=t.startsWith('as ')?'':t==='later +0'?'':t;if(s&&!(s==='again'&&o.includes(s)))o.push(s)}return o.join(' ')||'…'};
/* which hats are on before the laugh comes by */
const hatsOf=(r,s)=>s.seats.map((u,i)=>!!u&&(!!G[byU(s,u).id].h||s.things.includes('hatstand')&&i<2||s.odd==='hats'));

/* ---- cards, baked once ---- */
const cards=new Map();
/* the sign of a hat: whoever has it wears one */const hatSign=(x,y,s)=>{X.save();X.translate(x,y);X.scale(s,s);X.fillStyle=C.k;X.fillRect(-10.5,1,21,7);X.fillRect(-7,-9.5,14,13);X.fillStyle=C.y;X.fillRect(-8.5,3,17,3);X.fillRect(-5,-7.5,10,11);X.fillStyle=C.r;X.fillRect(-5,-.5,10,3);X.restore()};
const card=(id,w,h,g)=>{const key=[id,Math.round(w),Math.round(h),g?.g,g?.x,g?.w,dpr].join();let c=cards.get(key);if(c)return c;if(cards.size>160)cards.clear();c=document.createElement('canvas');c.width=Math.ceil(w*dpr);c.height=Math.ceil(h*dpr);const keep=X,q=G[id];const x=c.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);X=x;
 const big=w>84,fh=big?clamp(h*.3,34,54):clamp(h*.36,32,42);box(0,0,w,h,C.k);box(0,0,w,4,C[MAIN[q.p]]);x.save();x.beginPath();x.rect(0,4,w,h-fh-4);x.clip();const s=Math.min((h-fh-8)/138,w/84);fig(x,id,w/2,h-fh-1,s);x.restore();box(0,h-fh,w,fh,C.c);
 let m=q.m;if(g&&q.g)m=q.g(g.g);const sub=g&&g.w&&/wait/.test(q.s)?'waited '+g.w:q.s;if(big){txt(q.n,w/2,h-fh+fh*.27,14,{max:w-8,min:10});txt(m+(q.s?'  '+sub:''),w/2,h-fh*.3,17,{max:w-8,min:11,c:m[0]==='×'?C.r2:C.b2})}else{txt(m,w/2,h-fh*(sub?.66:.5),17,{max:w-8,min:11,c:m[0]==='×'?C.r2:C.b2});if(sub)txt(sub,w/2,h-fh*.23,13,{max:w-8,min:10,w:600})}
 if(q.h)hatSign(w-12,15,big?.95:.8);if(g?.x){const y=q.h?37:16;x.fillStyle=C.y;disc(x,w-13,y,11);x.fill();txt('+'+g.x,w-13,y+.5,11,{max:20,min:8})}X=keep;cards.set(key,c);return c};
/* ---- the table ---- */
const chair=(x,y,s,o={})=>{X.save();X.translate(x,y);X.scale(s,s);X.fillStyle=o.broken?'#3b342c':C.k;if(o.broken)X.rotate(.16);X.fillRect(-41,-113,82,119);X.beginPath();X.arc(0,-112,41,Math.PI,0);X.fill();X.strokeStyle=C.c;X.lineWidth=2;X.beginPath();X.arc(0,-110,35,Math.PI,0);X.stroke();if(o.broken){X.strokeStyle=C.r;X.lineWidth=6;X.beginPath();X.moveTo(-24,-86);X.lineTo(24,-30);X.moveTo(24,-86);X.lineTo(-24,-30);X.stroke()}X.restore()};
const dish=(k,x,y,s)=>{X.save();X.translate(x,y);X.scale(s,s);X.fillStyle=C.w;disc(X,0,0,15,4.4);X.fill();X.strokeStyle=C.k;X.lineWidth=1.2;X.stroke();if(k==='soup'){X.fillStyle=C.b;X.beginPath();X.ellipse(0,-7,11,8,0,0,Math.PI);X.fill();X.fillStyle=C.y;disc(X,0,-7,11,3);X.fill()}else if(k==='fish'){X.fillStyle=C.b;disc(X,-2,-4,8,3.6);X.fill();poly(X,[5,-4,12,-8,12,0]);X.fill();X.fillStyle=C.w;disc(X,-6,-5,1.2);X.fill()}else if(k==='roast'){X.fillStyle=C.n;X.beginPath();X.ellipse(0,-2,10,9,0,Math.PI,0);X.fill();X.fillStyle=C.c;X.fillRect(7,-10,3,7);disc(X,8.5,-11,2.6);X.fill()}else{X.fillStyle=C.r;X.beginPath();X.ellipse(0,-2,9,10,0,Math.PI,0);X.fill();X.fillStyle=C.c;X.fillRect(-9,-4,18,2.6);X.fillStyle=C.y;disc(X,0,-13,3);X.fill()}X.restore()};
const cloth=()=>{const b=L.band,strip=(x0,x1,y)=>{box(x0,y,x1-x0,b,C.c);box(x0,y,x1-x0,3,C.k);const a=wide?30:18;X.fillStyle=C.r;for(let i=x0;i<x1-2;i+=a){const e=Math.min(i+a,x1);poly(X,[i,y+b,e,y+b,(i+e)/2,y+b+a*.45]);X.fillStyle=Math.round((i-x0)/a)%2?C.k:C.r;X.fill()}};
 if(wide){strip(L.left,L.right,L.y[0]);X.fillStyle=C.k}else{strip(0,W,L.y[0]);strip(0,W,L.y[1]);/* it turns the corner at the right */box(W-9,L.y[0],9,L.y[1]-L.y[0]+b,C.c);box(W-10.5,L.y[0]+b,1.5,L.y[1]-L.y[0]-b,C.k)}};
const lamp=()=>{const big=wide?clamp(L.th/330,.55,1.25):.5,x=wide?W/2:W/2,y=L.ty-4,sw=calm?0:Math.sin(now/900)*.02+Math.sin(now/70)*shake*.22;X.save();X.translate(x,y);X.rotate(sw);X.scale(big,big);X.fillStyle=C.k;X.fillRect(-2,0,4,26);for(let i=0;i<3;i++){const w=[18,44,70][i],yy=24+i*15;X.fillStyle=[C.y,C.y2,C.y][i];disc(X,0,yy,w,6);X.fill();for(let k=-i*2-1;k<=i*2+1;k+=2){const a=k/(i*2+1)*w*.92;X.save();X.translate(a,yy+4);X.rotate(-sw*3);X.fillStyle=k%4===1?C.c:C.w;poly(X,[-3.4,0,0,11,3.4,0]);X.fill();X.restore()}}X.restore()};
let shake=0,glow=0;
const poseOf=i=>{const a=seatA[i]||{},t=(now-(a.t??-9e9))/1000,o={look:Math.sin(now/1700+i*2)*.7,blink:(now/1000+i*1.37)%4.3<.12};if(a.sit!==undefined){const q=(now-a.sit)/260;if(q<1)o.hop=(1-ease(q))*50,o.sq=0;else if(q<2)o.sq=.12*Math.sin((q-1)*Math.PI)}
 if(t<a.d){const k=t/a.d,beat=Math.abs(Math.sin(t*a.r*Math.PI));o.open=Math.min(1,a.big*(.35+.65*beat)*(k>.85?(1-k)/.15:1));o.hop=beat*a.big*(calm?2:9);o.tilt=-Math.min(1,a.big*.9)*.6*(calm?.3:1);o.lean=Math.sin(t*9)*a.big*.3;o.sq=-.03*beat;o.dir=a.dir||1}else if(a.miss&&t<1.2)o.bored=true;return o};
let seatA=[],hostA={t:-9e9,d:0};
const laughAt=(i,d,big,dir)=>{seatA[i]={...(seatA[i]||{}),t:now,d,big,r:5+((i*37)%5)*.6,dir,sit:undefined}};
const plaque=(x,y,w,h,s,bgc,c,px)=>{box(x-w/2+2,y+2,w,h,'rgba(20,17,14,.3)');box(x-w/2,y,w,h,bgc);X.strokeStyle=C.k;X.lineWidth=1.5;X.strokeRect(x-w/2,y,w,h);txt(s,x,y+h/2+.5,px,{c,max:w-6,min:9})};
const view=()=>play?play.v:S;
/* which way the laugh runs: a red ball where it starts, and arrows on the cloth */
const arrows=v=>{const keep=S.host;S.host=v.host;const p=laughPath();S.host=keep;const ph=wide?clamp(L.band*.56,20,32):clamp(L.band-5,18,24),y=i=>L.seats[i].y+(wide?L.band*.3:3.5)+ph/2,pw=Math.min(L.col-8,wide?108:96),r=Math.min(6,(L.col-pw)/2+1);p.forEach((i,k)=>{const q=L.seats[i],nx=p[k+1],tx=nx===undefined?(v.host==='back'||v.host==='centre'?null:L.host):L.seats[nx];if(!k){const d=p[1]!==undefined&&L.seats[p[1]].x<q.x?1:-1;X.fillStyle=C.k;disc(X,q.x+d*(pw/2+1),y(i),8);X.fill();X.fillStyle=C.r;disc(X,q.x+d*(pw/2+1),y(i),6);X.fill();X.fillStyle=C.w;X.fillRect(q.x+d*(pw/2+1)-3.5,y(i),7,2);const from=!play&&pv?.begin>1n?'from '+fmt(pv.begin,5):'';if(from){X.font=`800 14px ${F}`;const fw=X.measureText(from).width+12,fx=clamp(q.x+d*(pw/2+1),fw/2+3,W-fw/2-3);plaque(fx,y(i)-32,fw,20,from,C.y,C.k,14)}}if(!tx||Math.abs(tx.x-q.x)>L.col*1.9)return;X.fillStyle=C.r;if(tx.y!==q.y){const x=q.x+pw/2+r+1;poly(X,[x-r,y(i)-3,x+r,y(i)-3,x,y(i)+r+2]);X.fill();return}const d=Math.sign(tx.x-q.x),x=q.x+d*(Math.abs(tx.x-q.x)/2);poly(X,[x-d*r*.8,y(i)-r-1,x-d*r*.8,y(i)+r+1,x+d*r,y(i)]);X.fill()});
 plaque(L.host.x,y(0)-ph/2+(L.host.y-L.seats[0].y),wide?L.col-10:pw,ph,H[v.host].n,C.k,C.c,wide?14:13)};
const drawTable=()=>{const v=view(),p=play?null:preview(),seats=v.seats,hats=play?play.hats:p?.hats||[];lamp();
 const rows=wide?[seats.map((_,i)=>i)]:[seats.map((_,i)=>i).filter(i=>L.seats[i].y===L.y[0]),seats.map((_,i)=>i).filter(i=>L.seats[i].y===L.y[1])];
 const one=i=>{const q=L.seats[i],u=seats[i],g=u&&byU(S,u),bad=broken(v,i),chosen=sel?.i===i,free=!u&&!bad&&!play;chair(q.x,q.y,q.s,{broken:bad});
  if(free&&(sel||S.hand.length)){const k=.5+.5*Math.sin(now/260);X.strokeStyle=chosen?C.y:C.c;X.lineWidth=chosen?4:2;X.globalAlpha=chosen?1:.35+.4*k;X.setLineDash([7,6]);X.strokeRect(q.x-30*q.s,q.y-78*q.s,60*q.s,66*q.s);X.setLineDash([]);X.globalAlpha=1}
  if(u&&g){const o=poseOf(i);o.hat=hats[i];if(chosen){o.hop=(o.hop||0)+8+Math.sin(now/160)*2;o.wow=true}if(play?.r.total!==undefined&&play.calmed)o.look=1;fig(X,g.id,q.x,q.y,q.s,o);if(chosen){X.fillStyle=C.y;poly(X,[q.x-8,q.y-150*q.s-4,q.x+8,q.y-150*q.s-4,q.x,q.y-150*q.s+8]);X.fill()}}};
 rows.forEach((r,ri)=>{if(ri===(wide?0:1)){chair(L.host.x,L.host.y,L.host.s*1.02);const t=(now-hostA.t)/1000,last=v.host==='never',o={look:-.8,blink:(now/1000)%5<.12,bored:last&&!finale?.on,crack:last?finale?.crack||0:0};if(t<hostA.d){const b=Math.abs(Math.sin(t*6*Math.PI));o.open=hostA.big*(.3+.7*b);o.hop=b*6*hostA.big;o.tilt=-.3*hostA.big;o.bored=false}else if(play&&!play.done&&!last)o.wow=play.i>1;fig(X,'host-'+v.host,L.host.x,L.host.y,L.host.s,o)}r.forEach(one)});
 cloth();
 /* plates and place cards */const dn=COURSES[v.courses===3&&v.course===2?3:v.course]||'pudding';
 seats.forEach((u,i)=>{const q=L.seats[i],ph=wide?clamp(L.band*.56,20,32):clamp(L.band-5,18,24),pw=Math.min(L.col-8,wide?108:96),y=q.y+(wide?L.band*.3:3.5);if(wide&&!broken(v,i))dish(dn,q.x,q.y+6,clamp(L.s*.9,.6,1.5));if(!u)return;
  if(play){const a=play.show[i];if(a)plaque(q.x,y,pw,ph,a.txt,a.val?C.y:a.miss?C.g:C.w,C.k,wide?ph*.58:14);else plaque(q.x,y,pw,ph,'…',C.w,C.g2,14)}else{const c=p?.[i];if(c)plaque(q.x,y,pw,ph,c.lab,c.miss?C.g:C.w,c.lab[0]==='×'?C.r2:c.miss?C.k:C.b2,wide?ph*.6:15)}
 });
 seats.forEach((u,i)=>{if(u&&hats[i])hatSign(L.seats[i].x+Math.min(L.col-8,wide?108:96)/2-9,L.seats[i].y-(wide?8:7),wide?1:.9)});
 arrows(v);
 if(!play)seats.forEach((u,i)=>{const q=L.seats[i];if(!broken(v,i))hit('seat'+i,q.x-L.col/2+2,Math.max(L.ty,q.y-q.s*132),L.col-4,q.s*132+L.band,u?G[byU(S,u).id].n+', chair '+(i+1):'Empty chair '+(i+1),{act:()=>tapSeat(i)})});
 else if(play.done)seats.forEach((u,i)=>{const q=L.seats[i];if(u)hit('why'+i,q.x-L.col/2+2,q.y-q.s*100,L.col-4,q.s*100+L.band,'Why, '+G[byU(S,u).id].n,{act:()=>{play.why=i;sayAt=-9e9;const l=play.lines(i);voice(l.join(' '));snd('tick')}})});
 hit('host',L.host.x-30,L.host.y-L.host.s*118,60,L.host.s*118+L.band,H[v.host].n+': '+H[v.host].d,{act:()=>{sel=null;arm=false;note(H[v.host].n+'. '+H[v.host].d);snd('tick')}});
 const th=S.things;if(th.length&&(wide||1)){if(!wide)box(0,y0+L.bar,W,L.shelf,C.k2);const a=wide?30:24,mx=Math.min(th.length,wide?20:Math.floor(((W-118)/2)/a)*2||4),per=wide?4:mx;const sx=wide?Math.max(8,L.left-20):6,sy=wide?L.ty+6:y0+L.bar+1;const shown=th.slice(-(wide?24:Math.floor((W-12)/a)));shown.forEach((k,i)=>{const cx=wide?10+a*(i%6)+a/2:sx+a*i+a/2,cy=sy+(wide?Math.floor(i/6)*(a+4):0)+a/2,hot=thingA[k]&&now-thingA[k]<420,z=hot?1+.5*Math.sin((now-thingA[k])/420*Math.PI):1;X.save();X.translate(cx,cy);X.scale(z,z);box(-a/2+1,-a/2+1,a-2,a-2,hot?C.y:C.c);X.strokeStyle=C.k;X.lineWidth=1.5;X.strokeRect(-a/2+1,-a/2+1,a-2,a-2);iconDraw(X,k,0,0,a-7);X.restore()});
  if(!play){const wd=wide?Math.min(6,shown.length)*a:shown.length*a,ht=wide?Math.ceil(shown.length/6)*(a+4):a;const hx=wide?10:sx;hit('shelf',hx-6,sy-2,Math.max(44,wd+12),wide?Math.max(44,ht+12):44,'Things in the house',{act:()=>openBook('house')})}}
};
const thingA={};
const note=(s)=>{say=s;sayAt=now;voice(s)};
/* ---- top bar: how much they have laughed, as a smile filling with teeth ---- */
const drawBar=()=>{const v=view(),b=L.bar,y=y0,w=Math.min(W,wide?900:W),x0=(W-w)/2;box(0,0,W,y+b,C.k);const a=b-4;
 /* the book */let d=hit('book',2,y,46,b,'Your guest book',{act:()=>openBook('mine')});X.save();X.translate(25,y+b/2);if(d)X.scale(.9,.9);box(-14,-13,28,26,C.r);box(-10,-13,3,26,C.r2);box(-3,-7,12,3,C.c);box(-3,-1,12,3,C.c);X.restore();
 const ringable=!play&&canRing(S);d=hit('bell',W-98,y,46,b,'Bell: other guests, '+S.bells+' left',{act:tapBell});X.save();X.translate(W-76,y+b/2);if(d)X.scale(.9,.9);X.globalAlpha=ringable?1:.35;if(arm)box(-21,-b/2+3,42,b-6,'#4a3c14');X.fillStyle=C.y;X.beginPath();X.arc(0,6,12,Math.PI,0);X.fill();X.fillRect(-15,7,30,4);X.fillStyle=C.r;disc(X,0,-9,3);X.fill();txt(''+S.bells,15,-9,14,{c:C.c});X.restore();
 const l=52,r=W-102,tw=Math.min(r-l,620),tx=(l+r)/2-tw/2,sum=play?play.sum:B(S.sum),tg=B(S.target),f=Math.min(1,Number(sum*1000n/tg)/1000);const s1=fmt(sum,wide?16:10),s2='of '+fmt(tg,wide?16:10);
 X.font=`800 18px ${F}`;const pop=play?.pop?1+.25*Math.max(0,1-(now-play.pop)/300):1;const w1=X.measureText(s1).width;X.font=`600 14px ${F}`;const w2=X.measureText(s2).width,cw=COURSE_W(v),all=w1+6+w2,k=Math.min(1,(tw-cw-8)/all);X.save();X.translate(tx,y+b*.3);X.scale(k,k);txt(s1,0,0,18*pop,{a:'left',c:C.y,w:800});txt(s2,w1+6,0.5,14,{a:'left',c:C.c,w:600});X.restore();
 for(let i=0;i<v.courses;i++){const cx=tx+tw-cw+i*24+12,on=i<v.course||play&&play.done&&i===v.course,cur=i===v.course;X.globalAlpha=on?.35:1;if(cur)box(cx-12,y+2,24,b*.5-2,play?'#3a322a':'#5a2a1e');dish(COURSES[v.courses===3&&i===2?3:i],cx,y+b*.36,.66);X.globalAlpha=1}
 /* teeth */const n=20,ty=y+b*.58,tw1=tw/n,hgt=b*.3;X.fillStyle='#5a0d06';X.fillRect(tx-2,ty-2,tw+4,hgt+4);for(let i=0;i<n;i++){const full=f*n-i;X.fillStyle='#8f3a2c';X.fillRect(tx+i*tw1+1,ty,tw1-2,hgt);if(full>0){X.fillStyle=f>=1?C.y:C.w;const q=Math.min(1,full);X.fillRect(tx+i*tw1+1,ty,(tw1-2)*q,hgt)}}
 hit('score',tx,y,tw,b,`${exact(sum)} of ${exact(tg)}`,{act:()=>note(`${exact(sum)} laughed so far. ${exact(tg)} saves the evening. ${S.courses-v.course-(play?1:0)>0?S.courses-v.course-(play?1:0)+' more '+(S.courses-v.course-(play?1:0)>1?'courses':'course')+' to come.':'This is the last course.'}`)})};
const COURSE_W=v=>v.courses*24;
/* ---- the strip of words, and the red button ---- */
const bold=(s,i)=>s.slice(0,i);
const drawInfo=()=>{const w=Math.min(W,wide?860:W),x=(W-w)/2+4,y=L.iy,h=L.info,bw=wide?170:Math.min(112,W*.29);let t='',head='';
 if(play){if(play.done&&now-sayAt<5200)t=say;else if(play.done){const q=play.why!==undefined&&play.v.seats[play.why]?play.lines(play.why):null;head=q?q[0]:sizeWord(play.r.v)+'.';t=q?q[1]:play.tail}else t=play.joke}
 else if(arm){head='Ring the bell?';t='Everybody still standing goes out, and others come in. Those who sit stay.'}
 else if(now-sayAt<5200){t=say}else if(sel){const g=sel.u&&byU(S,sel.u);if(g){head=G[g.id].n+'.';const c=pv?.[sel.i];t=G[g.id].d+(pv?.hats?.[sel.i]??G[g.id].h?' Wears a hat.':'')+(c?.miss?' Not now: '+c.miss+'.':'')+(g.x?` Grown by ${g.x}.`:'')+(G[g.id].g?` Now ${G[g.id].g(g.g)}.`:'')}else t='Who sits here?'}
 else{head=H[S.host].n+'.';t=H[S.host].d}
 box(x,y,w-bw-14,h,C.c);box(x,y,4,h,play?C.y:arm?C.y:sel?C.b:C.r);const full=head?head+' '+t:t,iw=w-bw-32;let px=wide?17:15,l;for(;;px-=.5){l=wrap(full,px,iw,600);if(l.length*px*1.17<=h-4||px<=12)break}const top=y+(h-l.length*px*1.17)/2;let left=head.length;l.forEach((s,i)=>{const k=clamp(left,0,s.length),yy=top+px*1.17*(i+.5);X.textAlign='left';X.textBaseline='middle';X.font=`800 ${px}px ${F}`;let bx=x+12;if(k){X.fillStyle=C.r2;X.fillText(s.slice(0,k),bx,yy);bx+=X.measureText(s.slice(0,k)).width}X.font=`600 ${px}px ${F}`;X.fillStyle=C.k;X.fillText(s.slice(k),bx,yy);left-=s.length+1});
 const bx=x+w-bw-8,can=play?play.done&&(!finale||finale.over):arm||S.seats.some(u=>u),lab=demo&&alone()?'Play':play?(play.done&&(!finale||finale.over)?play.nextLab:'…'):arm?'Ring it':'Tell the joke',d=hit('go',bx,y-3,bw,h+6,lab,{act:tapGo,main:1});const gate=demo&&alone(),full5=!play&&S.seats.every((u,i)=>u||broken(S,i));const z=gate||can&&(full5||play||arm)?1+(calm?0:.025*Math.sin(now/170)):1;X.save();X.translate(bx+bw/2,y+h/2);X.scale(z*(d?.94:1),z*(d?.94:1));box(-bw/2+3,-h/2+4,bw,h,C.k);/* with chairs free and guests standing it waits quietly */const quiet=can&&!play&&!arm&&!full5&&S.hand.length>0;box(-bw/2,-h/2,bw,h,gate?C.y:quiet?C.r2:can?play||arm?C.y:C.r:C.g2);if(quiet&&!gate){box(-bw/2+4,-h/2+4,bw-8,h-8,C.c)}const c=gate?C.k:quiet?C.r2:can?play||arm?C.k:C.w:C.c2,ls=wide||bw>150?[lab]:wrap(lab,17,bw-(quiet?24:10),800);ls.forEach((s,i)=>txt(s,0,(i-(ls.length-1)/2)*19,18,{c,max:bw-(quiet?24:10),w:800}));X.restore()};
const drawHand=()=>{const h=S.hand;if(play&&play.v.hand)return drawHandOf(play.v.hand,true);drawHandOf(h,false)};
let handA={};
const drawHandOf=(h,dim)=>{const up=!dim&&!demo&&sel?.u&&sel.i!==undefined&&S.seats[sel.i]===sel.u,n=h.length+(up?1:0),w=L.cw,t=n*w+(n-1)*L.gap,x0=(W-t)/2;if(up){const x=x0+h.length*(w+L.gap),d=hit('up',x-L.gap/2,L.hy-4,w+L.gap,L.hh+4,G[byU(S,sel.u).id].n+' stands up again',{act:standUp});X.strokeStyle=C.y;X.lineWidth=2;X.setLineDash([7,6]);X.strokeRect(x+2,L.hy+2+(d?3:0),w-4,L.hh-4);X.setLineDash([]);const cy=L.hy+L.hh*.36,z=Math.min(w*.2,16);X.fillStyle=C.y;poly(X,[x+w/2-z,cy-z*.2,x+w/2+z,cy-z*.2,x+w/2,cy+z]);X.fill();X.fillRect(x+w/2-z*.35,cy-z*1.3,z*.7,z*1.2);txt('Stand',x+w/2,L.hy+L.hh*.66,15,{c:C.y,max:w-8});txt('up',x+w/2,L.hy+L.hh*.66+17,15,{c:C.y,max:w-8})}h.forEach((u,i)=>{const g=byU(S,u);if(!g)return;const x=x0+i*(w+L.gap),a=clamp((now-(handA[u]||-9e9)-i*45)/260,0,1),y=L.hy+(1-back(a))*40,d=!dim&&hit('h'+u,x-L.gap/2,L.hy-4,w+L.gap,L.hh+4,G[g.id].n+'. '+G[g.id].d,{act:()=>tapHand(u),hand:i});const on=sel?.u===u&&sel.i===undefined,yy=y-(on?12:0)+(d?4:0);X.globalAlpha=(dim?.45:1)*Math.min(1,a*2);if(on)box(x-3,yy-3,w+6,L.hh+6,C.y);X.drawImage(card(g.id,w,L.hh,g),x,yy,w,L.hh);X.globalAlpha=1})};

/* ---- what a tap does ---- */
const moved=()=>{pvKey='';M.hints.sit++;save()};
const standUp=()=>{const u=sel.u;if(stand(S,sel.i)){handA[u]=now;snd('up');voice(G[byU(S,u).id].n+' stands up again.');moved()}sel=null};
/* a chair that was tapped gets the guest. Otherwise the next free one does */
const tapHand=u=>{arm=false;sayAt=-9e9;if(sel&&sel.i!==undefined&&!sel.auto){const i=sel.i,was=S.seats[i];if(sit(S,u,i)){seatA[i]={sit:now};if(was)handA[was]=now;sel={u,i,auto:true};snd(was?'swap':'sit',i);voice(G[byU(S,u).id].n+' sits in chair '+(i+1)+'. '+G[byU(S,u).id].d);moved();return}}
 if(sel?.u===u){sel=null;snd('tick');return}const order=laughPath(),i=order.find(k=>!S.seats[k]);if(i===undefined){sel={u};snd('up');return}sit(S,u,i);seatA[i]={sit:now};sel={u,i,auto:true};snd('sit',i);voice(G[byU(S,u).id].n+' sits in chair '+(i+1)+'. '+G[byU(S,u).id].d);moved()};
const laughPath=()=>{const n=S.seats.length;let p=Array.from({length:n},(_,i)=>i).filter(i=>!broken(S,i));if(S.host==='back')p.reverse();if(S.host==='centre'){const m=n>>1;p=[...p.slice(m),...p.slice(0,m)]}return p};
const tapSeat=i=>{arm=false;sayAt=-9e9;const u=S.seats[i];if(sel?.u&&sel.i===undefined){const was=S.seats[i];if(sit(S,sel.u,i)){seatA[i]={sit:now};if(was)handA[was]=now;sel={u:sel.u,i,auto:true};snd('swap');moved()}return}
 if(sel&&sel.i===i&&!sel.auto){if(u){stand(S,i);handA[u]=now;snd('up');moved()}sel=null;return}
 if(sel&&sel.i!==undefined&&sel.i!==i&&!sel.auto&&(u||sel.u)){if(sel.u){sit(S,sel.u,i);seatA[i]={sit:now};if(u)seatA[sel.i]={sit:now+90}}else{sit(S,u,sel.i);seatA[sel.i]={sit:now}}snd('swap');M.hints.swap++;sel={u:sel.u||u,i:sel.u?i:sel.i,auto:true};moved();return}
 sel={u:u||undefined,i};snd(u?'up':'tick');if(u)voice(G[byU(S,u).id].n+'. '+G[byU(S,u).id].d)};
const tapBell=()=>{if(play)return;if(!S.bells){note(S.host==='nobell'?'No bell tonight.':'The bell is tired. It rings again next evening.');snd('no');return}if(!S.hand.length){note('Nobody is standing. The bell is for guests who stand.');snd('no');return}if(!canRing(S)){note('There is nobody else outside.');snd('no');return}arm=!arm;M.hints.bell++;sel=null;snd(arm?'up':'tick')};
const tapGo=()=>{if(play){if(play.done)goOn();return}if(arm){arm=false;if(ring(S)){handA={};for(const u of S.hand)handA[u]=now;snd('bell');pvKey='';save()}return}if(!S.seats.some(u=>u)){note('Nobody is sitting down yet.');snd('no');return}startJoke()};

/* ---- the laugh runs ---- */
const sizeOf=v=>{const s=''+v;return s.length>15?s.length-1:Math.log10(Number(v)+1)};
let jokeN=0;
const startJoke=()=>{sel=null;arm=false;sayAt=-9e9;const v={seats:S.seats.slice(),hand:S.hand.slice(),host:S.host,course:S.course,courses:S.courses,things:S.things.slice()},hats=(preview()?.hats||[]).slice(),names=S.seats.map(u=>u?byU(S,u).id:0),sum=B(S.sum),tg=B(S.target),first=M.won===0&&S.ev===0&&S.course===0&&!M.lost;const r=tell(S,demo?null:M);if(!r)return;if(!demo)M.hints.joke++;
 const joke=first?JOKES[0]:JOKES[1+(S.r>>>3)%(JOKES.length-1)];play={v,hats,names,r,i:-1,t:now,next:now+900,show:[],sum,sum0:sum,tg,joke,done:false,ball:{x:L.mouth.x,y:L.mouth.y,v:1n},fast:1,ev:S.ev};play.lines=i=>why(i);save();snd('joke');seatA=seatA.map(()=>({}));const w=[...r.steps].reverse().find(q=>q.k==='g');play.last=w};
const why=i=>{const p=play,n=G[p.names[i]].n,out=[];let cnt=0;if(i===p.r.path.find(k=>p.v.seats[k])&&p.r.begin>1n)out.push('started at '+fmt(p.r.begin,9));p.r.steps.forEach((q,at)=>{if(q.seat!==i)return;if(q.k==='g'){cnt++;if(q.miss)out.push(q.miss);else{const l=q.lab.filter(t=>t!=='again'&&t!=='back');if(q.v!==q.v0&&l.length)out.push(`${l.join(' ')}: ${fmt(q.v0,9)} to ${fmt(q.v,9)}`);else{const o=q.lab.filter(t=>t!=='again').map(t=>t==='back'?'sent it back to the start':t.startsWith('as ')?t:'held it in, '+t).join(', ');if(o||!q.lab.length)out.push(o||'no change')}/* who laughed again, and what it did */let k=q.lab.filter(t=>t==='again').length;for(let j=at+1;k&&j<p.r.steps.length;j++){const z=p.r.steps[j];if(z.k!=='g'||z.by!==i)continue;k--;out.push(`${G[p.names[z.seat]].n} again, ${z.miss||short(z.lab)+(z.v!==z.v0?': '+fmt(z.v0,9)+' to '+fmt(z.v,9):'')}`)}}}else if(q.k==='t')out.push(`${T[q.t].n.toLowerCase()} ${q.lab}`);else if(q.k==='x')out.push('grown '+q.lab)});
 if(out.length>7){const k=out.length-6;out.splice(5,k,`and ${k} more`)}return [n+'.',out.map(t=>t[0].toUpperCase()+t.slice(1)).join('. ')+'.']};
const spot=q=>q.seat===99||q.seat===undefined||q.seat<0?null:L.seats[q.seat];
const doStep=()=>{const p=play,q=p.r.steps[++p.i],n=p.r.steps.length,k=Math.pow(.955,p.i),base=(q.k==='g'?560:q.k==='back'?460:300)*Math.max(.24,k)/p.fast;p.dur=base;p.t=now;p.next=now+base;const s=spot(q),b=p.ball;b.fx=b.x;b.fy=b.y;b.v0=b.v;b.v=q.v;
 if(s){b.tx=s.x;b.ty=s.y-s.s*132;b.seat=q.seat}else if(q.k==='g'&&q.seat===99){b.tx=W/2;b.ty=L.hy-20}
 const big=clamp(.35+sizeOf(q.v)*.12,0,1);
 if(q.k==='g'){if(q.miss){seatA[q.seat]={t:now,d:0,miss:1};p.show[q.seat]={txt:'–',miss:1};pop(s.x,s.y-s.s*40,q.miss,C.c,16,q.seat);snd('no');return}
  const lab=short(q.lab);if(q.seat===99){pop(W/2,L.hy-16,lab,C.y,26);giggle('pim',3,big);return}laughAt(q.seat,Math.max(.34,base*1.5/1000),big,q.by!==undefined?-1:1);if(lab!=='back')pop(s.x,s.y-s.s*42,lab,lab[0]==='×'?C.y:C.w,lab.length>6?21:30,q.seat);p.show[q.seat]={txt:lab};const c=p.fast>2?1:Math.max(2,Math.round(2+big*3));giggle(p.names[q.seat],base<220?1:c,big,0,base<220?.7:1);haha(s,big)}
 else if(q.k==='t'){thingA[q.t]=now;if(s)pop(s.x,s.y-s.s*16,q.lab,C.y,20,'t'+q.seat);else pop(W/2,wide?L.ty+L.th*.3:L.y[0]-L.s*24,T[q.t].n+' '+q.lab,C.y,19);snd('thing')}
 else if(q.k==='x')pop(s.x,s.y-s.s*16,q.lab,C.y,18,'t'+q.seat);
 else if(q.k==='hat'){p.hats[q.seat]=q.on;if(!q.on)fx.push({k:'hat',x:s.x,y:s.y-s.s*120,vx:(q.seat%2?1:-1)*120,vy:-260,t:now,d:900});snd('hat')}
 else if(q.k==='back'){pop(W/2,L.ty+L.th*.42,'Back to the start!',C.y,26);snd('back');const f=L.seats[p.r.path.find(i=>p.v.seats[i])];b.tx=f.x-L.col*.5;b.ty=f.y-f.s*132}
};
/* words sit on the coat, not on the face, and a new one takes the place of the old */
const pop=(x,y,s,c,px,at)=>{if(at!==undefined)fx=fx.filter(q=>q.at!==at);const max=at!==undefined?L.col-10:W-40;X.font=`800 ${px}px ${F}`;const w=Math.min(max,X.measureText(s).width)/2+5;fx.push({k:'pop',at,max,x:clamp(x,w,W-w),y,s,c,px,t:now,d:900/(play?.fast>2?2:1)})};
const haha=(s,big)=>{if(calm||play?.fast>2)return;const n=1+Math.round(big*3);for(let i=0;i<n;i++)fx.push({k:'ha',x:s.x+(i-n/2)*14,y:s.y-s.s*90,vx:(i-n/2+.5)*50+30,vy:-120-big*120-i*20,s:'HA',px:12+big*16,c:[C.r,C.b,C.y,C.c][(i+(play?.i||0))%4],r:(i%2?-.3:.3),t:now+i*50,d:750})};
const runPlay=()=>{const p=play;if(p.done){if(p.counting){const k=clamp((now-p.counting)/700,0,1);p.sum=p.sum0+p.r.total*B(Math.round(ease(k)*1000))/1000n;if(k>=1){p.sum=p.sum0+p.r.total;p.counting=0;p.pop=now}}return}
 if(p.end){if(now>=p.end)finish();return}
 if(now>=p.next){if(p.i+1<p.r.steps.length)doStep();else{/* the far end */const b=p.ball;b.fx=b.x;b.fy=b.y;b.tx=L.host.x;b.ty=L.host.y-L.host.s*130;b.seat=undefined;p.t=now;p.dur=520/Math.min(2,p.fast);p.end=now+p.dur}}
 const b=p.ball;if(b.tx!==undefined){const k=clamp((now-p.t)/(p.dur*.55),0,1),e=k*k*(3-2*k);b.x=lerp(b.fx,b.tx,e);b.y=lerp(b.fy,b.ty,e)-Math.sin(k*Math.PI)*(Math.abs(b.fx-b.tx)>4?24:10)}};
const finish=()=>{const p=play,v=p.r.total,need1=p.tg,frac=Number(v*1000n/(need1>0n?need1:1n))/1000,big=clamp(frac*1.5,0,1);p.done=true;p.at=now;p.end=0;p.counting=now;p.big=big;/* what the number was after each guest */
 const val=p.r.after;for(const i in val){const own=p.r.steps.filter(q=>q.seat===+i&&q.k!=='hat'&&q.k!=='back'),l=own.length===1?own[0].miss?'–':short(own[0].lab):'',t='= '+fmt(val[i],9);p.show[i]={txt:l&&l!=='…'&&l!=='again'&&(l+t).length<(wide?16:13)?l+' '+t:t,val:1,miss:0}}
 const won=S.phase!=='table'&&S.phase!=='lost',lost=S.phase==='lost';p.won=won;if(won)p.big=Math.max(big,.75);const l=won&&p.ev<EVE-1?SAVED:big>.8?WILD:big>.3?WARM:SHY;p.said=p.v.host==='never'?(v?'…':'I have heard bigger.'):l[(S.r>>>5)%l.length];
 const heldN=p.r.hold?` ${p.r.hold} held in for the next course.`:'';const ends=p.r.steps.filter(q=>q.k==='t'&&T[q.t].on==='end'&&q.t!=='mirror').map(q=>`${T[q.t].n} ${q.lab}. `);const extra=(q,who,n)=>q&&ends.push(`${n}: ${G[who].n} laughed too, ${q.miss||short(q.lab)}. `);const mi=p.r.steps.findIndex(q=>q.t==='mirror'),mq=mi>=0&&p.r.steps[mi+1];extra(mq,p.names[mq&&mq.seat],'Hall mirror');extra(p.r.steps.find(q=>q.seat===99&&q.k==='g'),p.r.stood?.id,'Second butler');p.tail=ends.join('')+(p.r.note==='×4'?'The last course counts four times. ':p.r.note==='half'?'Whispered, so it counts half. ':p.r.note==='not bigger'?'Not bigger than before, so she doesn’t hear it. ':'')+(won?'The evening is saved!':lost?'Everybody finds their coat.':'Tap a guest to see why.')+heldN;
 p.nextLab=won?'And then?':lost?'Oh dear':COURSE[COURSES[S.courses===3&&S.course===2?3:S.course]]||'Next';voice(`${exact(v)}. ${sizeWord(p.r.v)}. ${p.tail}`);snd('total',big);if(!calm)shake=Math.max(shake,big*.5);
 if(big>.25)p.names.forEach((id,i)=>{if(id&&p.v.seats[i]){laughAt(i,.6+big*1.5,.4+big*.6,1);giggle(id,Math.round(2+big*4),big,.1+i*.09,.5)}});if(p.v.host!=='never'&&big>.3){hostA={t:now+200,d:.5+big,big};giggle('host-'+p.v.host,3+Math.round(big*3),big,.3,.8)}
 if(won){glow=now;if(p.ev===EVE-1&&S.phase==='end')startFinale();else{setTimeout2(()=>{shake=1.2;snd('chandelier');shapes(calm?0:70);p.names.forEach((id,i)=>{if(id){laughAt(i,2.6,1,1);giggle(id,8,.9,.05+i*.12,.45)}})},500)}}else if(lost)setTimeout2(()=>snd('lose'),500);save()};
const later=[],setTimeout2=(f,d)=>later.push({t:now+d,f});
const shapes=n=>{for(let i=0;i<n;i++)fx.push({k:'sh',x:Math.random()*W,y:L.ty-20-Math.random()*60,vx:(Math.random()-.5)*60,vy:60+Math.random()*120,r:Math.random()*6,z:4+Math.random()*8,c:[C.r,C.b,C.y,C.c][i%4],q:i%3,t:now+Math.random()*900,d:2600})};
const goOn=()=>{const p=play;if(finale&&!finale.over)return;play=null;finale=null;fx=fx.filter(q=>q.k==='sh');seatA=[];hostA={t:-9e9,d:0};pvKey='';if(S.phase==='table'){handA={};for(const u of S.hand)handA[u]=now}else scr='between';cur=-1;snd('page');save()};
const drawBall=()=>{const p=play,b=p.ball;if(p.done)return;const r=Math.min((7+sizeOf(b.v)*4.6)*(wide?1.25:1),L.s*(wide?34:19)),k=calm?0:Math.sin(now/45)*.07;if(p.i<0){/* the end of the joke, as a bubble at the near end */const w=Math.min(wide?300:W*.62,W-30),x=wide?clamp(L.mouth.x-30,8,W-w-8):8,l=wrap(p.joke,16,w-20,700),h=l.length*20+14,y=Math.max(L.ty+2,L.y[0]-L.s*150-h*.4);box(x+3,y+3,w,h,C.k);box(x,y,w,h,C.w);X.fillStyle=C.w;poly(X,[x+20,y+h-1,x+44,y+h-1,x+16,y+h+14]);X.fill();l.forEach((s,i)=>txt(s,x+w/2,y+17+i*20,16,{max:w-14}));return}
 X.save();X.translate(b.x,b.y);X.scale(1+k,1-k);X.fillStyle=C.k;disc(X,0,0,r+2.5);X.fill();X.fillStyle=C.r;disc(X,0,0,r);X.fill();X.fillStyle='#5a0d06';X.beginPath();X.arc(0,r*.05,r*.68,0,Math.PI);X.fill();X.fillStyle=C.w;X.fillRect(-r*.6,r*.05,r*1.2,r*.17);X.strokeStyle=C.k;X.lineWidth=Math.max(1.6,r*.11);X.lineCap='round';for(const s of[-1,1]){X.beginPath();X.arc(s*r*.38,-r*.2,r*.2,Math.PI*1.05,Math.PI*1.95);X.stroke()}X.restore()};
const drawTotal=()=>{const p=play;if(!p.done||finale)return;const t=(now-p.at)/1000,z=back(t/.35),s=fmt(p.r.total,wide?16:12),/* down where the guests stand, so that no face is hidden */cy=L.hy+L.hh*.5,px=Math.min(L.hh*.66,clamp(W*.19,46,wide?110:84))*(.72+.28*p.big);X.save();X.translate(W/2,cy);X.scale(z,z);X.rotate(-.05);X.font=`800 ${px}px ${F}`;const w=Math.min(W-36,X.measureText(s).width+40),h=px*1.16;box(-w/2+5,-h/2+5,w,h,C.k);box(-w/2,-h/2,w,h,p.won?C.y:p.big>.3?C.c:C.w);txt(s,0,px*.04,px,{max:w-22,w:800,c:C.r});X.restore();
 if(p.r.note==='half'||p.r.note==='×4'){txt(`${fmt(p.r.v,9)} ${p.r.note==='half'?'÷ 2':'× 4'}`,W/2,Math.min(cy+px*.86,HH-12),15,{line:C.k,c:C.c})}
 if(t>.5&&p.said){const w=Math.min(150,W*.4);X.font=`700 15px ${F}`;const tw=Math.min(w,X.measureText(p.said).width+20),x=wide?clamp(L.host.x-tw/2,4,W-tw-4):6,y=wide?L.host.y-L.host.s*168-14:L.host.y-30,yy=Math.max(y,wide?L.ty+4:L.y[0]+L.band+10);box(x+2,yy+2,tw,26,C.k);box(x,yy,tw,26,C.w);X.fillStyle=C.w;poly(X,[x+tw*.4,yy+25,x+tw*.4+12,yy+25,x+tw*.4+4,yy+33]);X.fill();txt(p.said,x+tw/2,yy+13.5,15,{max:tw-10})}};
const drawFx=()=>{fx=fx.filter(q=>now<q.t+q.d);for(const q of fx){const t=(now-q.t)/1000,k=(now-q.t)/q.d;if(t<0)continue;if(q.k==='pop'){const z=back(Math.min(1,t/.16));X.save();X.translate(q.x,q.y-ease(k)*16);X.scale(z,z);X.globalAlpha=k>.9?(1-k)*10:1;txt(q.s,0,0,q.px,{line:C.k,lw:6,c:q.c,w:800,max:q.max});X.restore()}else if(q.k==='ha'){X.save();X.translate(q.x+q.vx*t,q.y+q.vy*t+260*t*t);X.rotate(q.r+t*q.r);X.globalAlpha=1-k*k;txt(q.s,0,0,q.px,{c:q.c,line:C.k,lw:4,w:800});X.restore()}else if(q.k==='sh'){X.save();X.translate(q.x+q.vx*t,q.y+q.vy*t+60*t*t);X.rotate(q.r+t*2);X.fillStyle=q.c;X.globalAlpha=k>.8?(1-k)*5:1;if(q.q===0)X.fillRect(-q.z/2,-q.z/2,q.z,q.z);else if(q.q===1){disc(X,0,0,q.z/2);X.fill()}else{poly(X,[-q.z/2,q.z/2,0,-q.z/2,q.z/2,q.z/2]);X.fill()}X.restore()}else if(q.k==='hat'){X.save();X.translate(q.x+q.vx*t,q.y+q.vy*t+500*t*t);X.rotate(t*6);X.fillStyle=C.y;poly(X,[-12,4,0,-24,12,4]);X.fill();X.restore()}}X.globalAlpha=1};

/* ---- between two evenings: everything is shown openly, and nothing is taken before the yellow button ---- */
let cur=-1,bookTab='mine',bookPage=0,bookSel=null,bookFrom='table',homeMode=false,setHeat=0,setOdd='none';
let title='';const panelTop=()=>y0+L.bar;
const roomBack=()=>{X.drawImage(bg,0,0,W,HH);X.globalAlpha=.82;box(0,0,W,HH,C.k);X.globalAlpha=1};
const bar2=(t,o={})=>{box(0,0,W,y0+L.bar,C.k);if(o.book){const d=hit('book',2,y0,46,L.bar,'Your guest book',{act:()=>openBook('mine')});X.save();X.translate(25,y0+L.bar/2);if(d)X.scale(.9,.9);box(-14,-13,28,26,C.r);box(-10,-13,3,26,C.r2);box(-3,-7,12,3,C.c);box(-3,-1,12,3,C.c);X.restore()}if(title!==t){title=t;voice(t)}txt(t,W/2,y0+L.bar/2,21,{c:C.c,w:800,max:W-110})};
const button=(id,x,y,w,h,lab,act,o={})=>{const d=hit(id,x,y,w,h,lab,{act});X.save();X.translate(x+w/2,y+h/2);if(d)X.scale(.95,.95);if(!o.flat)box(-w/2+3,-h/2+4,w,h,o.sh||'#000');box(-w/2,-h/2,w,h,o.bg||C.y);txt(lab,0,1,o.px||18,{c:o.c||C.k,w:800,max:w-12});X.restore()};
/* one thing to choose: picture, name, what it does */
const offer=(i,x,y,w,h,o)=>{const on=cur===i,d=hit('of'+i,x,y,w,h,o.n+'. '+o.d,{act:()=>{cur=on?-1:i;snd(on?'tick':'up');voice(o.n+'. '+o.d)}}),tall=h>w*1.05;X.save();X.translate(x+w/2,y+h/2);const z=(on?1.02:1)*(d?.97:1);X.scale(z,z);X.translate(-w/2,-h/2);box(4,5,w,h,'#000');box(0,0,w,h,on?C.y:C.c);const pw=tall?w-12:Math.min(w*.3,h*.95,130),ph=tall?h*.5:h-12;box(6,6,pw,ph,C.k);X.save();X.beginPath();X.rect(6,6,pw,ph);X.clip();o.draw(6+pw/2,6+ph,Math.min(pw/88,ph/136),pw,ph);X.restore();
 if(!tall&&h<104)o={...o,tag:o.need||''};const tx=tall?12:pw+16,ty=tall?ph+14:8,bw=w-tx-10,bh=h-ty-8;const nh=para(o.n,tx,ty,bw,26,tall||h>100?20:17,{a:tall?'':'left',c:C.r2,w:800,min:14});let dh=0;const room=bh-nh;if(!o.tag){dh=nh+2+para(o.d,tx,ty+nh+2,bw,room-2,tall||h>100?18:16,{a:tall?'':'left'})}else{txt(o.tag,tall?tx+bw/2:tx,ty+nh+10,16,{a:tall?'center':'left',c:C.b2,w:800,max:bw});dh=nh+22+para(o.d,tx,ty+nh+22,bw,room-22,16,{a:tall?'':'left'})}/* what they are like, if it fits under what they do */if(o.q){X.font=`500 14px ${F}`;const left=bh-dh-4,n=wrap(o.q,14,bw,500).length*17;if(left>=n)para(o.q,tx,h-8-n,bw,n,14,{a:tall?'':'left',c:on?C.k:C.g2,w:500})}
 if(o.fresh){X.save();X.translate(w-20,6);X.rotate(.2);box(-24,-10,48,20,C.r);txt('NEW',0,.5,13,{c:C.w,w:800});X.restore()}X.restore()};
const guestOffer=(id,g)=>({n:G[id].n,d:G[id].d,q:G[id].q,tag:G[id].m+(G[id].s?'  '+G[id].s:''),draw:(x,y,s)=>fig(X,id,x,y,s*.98,{blink:(now/1000)%4<.1,look:Math.sin(now/1500)})});
const thingOffer=k=>({n:T[k].n,d:T[k].d,draw:(x,y,s,w,h)=>{const z=Math.min(w,h)*.74;box(x-z/2-5,y-h/2-z/2-5,z+10,z+10,C.c);iconDraw(X,k,x,y-h/2,z)}});
const hostOffer=k=>({n:H[k].n,d:H[k].d,draw:(x,y,s)=>fig(X,'host-'+k,x,y,s,{bored:k==='never',look:Math.sin(now/1500)})});
const layOut=(list,top,bottom)=>{const n=list.length,h=bottom-top;if(W>n*150&&W>h*1.05){const w=Math.min(HH>900?370:290,(W-20-(n-1)*14)/n),hh=Math.min(h,w*1.55),x0=(W-(n*w+(n-1)*14))/2;list.forEach((o,i)=>offer(i,x0+i*(w+14),top+(h-hh)/2,w,hh,o))}else{const hh=Math.min(150,(h-(n-1)*8)/n),t=top+(h-(n*hh+(n-1)*8))/2,w=Math.min(W-16,620);list.forEach((o,i)=>offer(i,(W-w)/2,t+i*(hh+8),w,hh,o))}};
const drawBetween=()=>{roomBack();const top=panelTop()+6,bh=50,bot=y1-bh-8,bw=Math.min(W-16,420),bx=(W-bw)/2;
 if(S.phase==='guest'){bar2('Who else shall we ask?',{book:1});const sub=S.left>0?'A course to spare: one more to choose from.':`${HOUSES[S.ev]} is saved.`;txt(sub,W/2,top+9,15,{c:C.y,max:W-20});layOut(S.offers.map(k=>({...guestOffer(k),fresh:!M.met[k]})),top+22,bot);
  const a=cur>=0;button('no',bx,y1-bh,a?bw*.34:bw,bh-4,a?'Nobody':'Nobody new, thank you',()=>{if(takeGuest(S,M,null)){cur=-1;snd('page');save()}},{bg:C.k2,c:C.c,px:a?15:17,flat:1});if(a)button('yes',bx+bw*.36,y1-bh,bw*.64,bh-4,'Write the invitation',()=>{const k=S.offers[cur];if(k&&takeGuest(S,M,k)){cur=-1;snd('take');giggle(k,4,.4,.15);save()}})}
 else if(S.phase==='thing'){if(homeMode)return drawHome();bar2('And for the house?',{book:1});const l=S.offers.map(k=>({...thingOffer(k),fresh:!M.things[k]}));if(S.book.length>7)l.push({n:'Send somebody home',d:'One guest leaves your book for good. The others come up more often.',draw:(x,y,s)=>{const g=S.book[Math.floor(now/900)%S.book.length];X.save();X.translate(x,y);X.scale(-1,1);fig(X,g.id,0,0,s*.96,{lean:.6,hat:false,bored:true});X.restore()}});layOut(l,top,bot);const a=cur>=0;button('no',bx,y1-bh,a?bw*.34:bw,bh-4,a?'Nothing':'Nothing, thank you',()=>{if(takeThing(S,M,null)){cur=-1;snd('page');save()}},{bg:C.k2,c:C.c,px:a?15:17,flat:1});if(a)button('yes',bx+bw*.36,y1-bh,bw*.64,bh-4,cur<S.offers.length?'Take it':'Who?',()=>{if(cur>=S.offers.length){homeMode=true;bookPage=0;bookSel=null;cur=-1;snd('page')}else if(takeThing(S,M,S.offers[cur])){cur=-1;snd('take');save()}})}
 else if(S.phase==='invite'){const lastOne=S.offers[0]==='never';bar2(lastOne?'The last invitation':'Where do we dine tonight?',{book:1});txt(lastOne?'Nobody has ever made her laugh.':`Evening ${S.ev+1} of ${EVE}: ${HOUSES[S.ev]}`,W/2,top+9,15,{c:C.y,max:W-16});if(lastOne&&cur<0)cur=0;layOut(S.offers.map(k=>{const h=S.host;S.host=k;const t=need(S);S.host=h;return{...hostOffer(k),tag:'Needs a laugh of '+fmt(t,11),need:'Needs a laugh of '+fmt(t,11),fresh:!M.hosts[k]}}),top+22,bot);if(cur>=0)button('yes',bx,y1-bh,bw,bh-4,'We shall be there',()=>{const k=S.offers[cur];if(k&&accept(S,k)){cur=-1;toTable();snd('joke');save()}});else txt('Tap one',W/2,y1-bh/2,17,{c:C.c2})}
 else drawOver()};
const toTable=()=>{scr='table';handA={};S.hand.forEach(u=>handA[u]=now+150);seatA=[];sel=null;arm=false;pvKey='';title='';note(H[S.host].n+'. '+H[S.host].d)};
/* nobody to bring along yet: everybody is seen out, and the host says what there is to say */
const goingHome=(y,bot)=>{const h=bot-y,l=S.book.slice(0,wide?8:4),hs=Math.min(h*.5/150,W/(wide?700:330)),gs=Math.min(h*.34/150,W/(wide?900:400)),fy=y+h*.56;box(0,fy,W,6,C.y);X.fillStyle=C.y;disc(X,W/2,fy-hs*70,hs*96);X.fill();fig(X,'host-'+S.host,W/2,fy,hs,{look:Math.sin(now/1400),blink:(now/1000)%4<.1,tilt:-.1});const s='It was nearly funny, you know.',w=Math.min(W-24,290);box(W/2-w/2+3,y+3,w,34,C.k);box(W/2-w/2,y,w,34,C.w);X.fillStyle=C.w;poly(X,[W/2-8,y+33,W/2+8,y+33,W/2,y+44]);X.fill();txt(s,W/2,y+17,17,{max:w-14});const d=Math.min(gs*104,(W-20)/l.length);l.forEach((g,i)=>fig(X,g.id,W/2+(i-(l.length-1)/2)*d,bot,gs,{lean:.5,look:1,bored:true,hop:calm?0:Math.abs(Math.sin(now/260+i))*4}));box(0,bot,W,5,C.r)};
/* a season is over, one way or the other. The next one starts only when asked */
const drawOver=()=>{const won=S.phase==='end',top=panelTop(),h=y1-top;bar2(won?'She laughed.':'Everybody went home early');if(!M.friends)M.friends=mix({r:S.r^77},[...new Set(S.book.map(g=>g.id))].filter(k=>G[k].t>0)).slice(0,3);const fr=M.friends,opt=M.seasons>0;
 let y=top+8;const line=won?'The whole city heard it. Great-Aunt Nought has asked when the next dinner is.':`${HOUSES[S.ev]}: ${fmt(S.sum,11)} laughed, ${fmt(S.target,11)} needed. You keep everybody you have met, and next time every house asks ${Math.round(EASE*100*easeOf(M))}% less.`;y+=para(line,16,y,W-32,46,wide?18:16,{c:C.c})+4;
 txt(`Met ${Object.keys(M.met).length+12} of ${IDS.length}.  Best laugh: ${fmt(M.best,11)}`,W/2,y+9,15,{c:C.y,max:W-20});y+=26;const oh=opt?92:0,bot=y1-56-oh;
 if(fr.length){const small=bot-4-y-22<fr.length*64&&W<(bot-y)*3.5||bot-y<190;if(small&&cur>=0)y+=para(G[fr[cur]].n+'. '+G[fr[cur]].d,12,y,W-24,34,14,{c:C.y})+2;else{txt('Who comes along from the start next time?',W/2,y+8,16,{c:C.c,max:W-20});y+=small?36:22}
  if(small){const w=Math.min(W-16,560)/fr.length,x0=(W-w*fr.length)/2,h=Math.max(60,bot-4-y);fr.forEach((k,i)=>{const x=x0+i*w+3,on=cur===i,d=hit('of'+i,x,y,w-6,h,G[k].n+'. '+G[k].d,{act:()=>{cur=on?-1:i;snd(on?'tick':'up')}});box(x,y,w-6,h,on?C.y:C.c);X.drawImage(card(k,54,h-8),x+4,y+4,54,h-8);para(G[k].n,x+62,y,w-72,h,14,{c:C.r2,w:800,mid:1,min:11})})}else layOut(fr.map(k=>guestOffer(k)),y,bot-4)}else goingHome(y,bot-8);
 if(opt){const w=Math.min(W-16,560),x=(W-w)/2;const row=(yy,lab,k)=>{box(x,yy,w,40,C.k2);txt(lab,x+w/2,yy+20,15,{c:C.c,max:w-112});button(k+'-',x,yy-2,48,44,'◀',()=>turnOpt(k,-1),{flat:1,bg:C.b,c:C.w});button(k+'+',x+w-48,yy-2,48,44,'▶',()=>turnOpt(k,1),{flat:1,bg:C.b,c:C.w})};row(bot+2,setHeat?`Harder by ${setHeat}`:'As hard as before','heat');row(bot+48,`${ODD[setOdd].n}. ${ODD[setOdd].d}`,'odd')}
 const bw=Math.min(W-16,420);button('again',(W-bw)/2,y1-50,bw,46,'Begin a new season',()=>{const friend=cur>=0?fr[cur]:null;S=season(M,(Date.now()^(S.r*31))|0,{heat:opt?setHeat:0,odd:opt?setOdd:'none',friend});M.friends=null;cur=-1;toTable();snd('joke');save()})};
const turnOpt=(k,d)=>{if(k==='heat')setHeat=(setHeat+d+M.heat+1)%(M.heat+1);else{const o=Object.keys(ODD);setOdd=o[(o.indexOf(setOdd)+d+o.length)%o.length]}snd('tick')};
/* ---- the guest book: everybody who may come, everybody ever met, and the house. Pages, never a list to pull ---- */
const openBook=t=>{if(play&&!play.done)return;bookFrom=scr;scr='book';bookTab=t;bookPage=0;bookSel=null;snd('page')};
const closeBook=()=>{if(homeMode){homeMode=false;bookSel=null;snd('page');return}scr=bookFrom;bookSel=null;snd('page')};
const grid=(list,top,bot,cell,on)=>{const wantW=wide?104:Math.min(78,(W-12)/4.0001),cols=Math.max(3,Math.floor((Math.min(W,1100)-8)/wantW)),cw=(Math.min(W,1100)-8)/cols,rh=clamp(cw*1.28,80,138),rows=Math.max(1,Math.floor((bot-top)/rh)),per=cols*rows,pages=Math.max(1,Math.ceil(list.length/per));bookPage=clamp(bookPage,0,pages-1);const x0=(W-Math.min(W,1100)+8)/2,rr=(bot-top)/rows;list.slice(bookPage*per,bookPage*per+per).forEach((o,i)=>{const x=x0+(i%cols)*cw,y=top+Math.floor(i/cols)*Math.min(rr,rh*1.15),h=Math.min(rr,rh*1.15);cell(o,x+2,y+2,cw-4,h-4,on(o))});return pages};
const pager=(pages,y)=>{if(pages<2)return;const w=Math.min(W-144,720),x=(W-w)/2;button('pg-',x-64,y,56,44,'◀',()=>{bookPage=(bookPage+pages-1)%pages;snd('page')},{flat:1,bg:C.b,c:C.w});button('pg+',x+w+8,y,56,44,'▶',()=>{bookPage=(bookPage+1)%pages;snd('page')},{flat:1,bg:C.b,c:C.w})};
const infoBox=(y,h,head,t,q)=>{const pages=72,w=Math.min(W-2*pages,720),x=(W-w)/2;box(x,y,w,h,C.c);const nh=para(head,x+8,y+4,w-16,24,17,{c:C.r2,w:800});para(t+(q&&h>90?' “'+q+'”':''),x+8,y+4+nh,w-16,h-nh-8,16)};
const drawBook=()=>{roomBack();bar2({mine:'Your guest book',met:'Everybody met',house:'In the house'}[bookTab]);const top=panelTop()+4,ih=clamp((y1-top)*.2,84,120),tabs=[['mine','Your book'],['met','Everybody'],['house','House']],tw=Math.min(W-16,560)/3,tx=(W-tw*3)/2;tabs.forEach(([k,l],i)=>button('tab'+k,tx+i*tw+2,top,tw-4,44,l,()=>{bookTab=k;bookPage=0;bookSel=null;snd('tick')},{flat:1,bg:bookTab===k?C.y:C.k2,c:bookTab===k?C.k:C.c,px:15}));
 const g0=top+50,bot=y1-50,g1=bot-ih-6;let pages=1;
 if(bookTab==='mine'){const out=u=>S.phase!=='table'?'':S.hand.includes(u)||S.seats.includes(u)?'here':S.disc.includes(u)?'been':'';pages=grid(S.book,g0,g1,(g,x,y,w,h,on)=>cellGuest(g.id,x,y,w,h,on,g,out(g.u)),g=>bookSel===g.u);const g=S.book.find(g=>g.u===bookSel);if(g)infoBox(bot-ih,ih,G[g.id].n,G[g.id].d+(G[g.id].g?` Now ${G[g.id].g(g.g)}.`:'')+(g.x?` Grown by ${g.x}.`:''),G[g.id].q);else infoBox(bot-ih,ih,`${S.book.length} guests`,S.phase==='table'?'Dark ones have already eaten tonight. They come back when everybody else has been.':'Seven of them come to the door at a time.')}
 else if(bookTab==='met'){const known=k=>!G[k].t||M.met[k];pages=grid(IDS,g0,g1,(k,x,y,w,h,on)=>cellGuest(k,x,y,w,h,on,null,known(k)?'':'no'),k=>bookSel===k);const k=bookSel;if(k&&G[k])known(k)?infoBox(bot-ih,ih,G[k].n,G[k].d,G[k].q):infoBox(bot-ih,ih,'Not met yet','Somebody will bring them along one evening.');else infoBox(bot-ih,ih,`${IDS.filter(known).length} of ${IDS.length} met`,'Tap anybody to hear about them.')}
 else{pages=grid(TIDS,g0,g1,(k,x,y,w,h,on)=>{const mine=S.things.includes(k),kn=mine||M.things[k],d=hit('bk'+k,x,y,w,h,kn?T[k].n:'Not found yet',{act:()=>{bookSel=on?null:k;snd('tick')}});box(x,y,w,h,on?C.y:mine?C.c:C.k2);const z=Math.min(w,h)*.62;if(kn){if(!mine)X.globalAlpha=.55;box(x+w/2-z/2-3,y+h/2-z/2-3,z+6,z+6,C.c);iconDraw(X,k,x+w/2,y+h/2,z);X.globalAlpha=1}else txt('?',x+w/2,y+h/2,24,{c:C.g})},k=>bookSel===k);const k=bookSel;if(k&&T[k])S.things.includes(k)||M.things[k]?infoBox(bot-ih,ih,T[k].n,T[k].d):infoBox(bot-ih,ih,'Not found yet','It will turn up.');else infoBox(bot-ih,ih,S.things.length?`${S.things.length} in the house this season`:'An empty house',S.things.length?'The light ones are yours now. Tap one.':'After each evening you may choose something.')}
 pager(pages,bot-ih/2-22);const bw=Math.min(W-16,420);button('close',(W-bw)/2,y1-46,bw,44,bookFrom==='table'?'Back to the table':'Back',closeBook)};
const cellGuest=(id,x,y,w,h,on,g,st)=>{const un=st==='no',d=hit('bk'+(g?g.u:id),x,y,w,h,un?'Not met yet':G[id].n,{act:()=>{bookSel=on?null:g?g.u:id;snd('tick')}});if(un){box(x,y,w,h,on?C.y:C.k2);txt('?',x+w/2,y+h/2,24,{c:C.g});return}if(on)box(x-2,y-2,w+4,h+4,C.y);X.drawImage(card(id,w,h,g),x,y,w,h);if(st==='been'){X.globalAlpha=.6;box(x,y,w,h,C.k);X.globalAlpha=1}if(st==='here'){X.fillStyle=C.y;disc(X,x+9,y+12,5);X.fill()}};
const drawHome=()=>{bar2('Who goes home for good?');const top=panelTop()+4,ih=clamp((y1-top)*.2,84,120),bot=y1-54,g1=bot-ih-6,pages=grid(S.book,top,g1,(g,x,y,w,h,on)=>cellGuest(g.id,x,y,w,h,on,g,''),g=>bookSel===g.u),g=S.book.find(g=>g.u===bookSel);g?infoBox(bot-ih,ih,G[g.id].n,G[g.id].d,G[g.id].q):infoBox(bot-ih,ih,'Nobody yet','A small book is a good book: the best guests come up more often.');pager(pages,bot-ih/2-22);const bw=Math.min(W-16,420),bx=(W-bw)/2;button('no',bx,y1-48,g?bw*.34:bw,44,'Back',closeBook,{bg:C.k2,c:C.c,flat:1});if(g)button('yes',bx+bw*.36,y1-48,bw*.64,44,'Fetch the coat',()=>{if(sendHome(S,g.u)){homeMode=false;bookSel=null;cur=-1;snd('thing');save()}})};

/* ---- the last dinner: she has never laughed ---- */
let finale=null;
const startFinale=()=>{finale={t:now+1300,i:-1,crack:0,on:false,over:false,line:''};play.said=''};
const ACT=[[0,()=>{finale.line='';seatA=[];hostA={t:-9e9,d:0}}],[900,()=>finale.line='Nobody breathes.'],[2600,()=>{finale.crack=.35;finale.line='';snd('tick')}],[3900,()=>{finale.line='“…Oh.”'}],[5600,()=>{finale.line='“Never an umbrella.”';finale.crack=.7}],[7600,()=>{finale.line='“…Hh.”';hostA={t:now,d:.3,big:.3};giggle('host-never',1,0,0,.8)}],[9000,()=>{finale.line='“Hh. Ha.”';finale.crack=1;hostA={t:now,d:.6,big:.5};giggle('host-never',2,.1,0,1)}],[10300,()=>{finale.on=true;finale.line='';finale.color=now;hostA={t:now,d:7,big:1};giggle('host-never',9,.6,0,1.5);shake=1.6;snd('chandelier')}],[11300,()=>{play.names.forEach((id,i)=>{if(id){laughAt(i,6,1,1);giggle(id,9,.9,i*.16,.6)}});shapes(calm?0:130)}],[13200,()=>{giggle('host-never',11,1,0,1.4);play.names.forEach((id,i)=>{if(id)giggle(id,7,1,.2+i*.13,.5)});snd('crash');shake=2;shapes(calm?0:130)}],[15600,()=>{finale.line='It was the umbrella.';finale.over=true;play.nextLab='Good night';play.tail='Great-Aunt Nought laughed.'}]];
const runFinale=()=>{const f=finale,t=now-f.t;while(f.i+1<ACT.length&&t>=ACT[f.i+1][0])ACT[++f.i][1]()};
const drawFinale=()=>{const f=finale;if(!f||now<f.t||!f.line)return;const s=f.line,px=clamp(W*.07,22,44);X.font=`800 ${px}px ${F}`;const w=Math.min(W-20,X.measureText(s).width+34),y=wide?L.ty+L.th*.16:L.ty+L.th*.27;box(W/2-w/2+4,y-px+4,w,px*1.9,C.k);box(W/2-w/2,y-px,w,px*1.9,f.over?C.y:C.c);txt(s,W/2,y-px*.03,px,{max:w-20,w:800})};

/* ---- the hand that shows a move, without a word ---- */
const handAt=(x,y,down)=>{X.save();X.translate(x,y+(down?0:10));X.scale(down?.94:1,down?.94:1);X.rotate(-.25);X.lineJoin='round';const p=()=>{X.beginPath();X.moveTo(-5,0);X.arc(0,0,5.5,Math.PI,0);X.lineTo(5.5,17);X.lineTo(21,21);X.quadraticCurveTo(25,23,24,30);X.lineTo(21,46);X.lineTo(-3,46);X.lineTo(-14,28);X.quadraticCurveTo(-15,21,-8,23);X.lineTo(-5.5,26);X.closePath()};p();X.strokeStyle=C.k;X.lineWidth=6;X.stroke();X.fillStyle=C.w;X.fill();X.fillStyle=C.r;X.fillRect(-4,46,26,9);X.restore();if(down){X.strokeStyle=C.y;X.lineWidth=3;const r=14+((now%700)/700)*16;X.globalAlpha=1-(now%700)/700;disc(X,x,y,r);X.stroke();X.globalAlpha=1}};
let touchedAt=0;const center=id=>{const h=hits.find(h=>h.id===id);return h&&[h.x+h.w/2,h.y+h.h*(id==='go'?.82:.55)]};
/* the best swap of two, if it is well worth it */
let swapKey='',swapBest=null;const bestSwap=()=>{if(swapKey===pvKey)return swapBest;swapKey=pvKey;swapBest=null;const e=env(S),b=Number(laugh(e).total);let top=b*1.35;for(let i=0;i<S.seats.length;i++)for(let j=i+1;j<S.seats.length;j++){if(!S.seats[i]||!S.seats[j])continue;const s=e.seats.slice();[s[i],s[j]]=[s[j],s[i]];const v=Number(laugh({...e,seats:s}).total);if(v>top){top=v;swapBest=[i,j]}}return swapBest};
const drawHint=()=>{if(demo||scr!=='table'||press||now-touchedAt<2000)return;const h=M.hints,full=S.seats.every((u,i)=>u||broken(S,i));let a=null;if(play){if(play.done&&h.joke<3&&!finale)a=['go'];else return}else if(arm)return;else if(!full&&S.hand.length&&h.sit<7){let u=S.hand[0];a=['h'+u]}else if(full&&h.swap<2&&h.joke>1&&!sel&&bestSwap())a=['seat'+swapBest[0],'seat'+swapBest[1]];else if(full&&h.joke<4)a=['go'];else if(!full&&!h.bell&&M.won>0&&canRing(S)&&!S.seats.some(u=>u))a=['bell'];if(!a)return;const c=(now-touchedAt-2000)/1000%(a.length*1.3),i=Math.floor(c/1.3),p=center(a[i]);if(p){const q=i?center(a[i-1]):p,k=ease((c%1.3)/.5);handAt(lerp(q[0],p[0],k),lerp(q[1],p[1],k),c%1.3>.6)}};

/* ---- it plays itself until the first press. Nothing of it counts ---- */
let demoT=0,demoN=0,demoKept=null,demoPlan=null;
const DEMO=[['pim','twins','hoop','boom','fit','gran','brim','crown','tally','otto','mid','cone','both','pearl'],['ned','same','bare','fit','after','knob','pim','odds','boom','slow','gus','elbow','mid','wheeze'],['digits','brim','hal','crown','fez','tower','bobbin','ghost','burst','tens','saver','gus','seven','heap']];
const demoTable=()=>{const k=demoN++%DEMO.length;finale=null;S=season(fresh(),900+demoN*17);S.ev=[1,6,2,5,3][(demoN-1)%5];S.book=[];S.nu=1;for(const id of DEMO[k])add(S,id);S.things=[['butler','pins','spoons'],['wall','rude'],['pins','coatrack','trumpet']][k].slice();S.host=['welcome','back','centre'][k];table(S);S.sum='0';toTable();{/* two or three good laughs fill the smile */const s=plan(),e=env(S);S.target=''+(laugh({...e,seats:s.map(u=>u?byU(S,u):null)}).total*19n/10n/10n+1n)*10n}say='';play=null;demoPlan=null;demoT=now+500};
const plan=()=>{const all=[...S.hand,...S.seats.filter(u=>u)],e=env(S),val=s=>Number(laugh({...e,seats:s.map(u=>u?byU(S,u):null)}).total);let best=null;const z={r:S.r^now|0};for(let t=0;t<3;t++){let s=mix(z,all.slice()).slice(0,S.seats.length).map((u,i)=>broken(S,i)?0:u),b=val(s);for(let go=1;go;){go=0;for(let i=0;i<s.length;i++)for(const u of all){if(s[i]===u||broken(S,i))continue;const q=s.slice(),j=q.indexOf(u);if(j>=0)q[j]=q[i];q[i]=u;const v=val(q);if(v>b){b=v;s=q;go=1}}}if(!best||b>best.b)best={b,s}}return best.s};
const demoStart=()=>{demoKept={M,S,scr};M=fresh();M.hints={sit:99,joke:99,swap:99,bell:9};demo=true;demoN=0;finale=null;demoTable()};
const demoStep=()=>{if(!demo||now<demoT)return;sayAt=-9e9;if(S.phase!=='table'&&!play){demoTable();return}if(play){if(play.done){if(now-play.at>2300){if(S.phase!=='table'||S.course>=3)demoTable();else{goOn();demoPlan=null;demoT=now+500}}}return}
 if(!demoPlan)demoPlan=plan();const i=laughPath().find(k=>demoPlan[k]&&S.seats[k]!==demoPlan[k]);if(i===undefined){demoPlan=null;startJoke();return}const u=demoPlan[i];sit(S,u,i);seatA[i]={sit:now};sel={u,i,auto:true};pvKey='';demoT=now+330};
const demoEnd=()=>{if(!demo)return;demo=false;({M,S,scr}=demoKept);demoKept=null;play=null;finale=null;sel=null;arm=false;fx=[];seatA=[];later.length=0;hostA={t:-9e9,d:0};cur=-1;pvKey='';swapKey='';title='';shake=0;if(scr==='table')toTable();touchedAt=now};

/* ---- fingers, mouse and keys. A press shows at once, but counts only when the finger leaves without having slid away ---- */
const at=(x,y)=>{for(let i=hits.length-1;i>=0;i--){const h=hits[i];if(x>=h.x&&x<h.x+h.w&&y>=h.y&&y<h.y+h.h)return h}return null};
const act=h=>{touchedAt=now;if(!h)return;/* nothing counts twice before the next picture */hits=[];h.act()};
cv.addEventListener('pointerdown',e=>{if(paused)resume();if(!e.isPrimary||e.button>0)return;keys=false;touchedAt=now;if(demo&&document.documentElement.dataset.feed===undefined){demoEnd();wake();draw();press=null;return}wake();const h=at(e.clientX,e.clientY);press={p:e.pointerId,x:e.clientX,y:e.clientY,id:h?.id,t:now,off:false,run:!!play&&!play.done};if(play&&!play.done)play.fast=3.2;if(h)snd('tick');try{cv.setPointerCapture(e.pointerId)}catch{}});
cv.addEventListener('pointermove',e=>{if(!press){cv.style.cursor=at(e.clientX,e.clientY)?'pointer':'default';return}if(e.pointerId!==press.p)return;const dx=e.clientX-press.x,dy=e.clientY-press.y;if(Math.hypot(dx,dy)>22||Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx))press.off=true});
cv.addEventListener('pointerup',e=>{if(!press||e.pointerId!==press.p)return;const q=press;press=null;touchedAt=now;if(play&&!play.done)play.fast=1;if(q.off||q.run)return;const h=at(e.clientX,e.clientY);if(h&&h.id===q.id)act(h)});
const drop=()=>{press=null;if(play&&!play.done)play.fast=1};cv.addEventListener('pointercancel',drop);cv.addEventListener('lostpointercapture',e=>{if(press&&e.pointerId===press.p)drop()});
window.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.target===$('mute'))return;const k=e.key;if(!/^(Arrow|Enter$| $|Escape$|[1-9]$)/.test(k))return;if(paused)resume();e.preventDefault();if(e.repeat&&!k.startsWith('Arrow'))return;if(demo){demoEnd();wake();return}wake();touchedAt=now;if(play&&!play.done){play.fast=3.2;return}
 if(k==='Escape'){if(scr==='book'||homeMode)closeBook();else{sel=null;arm=false}return}if(/^[1-9]$/.test(k)){const h=hits.find(h=>h.hand===+k-1)||hits.find(h=>h.id==='of'+(k-1));act(h);return}
 const f=keys&&hits.find(h=>h.id===focus);if(k==='Enter'||k===' '){act(f||hits.find(h=>h.main)||hits.find(h=>h.id==='yes'||h.id==='again'||h.id==='close'));return}
 if(!f){keys=true;focus=(hits.find(h=>h.hand===0)||hits.find(h=>h.main)||hits.find(h=>/^of/.test(h.id))||hits[0])?.id;return}
 const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[k],cx=f.x+f.w/2,cy=f.y+f.h/2;let b=null,bd=1e9;for(const h of hits){if(h===f)continue;const x=h.x+h.w/2-cx,y=h.y+h.h/2-cy,a=x*d[0]+y*d[1],s=Math.abs(x*d[1]+y*d[0]);if(a<4)continue;const q=a+s*2.2;if(q<bd){bd=q;b=h}}if(b){focus=b.id;voice(b.label)}});
window.addEventListener('keyup',()=>{if(play&&!play.done)play.fast=1});

/* ---- every frame ---- */
const draw=()=>{if(!L.seats||L.key!==[W,HH,topPad,lowPad,S.seats.length,S.host,S.things.length].join()){place();L.key=[W,HH,topPad,lowPad,S.seats.length,S.host,S.things.length].join()}X.setTransform(dpr,0,0,dpr,0,0);hits=[];const col=finale?.color;room(play?col?9:play.ev:S.ev);
 if(scr==='table'){const s=calm?0:shake*3;X.save();if(s>.05)X.translate(Math.sin(now/23)*s,Math.cos(now/19)*s);X.drawImage(bg,0,0,W,HH);drawTable();X.restore();drawHand();if(play)drawBall();drawFx();if(play)drawTotal();drawBar();drawInfo();if(finale)drawFinale()}else{scr==='book'?drawBook():drawBetween();drawFx()}
 if(keys){const h=hits.find(h=>h.id===focus);if(h){X.strokeStyle=C.y;X.lineWidth=4;X.strokeRect(h.x+2,h.y+2,h.w-4,h.h-4)}}drawHint()};
let raf=0,skip=0;const loop=t=>{raf=requestAnimationFrame(loop);const d=Math.min(50,t-last||16);last=t;now+=d;/* nothing is going on: half the pictures will do */if(!play&&!press&&!fx.length&&now-touchedAt>1500&&(skip^=1))return;tickAll(d);draw();if(d>30&&!paused)slow+=.02;else slow=Math.max(slow>2?2.01:0,slow-.004);if(slow>2&&slow<2.01){}};
const tickAll=d=>{for(let i=later.length-1;i>=0;i--)if(now>=later[i].t){const q=later.splice(i,1)[0];if(play)q.f()}if(demo&&document.documentElement.dataset.feed===undefined)demoStep();if(play)runPlay();if(finale)runFinale();shake*=Math.pow(.9985,d);if(shake<.02)shake=0;band(play?play.ev:S.ev,!!play)};
function pause(){if(paused)return;paused=true;cancelAnimationFrame(raf);drop();save();AC?.suspend?.().catch(()=>{})}
function resume(){if(!paused)return;paused=false;last=performance.now();mAt=0;if(!muted&&!demo)AC?.resume?.().catch(()=>{});raf=requestAnimationFrame(loop)}
const mute=()=>{muted=!muted;$('mute').setAttribute('aria-pressed',muted);if(muted)AC?.suspend?.().catch(()=>{});else wake();save()};
/* one line on how it is going */
const story=()=>S.phase==='end'?'Great-Aunt Nought has laughed. The season is won.':S.phase==='lost'?`The season ended at ${HOUSES[S.ev]}. A new one starts when they like.`:`Evening ${S.ev+1} of ${EVE}, ${HOUSES[S.ev]}, with ${H[S.host].n}. ${fmt(S.sum)} of ${fmt(S.target)} laughed. ${S.book.length} guests in the book, ${S.things.length} things in the house, best laugh ${fmt(M.best)}.`;
$('mute').addEventListener('click',()=>{if(demo&&document.documentElement.dataset.feed===undefined)demoEnd();mute();touchedAt=now});
window.addEventListener('resize',()=>{size();if(paused)draw()});document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());window.addEventListener('pagehide',()=>save());cv.addEventListener('contextmenu',e=>e.preventDefault());
{const [m,s]=load();M=m;S=s||firstTable();if(S.phase!=='table')scr='between';$('mute').setAttribute('aria-pressed',muted);size();if(scr==='table')toTable();if(!s&&!calm&&document.documentElement.dataset.feed===undefined)demoStart();raf=requestAnimationFrame(loop)}


/* own.js */
// It Was Funnier at the Other End: what the feed needs to know (see shared/page.js).
Page.own({
 save,
 button:'#mute',
 muted:()=>muted,
 mute,
 still:()=>true, // taps only: a flick anywhere changes games at any moment
 rest:()=>play||fx.length?0:48,
 tell:story,
 show:{start:demoStart,step:demoStep,end:demoEnd}
});

})()