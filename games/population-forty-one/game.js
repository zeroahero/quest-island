/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */

(()=>{
/* SIM */
/* the rules. No page in here: runs alone in Node */
const TOP={d:'animals',m:'music',q:'quiet',f:'food',g:'gold',s:'the sea',p:'green things',j:'fun',k:'machines',r:'rules'};
/* key|name|job|likes|dislike|level,x|look: build skin, hair, hat, face, clothes, in the hand|grudge: who, why|thoughts */
const FOLK=`duck|Ada Plume|duck minder|dp|k|1,92|n0 3b 5 0 9a duck|gard|He chased a duck with a rake. A small duck.|The ducks have been holding meetings. I am not invited.|A duck looked at me today. Properly looked.
light|Barnaby Wick|lighthouse keeper|qs|m|3,142|t1 1p 1 b 3a lamp|band|She practiced the tuba under my bed.|Every night I turn the light on. Nobody has ever said "nice light".|From up here I can see everybody's lunch.
ferry|Oona Brine|ferry captain|sj|r|0,300|r2 5a 7 0 3a rope|guard|She gave my boat a parking ticket. On the water.|The ferry goes to Slightly and back. Mostly back.|If somebody comes with a suitcase, I have to take them. That's the job.
baker|Pim Crumb|baker|fm|q|0,80|r0 1b 3 m 2p spoon|doc|He told everybody that bread is a kind of medicine you shouldn't take.|I sing to the dough. The dough likes it.|I bake forty-one rolls every day. If somebody leaves, there's a roll left over, and I cry.
band|Rosalind Toot|the whole orchestra|mj|q|2,150|n1 4b A 0 1b horn|poet|He wrote a poem about me. It was called "Stop".|I am the violins AND the drums. My rehearsals are quite an argument.|A country without a tune is just a wet rock.
judge|Mr. Quill|keeper of the rules|rq|j|3,226|t0 7p 2 g 7a book|teen|She walked on the grass. We have one grass.|There are nine rules. I'm hoping for ten.|A law is a law, even a silly one. Especially a silly one.
eng|Wilma Cogg|builder|kg|p|1,250|n2 2a B 0 5b spanner|farm|He says my crane frightens the potatoes.|Give me money and I'll give you something tall.|That half road out there? It was a whole road on paper.
gard|Hollis Fern|gardener|pq|d|2,205|t3 9a 5 0 5a can|duck|Her ducks ate the whole flower bed. And then the sign.|The grass is doing well. Both of them.|I water the rock too. You never know.
teach|Miss Abel|teacher|rm|d|2,268|n2 3a 0 g 4b book|kid1|She answered every question with a question.|The children know the whole map by heart. It took a minute.|I give homework to the grown-ups too. They need it more.
kid1|Tilly|eight and a half|jd|r|1,160|c1 8b 0 f 4b ball|judge|He made me read the rules. Out loud. In a rhyme.|When I'm in charge there will be a slide.|I know a secret about the hole, but it costs a cookie.
kid2|Otis|nine|jk|q|0,120|c3 1a 4 0 5b ball|kid1|She says eight and a half is more than nine.|I built a robot. It's a box. But it's a robot.|Grown-ups never look up. There's so much up.
gran|Granny Marl|grandmother of about half|fq|k|1,110|s0 3p 0 g 9b spoon|smith|She bangs. All day, she bangs.|You look thin. Being in charge does that.|I knew the old king when he was this small. He always forgot the milk.
fish|Gus Haddock|fisherman|sf|d|0,140|r1 7p F b 1a fish|cat|Eleven cats. ELEVEN. And they all know when I land.|The fish are biting. Me, mostly.|There's something big out there. It hummed at me.
bank|Penny Stack|treasurer|gr|f|3,240|n0 2a 6 g 7b box|rich|She pays her taxes in compliments.|I counted the money twice. It got smaller.|If you spend everything, I'll have an empty room and nothing to count.
post|Ines Flapp|mail carrier|rs|p|0,270|n3 1a 7 0 3b letter|gard|His hedge grew over my mailbox. The letters are inside, living there.|Forty-one people and they all write to each other. They live next door!|I read the postcards. Everybody knows I read the postcards.
doc|Dr. Moss|doctor|pq|f|1,290|t0 9b 0 g 3p can|baker|His cream cakes are most of my work.|Everybody is healthy. It's terrible for business.|Take two walks a day. There's room for about one and a half.
poet|Lorenz Sigh|poet|qm|k|2,110|t0 5b A 0 6a book|clock|His clocks tick in the wrong rhythm. It ruins my lines.|Nothing rhymes with Nearly. Dearly. Clearly. Oh, wait.|I write about the sea. The sea never writes back.
inv|Professor Blip|inventor|kj|r|2,180|s2 6p E 0 3p spanner|eng|She builds things that stay up. Where's the adventure in that?|It exploded, but in a promising way.|I've invented a chair for standing.
smith|Big Nell|blacksmith|km|q|1,220|r3 3b 0 0 2a spanner|light|He shushed me. From a LIGHTHOUSE.|I can fix anything if I may hit it.|I can lift the baker. He asked me to stop.
soup|Sofa Ladle|soup cook|fp|g|1,135|r2 4a 9 0 2b spoon|bank|She counts the peas.|Today it's soup. Tomorrow it's yesterday's soup.|There is no problem that fits in a pot that a pot can't fix.
cat|Mrs. Purl|lives with eleven cats|dq|m|1,185|s1 2p 0 0 9a cat|fish|He sells me the smallest fish and winks.|One of the cats is in charge. Not me.|The cats voted. They want a bigger sofa.
goat|Ferdy Burr|goatherd|df|r|2,230|n1 6b 5 f 5a rope|bank|She tried to tax the goat.|The goat is the smartest person here.|She ate the map. Luckily it's a small country.
guard|Constable Dot|the police|rs|j|1,240|n0 1b 7 0 3a rope|magic|He put my handcuffs on me. And took a bow.|There hasn't been a crime for years. I'm ready, though.|I arrested the tide once. It went out on time.
paint|Vito Smear|painter|jp|g|2,132|n2 9a A m 2p brush|tail|She washed my painting. It had been a shirt, once.|I'm painting everybody. So far everybody looks like me.|This place needs a second color. Oh, it has one? Good.
clock|Mr. Tock|clockmaker|kr|s|2,250|s0 7p 0 w 7a box|gran|She calls four o'clock "fourish".|It's exactly now. I checked.|I wind the big clock with my own two hands. And the clock's two hands.
dive|Nadia Deep|diver|sg|f|0,330|n3 1a E 0 1b lamp|ferry|She anchored on my head.|There's a door on the bottom of the sea. Locked, obviously.|I've been under us. We're mostly rock. Some of it is sofa.
hat|Madame Brim|hat maker|gj|p|2,290|n1 3a 2 0 4a box|sweep|He used my best hat on a chimney.|A head without a hat is a waste of a head.|I sell forty-one hats, and then I have to wait for the wind.
sweep|Cole Soot|chimney sweep|mg|r|1,310|t1 6a 6 0 3a broom|wash|She sees me coming and closes the whole street.|The view from a chimney is the best thing in this job. The rest is chimney.|I whistle down the chimneys. People think it's the wind.
tail|Tam Thread|tailor|qg|s|1,270|n0 2b 0 g 6b box|hat|She tells people that shirts are "just hats for the body".|Everybody's pants are the same size here. It was cheaper.|I made the flag. It was meant to be a tablecloth.
wash|Bettina Suds|laundry|sm|p|0,235|r0 4a 9 0 2a broom|paint|He paints NEAR my sheets. On purpose.|I know everybody's secrets. They leave them in their pockets.|If there's no wind, nothing happens. That goes for washing and for people.
miner|Rocky Hew|digger|kf|s|1,205|r1 1a B b 5a spade|dive|She says the bottom of the sea is deeper than my hole. SO rude.|I'm digging a hole. No, not for anything.|The deeper I go, the more it smells of toast.
bee|Flora Hum|beekeeper|pd|k|2,310|n0 5p 5 0 4b can|sweep|His smoke makes my bees sleepy, and then they work like Tuesday.|The bees like you. I can tell, you haven't been stung.|Forty thousand bees, and not one of them is counted. Hmph.
night|Edgar Night|night watchman|qd|j|0,185|t2 1p C 0 9a lamp|kid2|He asked me if I was awake. I was asleep. That's when I work.|I watch the night. So far it has always ended.|Something white walks around at two o'clock. It waves.
rich|Lady Vane|owns two chairs|gq|j|3,256|t0 3p 2 w 4a cat|goat|His goat ate one of my chairs. I'm down to two.|I'm the richest person here. I have two chairs AND a cushion.|Being poor must be awful. Imagine having to stand.
jo|Jo Knot|sailor, and a twin|sj|g|0,315|n2 1b 1 0 1a rope|mo|Mo was born first and will NOT stop talking about it.|I'm Jo. Mo is the other one. Mo is wrong.|We both steer. That's why we go in circles.
mo|Mo Knot|sailor, and a twin|sr|j|0,322|n2 1b 1 m 1b rope|jo|Jo borrowed my left sock in spring. I'd like it back.|I'm Mo. I have the mustache. That's how you know.|A knot is a promise made out of rope.
magic|The Great Nonto|magician|jg|k|0,210|t1 1a 2 m 8b ball|inv|He explained my trick. With a DRAWING.|I made a whole boat vanish once. I'd like to know where it went.|Pick a card. Any card. Keep it, I have to go.
barb|Sal Snip|barber|jf|q|0,250|n1 9b 0 m 2p brush|rich|She brings her own mirror and then disagrees with it.|I hear everything. People can't run away with half a haircut.|I give everybody the same haircut. It suits about nine of them.
farm|Abe Spud|potato farmer|pf|j|2,95|r3 7a 5 b 5b spade|soup|She peels my potatoes. PEELS them!|The potatoes are fine. Thanks for asking. Nobody asks.|I've got one field. It's a small field. It's a pot.
teen|Zaza|sixteen|mj|r|2,170|t2 6b 4 0 6a horn|teach|She said "interesting". She didn't mean it.|Nothing ever happens here. Do something.|I'm moving to Slightly when I'm big. It's twelve minutes away.
old|Old Tobias|ninety-nine, retired|qf|k|0,100|s0 7p 0 B 3b cane|night|He wakes me up to tell me all is quiet.|I was here when it was only a rock. It was quieter.|I've outlived three goats and a king. No, wait, he's only out for milk.`.split('\n').map((l,i)=>{const a=l.replace(/'/g,'’').replace(/"([^"]*)"/g,'“$1”').split('|'),[lv,x]=a[5].split(',').map(Number);return{i,k:a[0],n:a[1],job:a[2],like:a[3],no:a[4],lv,x,look:a[6],gr:a[7],why:a[8],say:[a[9],a[10]]}});
const WHO={};FOLK.forEach(f=>WHO[f.k]=f.i);
/* what stays in the country: key|name on its stamp|kind: l law, b built, x other|where: level,x or sky or sea or all|price */
const PROP={};`duckvote|Ducks may vote|l|1,92
duckhat|Ducks wear hats|l|0,112
hats|Everybody wears a hat|l|all
back|Walk backward|l|all
nap|Nap at noon|l|all
moust|Everybody has a mustache|l|all
whisper|Whisper only|l|3,184
sing|Sing hello|l|all
umb|Umbrellas, always|l|all
goatmin|The goat is a minister|l|2,232
shoes|No shoes|l|1,158
sock|The flag is a sock|l|3,270
ear|Talk to the tree|l|2,206
doors|Red doors only|l|1,235
moon|The moon is ours|l|sky,48,150
slide|Slides, not stairs|l|1,118
disco|The lighthouse dances|l|3,142
kites|Everybody flies a kite|l|sky,250,80
souphour|Soup for all at four|l|1,132
catcop|Cats are the police|l|1,238
pigeon|Mail goes by pigeon|l|2,275
statue|A statue of you|l|3,238
nobody|Nobody is counted too|l|0,268
snail|No hurrying|l|2,120
balloon|Balloons on the roofs|l|all
laundry|Laundry is a flag|l|2,190
four|It is always four|l|3,176
bedtime|Grown-ups have a bedtime|l|2,160
queue|Stand in line for fun|l|0,150
pie|Pie is a vegetable|l|1,300
echo|The echo may answer|l|2,300
gulls|Gulls pay for fries|l|0,335
windmill|Windmill|b|2,296|14
bath|Bathhouse|b|0,322|12
library|Library of one book|b|2,104|10
bridge|The other half of the road|b|1,340|20
school|School with a bell|b|2,268|13
theater|Theater|b|1,264|15
fountain|Fountain|b|1,186|9
observ|Star house|b|3,116|16
green|Glass garden|b|1,316|11
oven|The big oven|b|0,72|10
cable|Cable car|b|3,262|18
sub|Submarine|b|sea,62,446|17
egg|The egg|x|0,132
chick|A rather big chick|x|0,132
hen|A very big hen|x|0,136
hole|The hole|x|1,208
toast|The toast mine|x|1,208
ghost|A polite ghost|x|0,280
whale|The humming whale|x|sea,366,452
ice|An iceberg with a penguin|x|sea,16,436
rocket|The rocket|x|0,304
piano|A piano on the road|x|2,186
cannon|The cheese cannon|x|0,346
robot|Otis's robot|x|0,196
circus|A very small circus|x|0,218
cheese|The big cheese|x|0,168
bees|Bees with numbers|x|2,308
chest|A chest from the sea|x|0,240
snowman|A snowman|x|0,154
bandst|A bandstand|x|2,152
tele|A telescope on Slightly|x|3,214
wall|A very low wall|x|0,346
gate|A gate without a fence|x|1,74
garden|Flowers on every roof|x|all
mirror|A mirror for the moon|x|3,196
door|A door from the sea|x|0,256
mole|A second hole|x|1,170
volcano|A volcano, a small one|x|2,132`.split('\n').forEach((l,i)=>{const a=l.replace(/'/g,'’').replace(/"([^"]*)"/g,'“$1”').split('|'),w=a[3].split(',');PROP[a[0]]={k:a[0],n:a[1],t:a[2],i,at:w[0]==='sky'||w[0]==='sea'||w[0]==='all'?w[0]:+w[0],x:+w[1]||0,y:+w[2]||0,$:+a[4]||0}});
const PK=Object.keys(PROP);
/* what people come to ask: id|who|when|what they say|left: its name|what it does|what happens|right: name|does|happens|somebody who knows more: what they say
   when: - only as a consequence, t2 from the second term on, +x or !x a thing is there or not, #x a flag, $9 needs coins
   does: first the picture (+thing that then stays, or *picture), then topics up or down, $ coins, >id:n comes back after n decisions, #flag, @who mood, -thing goes, pop */
const SIT={};`ducks|duck|-|The ducks would like to vote.|Ducks may vote|+duckvote d2 r-1 >minister:9|The ducks are in line already. They brought a snack.|Give them hats instead|+duckhat d1 j1|They have forgotten about voting. They look wonderful.
flag|tail|-|The wind took our flag! What do we hang up now?|A sock|+sock j2 r-1|It's a good sock. Everybody salutes.|The laundry|+laundry s1 q1 @wash1|Now the whole island is a flag, and it smells of soap.
hole|miner|-|I found a hole! Well, I made it. May I go on?|Dig, Rocky, dig!|+hole k1 f1 >hole2:7|He's gone. You can hear him being happy.|Put a slide in it|+slide j2 r-1|Whee. Even the judge went. Twice.
hats|hat|!hats|People's heads are bare. It's a disaster.|Everybody wears a hat|+hats g2 j1 p-1|Forty-one tall hats. The wind can't believe its luck.|Everybody wears a mustache|+moust j2 r-1 @hat-1|Even the babies. Even the fish man's fish.
tuba|band|-|May I rehearse at night? The moon has the best echo.|Play all night|+bandst m2 q-2|The first note woke a whale.|Sing hello instead|+sing m1 j1 q-1|Good mooorning! La la! It never stops now.|light:If she plays at night, half of us will be sulking by breakfast.
umbrella|old|!umb|It may rain. It may also not. Who can live like that?|Umbrellas, always|+umb q1 r1 j-1|Forty-one umbrellas, and not a drop. He's so happy.|Dance for good weather|*drum m1 j1|It worked! Then it rained.
nap|gran|!nap|Everybody looks so tired. A nap at noon?|Nap at noon, for all|+nap q2 k-1|Zzz. Even the seagulls have landed.|A cake at noon, for all|*cake f2 $-3 q-1|Everybody got the big slice. Nobody knows how.
backw|kid1|!back|Why does everybody walk FORWARD all the time?|Walk backward|+back j2 r-1|Bump. Sorry. Bump. Sorry. Bump.|Because. Go play|*ball j-1 r1|She walks backward anyway. She's eight and a half.
goat|goat|!goatmin|My goat gives very good advice. Give her a job?|Minister Goat|+goatmin d2 r-1 >goat2:8|Her first act was to eat the paperwork. All of it.|A medal will do|*medal d1 g-1 $-2|She ate it. She looks proud, though.|judge:A goat in an office eats everything. Think of the papers! Then again, think of the papers.
shoes|wash|!shoes|I washed all the shoes. They got small.|No more shoes|+shoes s1 p1 r-1|Forty-one people say "ooh, cold" at the same time.|New shoes for all|*boot g1 r1 $-5|They squeak. The whole country squeaks.
tree|gard|!ear|The tree is lonely. It's our only one.|Talk to the tree|+ear p2 q1|It listens very well. People line up to complain to it.|Plant flowers on the roofs|+garden p2 d1 k-1 $-3|The bees have stopped going abroad.
doors|smith|!doors|I have a lot of red paint. Don't ask.|Red doors only|+doors r1 g1 @smith1|Lovely. Nobody can find their own house.|Paint the cannon|+cannon k1 j1 >cannon2:6|Nobody remembered we HAD a cannon.
moon|night|!moon|Nobody owns the moon, I looked it up.|Then it's ours|+moon g1 j1 >moon2:7|There's a flag on it now. Nobody will say how.|Give it a mirror|+mirror q1 s1|It spends all night fixing its hair.
disco|teen|!disco|The lighthouse is boring. It just goes round.|Make it dance|+disco m2 j1 q-2|Three ships came by to dance.|A quiet corner for you|*bed q1 @teen1|She says thanks. We think it was thanks.|light:Turn my light into a party and you'll have no sleep, and no Barnaby.
kites|kid2|!kites|The sky is empty. That's a waste.|Everybody flies a kite|+kites j2 s1 r-1|One of them has the doctor on it. He waves.|Balloons on the roofs|+balloon j1 k1 g-1|The houses feel lighter. So does the bank.
soup|soup|!souphour|I made too much soup. By about one bathtub.|Soup for all at four|+souphour f2 g-1|Slurp. That's the sound of a country at peace.|Wash the road with it|*broom s1 f-1 j1|The road is clean and smells of leek.
crime|guard|!catcop|I need help. There's crime. There COULD be crime.|Hire the cats|+catcop d2 r1|Eleven officers. They sleep on the evidence.|Let there be a little crime|*mask j2 r-2|Someone stole a bun! Everybody ran out to look.
mail|post|!pigeon|My feet hurt. Forty houses! It's really fourteen, but still.|Pigeons carry it|+pigeon d1 s1 @post1|Letters fall on everybody all day. It's lovely.|Just shout the news|*horn j1 q-2|DEAR AUNT, IT IS RAINING HERE.
statue|paint|!statue|I'd like to make a statue of you. With muscles.|Yes. More muscles|+statue g1 j1 $-3|It doesn't look like you, but it's a very good statue.|Paint the whole town|+doors p1 j1|He started at your door and just kept going.
nobody|magic|!nobody|I have an invisible friend. May he be counted?|Nobody is counted too|+nobody j2 r-1 pop1 >nobody2:7|He's number one more. He tips his hat. Only the hat.|Count him out loud|*drum r1 j-1|"Forty-one, forty-one and nobody, forty-one..."
hurry|doc|!snail|People run. On THIS road. It has an end!|No hurrying|+snail q1 p1 j-1|Now a walk to the shop is a day out.|Race days|*medal j2 q-1|The race is eleven seconds long. We hold it nine times.
four|clock|!four|The big clock has stopped. At four. I'm so ashamed.|Then it is always four|+four q1 f1 @clock-1|Tea time. And now tea time. And now...|Fix it, with a bigger bell|*bell k1 r1 q-1 $-2|BONG. All of Slightly knows what time it is too.
bedt|teach|!bedtime|The grown-ups are cranky. They stay up too long.|Bedtime for grown-ups|+bedtime r1 q2 @teen1|"Just one more page!" said the judge.|Homework for grown-ups|*book r2 j-1|They hand it in late. The goat ate the rest.
line|kid1|!queue|I like waiting in line. But there's never one when you want it.|A line, just for fun|+queue r1 j1|Nobody knows what it's for. It's very popular.|A line for ice cream|*cone f2 $-2|Finally, a line with a point.
veg|kid2|!pie|If pie was a vegetable, I'd eat vegetables.|Pie is a vegetable|+pie f2 p-1 @doc-1|The doctor has gone to lie down.|Vegetables are pie|*pot p1 f-1|You can call it that. They still know.
echo|poet|!echo|I shout my poems at the cliff, and the cliff shouts back. Rude.|Let the echo answer|+echo m1 j1|"I love you!" "...who is this?" said the cliff.|Whisper only, everybody|+whisper q2 m-1 j-1|You can hear the fish now. They gossip.
gulls|fish|!gulls|The gulls steal our fries. Every single fry.|Make them pay|+gulls d1 g1 $4|They pay in shells. The bank takes shells now.|Feed them first|*fish d2 $-2 g-1|Now there are more gulls. Word got around.
bignose|paint|t2|I painted your portrait. The nose got away from me.|Hang it in the square|*frame j2|People rub the nose for luck.|Hang it in the cellar|*box g1 q1|It's watching the potatoes. They grow faster.
whale|dive|t2|Something under us is humming. It's in tune.|Hum back|+whale s2 m1|It came up to look. It has kind eyes. It has BIG eyes.|Send down a bell|*bell k1 s1 $-1|It rings it at night. We have a neighbor.
ice|jo|t2 !ice|There's an iceberg at the quay! It has a passenger.|Let them park|+ice d1 s1 pop1 >ice2:6|One penguin. It has a small suitcase and good manners.|Make a million ice creams|*cone f2 j1|The passenger helped. And ate nine.
circus|magic|t2 !circus|A circus wants to stop here. It's a very small one.|Roll up! Roll up!|+circus j2 q-1 $-2|One tent, one clown, one flea. The flea is excellent.|We ARE the circus|*mask j1 g1 $3|People from Slightly pay to look at us.
cheese|goat|t2 !cheese|The goat made a cheese. Big. We can't get it down the road.|Leave it there|+cheese f2 r-1|The road now goes around the cheese.|Roll it down|*cheesy j2 @wash-1 s-1|It took the laundry with it. It's in the sea now. It floats!
bees|bee|t2 !bees|My bees want numbers. So nobody gets lost.|Number the bees|+bees d1 r1 p1|Bee nine hundred and four is a troublemaker.|Name the bees|*heart d1 j1|Forty thousand Lindas.
robot|kid2|t2 !robot|My robot works now! Can it have a job?|Yes. Chief of boxes|+robot k2 j1 >robot2:6|It lifts boxes. It IS a box. It's very moved.|It can be my deputy|+robot k1 j2 r-1 >robot2:5|It says yes to everything. People are impressed.
snowm|ferry|t4 !snowman|It snowed. One person has built somebody.|Give them a vote|+snowman j2 pop1|He votes for winter.|Snowball hour|*snow j2 r-1 q-1|The judge has a very good arm.
piano|band|t2 !piano|My piano got stuck on the road. It won't go up OR down.|Then it lives there|+piano m2 q-1|Everybody who passes plays one note. It's nearly a song.|Push! Everybody push!|*piano2 k1 j1 @band1|It rolled into the bakery. Now there's piano bread.
tele|judge|t2 !tele|Slightly has put up a telescope. They're LOOKING at us.|Look back|+tele k1 r1|There's a man over there looking at you looking.|Wave. Everybody wave!|*wave s1 j1|They waved back. It's getting warm over there.
wall|guard|t2 !wall|We have no border! Anybody could just walk in!|Build a wall. A low one|+wall r2 s-1 $-2|It's ankle high. People step over it very politely.|A gate, and no fence|+gate j2 r1|You must use the gate. There's a line at it.
door|dive|t3 !door|I brought up the door from the bottom of the sea.|Knock|+door s1 j1 >door2:6|Something knocked back. Twice. Politely.|Put it on the bathhouse|*box k1 r1|At last you can close the bathroom.
volcano|farm|t3 !volcano|My potato pot is smoking. And rumbling. A little.|Lovely, a volcano|+volcano k1 p1 >volc2:6|It's as high as a chair. It's doing its best.|Cook on it|*pot f2|Baked potatoes, all by themselves. He's crying.
twins|mo|t2|Jo says left. I say right. The boat says nothing.|Mo is right|*boat r1 @mo1 @jo-1|They're going in circles the other way now.|Jo is right|*boat s1 @jo1 @mo-1|Left it is. There's a rock on the left.
rent|rich|t2|People keep sitting down. On THEIR OWN chairs. It's too much.|A tax on chairs|*chair g2 $7 j-1|Everybody stands. The coins sit.|A chair for everybody|*chair j1 q1 g-1 $-4|She now owns two of forty-three. She's taking it well.
haircut|barb||I can do everybody in one go. If they stand close.|One haircut for all|*scissors r1 j1|From the back, nobody knows who anybody is.|Everybody cuts their own|*scissors j2 r-1 @barb-1|Oh dear. Oh no. Oh, that one's quite good.
potato|farm||One of my potatoes looks like you.|I'm flattered. Frame it|*frame p1 j1|It hangs in the hall. People bow to the wrong one.|Fries!|*pot f2 p-1|He ate you slowly and with respect.
rain|gard|t2|The barrel is empty. The grass is asking questions.|Save water. Don't wash|*drop p1 s-1 @wash-1|The grass is green. So are some of the people.|Collect it in hats|*hatpic j1 g1|Everybody goes home with a wet head and a full bucket.
taxes|bank||The money box has an echo.|A penny for every sneeze|*coins $6 q1 j-1|It's flu season. Splendid.|Sell the wind|*wind g1 s1 $4 r-1|Slightly bought three bags. They haven't opened them.
gift|post|t2|A parcel for "whoever is in charge". It ticks.|Open it|*box j1 $5|It's a clock. And five coins. And a very nervous mail carrier.|Give it to Mr. Tock|*clocky k1 @clock1|He has never been so happy. He calls it Son.
teeth|doc||Too much cake here. I have seen the teeth.|Brush for the band|*horn r1 m1 f-1|Everybody brushes in time. It's quite a sound.|Softer cake|*cake f2 @doc-1|You can now eat it with your eyes shut.
dark|night|t2|It's very dark at night. I thought you should know.|More lamps|*lamp r1 k1 $-3|Now you can see how dark it is.|Glowing stones|*moonic q1 p1|The path glows. People go out at night just to stand on it.
bored|teen||There's NOTHING to do here.|A dance on the quay|*drum m2 q-1|Her granny won. There wasn't even a contest.|Do nothing, but well|*bed q2 @teen-1|A very good nothing. Several people came to watch.
wash2|wash||Whose pants are these? They were on the lighthouse.|Finders keepers|*pants j2 r-1|Eleven people say they're theirs.|Ask everybody, one by one|*pants r1 q-1|They're the lighthouse keeper's. He knew.
library|teach|t2 +library|Somebody has borrowed the book. THE book.|Write a new one|*book q1 r1 @poet1|It's called "The Book". Same as the last one.|Tell stories instead|*book j1 m1|The fisherman's got longer. So did the fish.
wind|eng|t2 +windmill|The mill turns too fast. People's hats are leaving.|Grind clouds|*wind p1 j1|Fresh fog, every morning.|Grind coins|*coins g1 $7|It turns out you can't. But we found some in the flour.
bath|wash|t2 +bath|The bathhouse has one tub and forty-one people.|All at once|*tub j2 q-1|There's a lot of elbow in it. And singing.|By last name|*tub r1 q1|Zaza has been waiting since Tuesday.
thea|magic|t2 +theater|Our play has forty-one parts. Who watches?|The ducks watch|*mask d1 j1|They left before the end. Critics.|Nobody. It's better so|*mask q1 j1|The best evening anybody never saw.
starh|clock|t3 +observ|We found a new star. It needs a name.|Name it after a person|*star j1 @gran1 q1|It's called Marl. It twinkles and says you look thin.|Sell the name|*star g1 $8|It's called "Penny's Discount Star" now.
cableq|smith|t3 +cable|The cable car stops halfway. Every time.|That's the view stop|*cabin q1 j1|People bring sandwiches now.|Hit it|*hammer k2|It works. She'd like to hit some other things.
subq|dive|t3 +sub|The submarine only goes down. We need to talk about up.|Fill it with balloons|*boat j1 k1|It's up. It's very up. It's on the roof.|Rent it out as a quiet room|*boat q1 s1 $4|Booked until spring. By the judge.
newbr|jo|t3 +bridge|The road is finished! It goes out to sea and then stops.|A bench at the end|*chair q1 s1|The best bench in the world. You have to wait for it.|Jump off it|*boot j2 r-1|Splash. Splash. That one was the treasurer.
glass|gard|t2 +green|There's a melon in the glass garden. It fills the glass garden.|Eat it, all of us|*melon f2 p1|It took two days and a ladder.|It's a house now|*melon p1 j1 q1|Three people want to live in it.
hen0|duck|t2 !egg !hen !chick|There was an egg on the beach. As big as a stove.|Sit on it|+egg d2 >egg2:4|Forty-one people take turns. It's quite warm.|Omelet for everybody|*pan f2 d-2 j-1|Good omelet. Very quiet supper.|fish:That egg hums the same tune as the thing out at sea. I'd keep it warm.
egg2|duck|-|It's moving! The egg! There's a crack!|Sing to it|+chick -egg d2 m1 >egg3:5|Hello. It's a chick. It's looking at you as if you're its mother.|Knock on it|+chick -egg d1 j1 >egg3:5|Peep, it said, and stepped on the mailbox.
egg3|gran|-|The chick has eaten my shed. She was hungry.|Feed her more|+hen -chick d2 f-1 $-3 >egg4:7|She's bigger than the bakery. She's very polite about it.|Teach her manners|+hen -chick r1 d1 >egg4:7|She says please now. It breaks windows.
egg4|baker|-|The big hen laid an egg. It's as big as a stove.|Oh no. Oh yes|*cake f2 d1 $5|Cake for the whole of next year.|Send it to Slightly|*boat s1 j1 #eggsent|They wrote: "Thank you for the rock." They'll find out.
hole2|miner|-|I dug all the way! It smells of toast down there.|Follow the smell|+toast -hole f2 k1 >hole3:6|It IS toast. A whole seam of it.|Shout down first|+toast -hole j1 q-1 >hole3:6|Somebody shouted back, "Butter?"
hole3|soup|-|Toast from below! But who's making it?|Send down butter|*pot f2 j1 >hole4:6|The rope came back with a thank-you note. In crumbs.|Charge them rent|*coins g1 $6|They pay in toast. The bank is full of toast.
hole4|miner|-|The toast people dug up to us. They'd like to say hi.|A second hole for them|+mole j1 d1 f1 pop2|Two small ladies in aprons. They say it's bright here.|Swap: we go down|*rope k1 j1|Half of us went. They came back rounder.
goat2|judge|-|The minister has eaten the rule book. We have NO rules.|Then we have no rules|*wind j2 r-2|Nothing happened. Somebody walked on the grass.|Write nine new ones|*book r2 q1|Rule one is: "Not you, goat."|goat:She'd eat the new book too. She likes the glue.
minister|duck|- +duckvote|The ducks won a seat. They'd like it to be a pond.|A pond in the bank|*pond d2 g-2|The treasurer wears boots now.|A chair, like anyone|*chair r1 d1 #seat >duck3:8|They all sit on it. All six. They look very serious.
duck3|guard|-|The ducks have made a law. It just says "Bread".|Bread it is|*cake f1 d2|Forty-one people nod. It's hard to argue with.|Ask what they mean|*wave r1 j1|They mean bread.
cannon2|smith|-|The cannon works! We only have cheese to put in it.|Fire the cheese|*boom j2 f-1 >cheeseback:5|It landed on Slightly. They look confused, and then pleased.|Keep flowers in it|*heart p2 q1|The first cannon ever to win a garden prize.
cheeseback|post|-|A letter from Slightly: "Thank you for the cheese. More?"|Fire more cheese|*boom j1 s1 $6|A trade deal! It's all in the air.|Send crackers|*boat f1 r1 #crackers|You can hear the crunching from here.
moon2|night|-|The moon has a letter for us. It says "rent".|Pay the moon|*coins q1 $-3 g-1|Tonight it's a bit brighter. Worth it.|Hide|*hatpic j2|Forty-one people behind one tree. It looked everywhere.
nobody2|soup|-|Nobody came to dinner. And Nobody asked for more!|Give Nobody a house|*house j1 r1 $-2|Nobody lives there. He's very neat.|Nobody does the dishes|*pot f1 j1|And they're DONE. Best cook's day ever.
ice2|ferry|-|The penguin asks if his family may come. All of them.|How many? Never mind, yes|*penguins d2 j1 r-1 pop3|Three. He'd made it sound like more.|A visit, not a move|*boat r1 s1|They stay for tea. It's quite a formal tea.
robot2|inv|-|The robot asked me what love is. I said "a kind of glue".|Teach it to dance|*drum m1 k1 j1|It dances like a box. A happy box.|Give it a day off|*bed q1 k1|It stood in the sun all day, humming.
door2|old|-|The door from the sea is open. A bit. It's cozy in there.|Go in|*key s1 j1 $8|A small dry room with a kettle, and eight coins under the mat.|Close it gently|*key q2|"Thank you," said the door.
volc2|doc|-|The little volcano is sulking. It wants to erupt.|Let it. We'll clap|*boom j2 p1|Pfft. A cloud as big as a hat. The crowd goes wild.|A cork|*box r1 q1|It's a very nervous cork.
ghost|night|t2 !ghost|There's a ghost at two o'clock. It's very polite.|Invite it to dinner|+ghost j1 q1 pop1 >ghost2:7|It can't eat, but it holds the plate so nicely.|Ask it to haunt Slightly|*boat s1 r1 #haunt|It left with a small bag. It sends postcards.
ghost2|ghost|- +ghost|Boo. Excuse me. Might I have a job? I'm up all night.|Night watch, with Edgar|*lamp q1 r1 @night2|Edgar has somebody to talk to at last. They whisper.|Sheets. You know sheets|*wind s1 j1 @wash1|The laundry has never been so well folded. It folds itself.
rocket|inv|t3 !rocket|I've built a rocket. I'd need money. And someone small.|Build it bigger|+rocket k2 $-6 g-1 >rocket2:6|It has a cushion now.|Point it sideways|*boat k1 s1 j1|The fastest ferry in the world. It's stopped somewhere past Slightly.
rocket2|kid2|-|The rocket is ready! Who goes?|The goat goes|*rocketgo d-1 j2 -rocket >rocket3:5|Three, two, meh.|The box robot goes|*rocketgo k2 -rocket >rocket3:5|It waves. It has practiced waving.
rocket3|clock|-|Something fell out of the sky, into the pond. It's our rocket!|Hooray! A parade|*drum m1 j1 @inv1|They were gone nine minutes. They've changed.|What did you find?|*star k1 $7|A bag of coins. "It was just lying there."
piano3|gran|t3 +piano|People play on the piano ALL day. One note each.|Give everyone the same note|*drum m1 r1 q-1|It's a very firm tune.|Write down the song|*book m2 q1 #anthem|It turns out it was a good one. It's our anthem now.
spy|guard|t3 +tele|I caught a spy from Slightly! He was asking for the bathroom.|Show him the bathroom|*key j1 s1 #kind|He wrote home: "They have a bathroom."|Tell him big secrets|*mask j2|He believes we have a second lighthouse. INSIDE the first.
invite|post|t3|Slightly invites us to dinner. All forty-one of us.|We go. In one boat|*boat f2 s1 #kind|It sat very low in the water. Lower on the way back.|They come here|*pot f1 r1 $-3|Forty-two guests, and eleven chairs. We stood and it was lovely.
size|judge|t3|Slightly says their rock is bigger. By a hand!|Add a hand of sand|*spade r1 g1 #sand|Now it's exactly as big. Until the tide.|Ours is rounder|*medal q1 j1|You can't argue with round.
wed|ferry|t3|Two people want to get married on my boat. It's the cook and the smith!|Ring every bell|*bell m1 j1 @smith1 @soup1 q-1|They said "yes" so loudly that the gulls left.|A quiet one, at sunset|*heart q1 s1 @smith1 @soup1|Everybody cried. The baker had to be carried.
baby|doc|t3|Good news! We're one more. She's very small and very loud.|Ring the bell for her|*baby m1 j1 pop1 q-1|She rang it herself. With her head. She's fine.|Shh. Let her sleep|*baby q2 pop1|Forty-one people on tiptoe. It's the loudest thing ever.
lost|teen|t4|I packed my bag. I'm going to see the world. Bye.|Here's a sandwich|*bag s1 @teen2 j1|She was back for supper. "It's just like here, but further."|A walk with you, all of it|*bag q1 @teen2 m1|You walked all of it. It took nine minutes. She smiled once.
storyk|gran|t4|The old king wasn't bad, you know. He just couldn't find things.|Tell me more|*crown q1 r1 #story @gran1|He once lost the moon. It was behind the lighthouse.|I found his other slipper|*slipper j1 #slipper|She put it by the door. Just in case.
chair|judge|t2|The king's chair is still empty. May people sit on it?|One minute each|*chair r1 j1|There's a line. Everybody looks taller when they come back.|Keep it warm for him|*chair q1 #warm @gran1|There's a cat on it. That counts.
song|poet|t2|The country needs a song. I have a sad one.|The sad one|*note q1 m1|Everybody hums it when it rains. It fits the rain.|Cheer it up|*note m2 j1 @poet-1|He says it's ruined. He's humming it, though.
ladder|sweep|t2|Somebody took my ladder. I'm asking from the roof.|Leave him up there a bit|*ladder j1 @sweep-1|He's got visitors now. They brought a second ladder.|A ladder on every house|*ladder k1 r1 $-3|Now everybody has tea on the roof.
hiccup|baker|t2|I've got the hic... the hic... I baked them into the bread!|Scare him|*mask j1 q-1|BOO! It helped. He's still under the table.|Everybody eats the bread|*cake f1 j2 r-1|Hic. Hic. Hic. It's almost a song.
sock2|jo|+sock|Somebody wants our flag back. They say it was their sock!|It's a flag now|*pants r1 j1 @mo-1|Mo salutes it. With one cold foot.|Two socks, two flags|*pants j1 g1 $-1|Now we look like twice the country.
hats2|hat|t2 +hats|The hats are too tall. They no longer fit in the houses.|Taller doors|*key k1 g1 $-3|The giraffes would love it. We have no giraffes.|Eat outside, always|*pot p1 f1|One long table, forty-one tall hats. It rains a bit. Nobody minds.
moust2|barb|t2 +moust|The mustaches have grown together. Some people are stuck.|Leave them, it's sweet|*heart j2|They walk to the shop in a row.|Snip|*scissors r1 @barb1|A whole pillow of mustache. The night watchman took it.
umb2|sweep|t2 +umb|All those umbrellas, and the wind came. Three people are flying!|Wave to them|*wave j1 s1|They came down on Slightly and were given tea.|Ropes on everybody|*rope r1 q1|Now we're a country on a string.
nap2|bank|t3 +nap|Everybody naps so well. The bank was open all noon. Alone.|Leave a note: "Back at two"|*letter q1 r1|Nobody read it. They were asleep.|Dream tax|*coins g1 $6 j-1|One coin for a good dream, two for one with flying.
back2|doc|t2 +back|All that walking backward! Everybody's got a bump on the back.|Eyes on the back of hats|*hatpic j1 g1|Now nobody knows who's coming and who's going.|Pillows|*bed q1 f0 $-2|Boff. Sorry. Boff. Much better.
shoes2|teach|t2 +shoes|I've counted the toes. We have four hundred and nine.|Find the missing one|*boot j1 r1|It's Captain Brine's. She doesn't want to talk about it.|Paint them all|*brushp j2 @paint1|You've never seen such a cheerful beach.
sing2|judge|t2 +sing|I sang "hello" to the mailbox. This has to stop.|Harmony lessons|*note m2 q-1|The mailbox has the low part.|Quiet Sundays|*bed q2 m-1|You can hear the grass. It's both of them.
souph2|bank|t3 +souphour|The soup is eating the money. Every day at four!|Thinner soup|*drop g1 f-1 $4|It's mainly weather now.|Stone soup. Bring a carrot|*pot f1 j1|Forty-one carrots and a stone. It's the best one yet.
disco2|dive|t3 +disco|The fish are dancing. I can't get any work done down there.|Join them|*fish s1 m1 j1|She's teaching a cod to spin.|Slow songs only|*note q1 s1|The whole sea sways a little.
pigeon2|farm|t3 +pigeon|A pigeon brought me a love letter. It's not for me.|Read it out loud|*letter j2 q-1|It was for the goat. Nobody was surprised.|Answer it anyway|*heart q1 p1|They write every day now. He's growing better potatoes.
catcop2|cat|t2 +catcop|Officer Fluff has arrested a mouse. She'd like a prison.|A shoebox|*box r1 d1|He has a window and a small bed. He won't leave.|Set him free|*heart d1 j1|He's Officer Mouse now.
moonb|jo|t4|There's a light far out. It's a small boat. It isn't moving much.|Shine the lighthouse at it|*lamp s1 r1 #light|It blinked back! It spelled "WHERE AM"|Bake something|*cake f1 q1 #baked|If somebody's coming, they'll be hungry.
king2|post|-|A postcard! It's from the old king.|Write: "All is fine"|*letter r1 q1 #wrote|He'll have read it by next week. The line has moved one step.|Write: "Who is this?"|*letter j2|He wrote back a whole page. He's very lonely in that line.
king3|post|-|Another card from the old king. It's a bit wet.|Send him an umbrella|*hatpic q1 r1 #umbrella $-1|It arrived on a sunny day. He uses it as a boat.|Send him a map|*frame k1 s1 #map|He holds it upside down. We can tell from the next card.
king4|post|-|The king again. He's got the milk!|Tell everybody|*horn j1 m1 q-1 #told|Some cheer. Some look at you. Some put on the kettle.|Tell only Granny|*letter q2 #secret|By lunch everybody knows. She only told one person each.
king5|post|-|A card from the king. There's a drawing of a boat.|Wave from the quay|*wave s1 j1 #waved|Forty-one people waved all afternoon. A whale waved back.|Clean the palace|*broom r1 q1 #clean|You found nine left slippers.
king6|gran|-|He'll be here soon, the king. What will you tell him?|"Look what we made"|*heart j1 p1 #proud|She pats your hand. She has never done that.|"Did you bring the milk?"|*milk f1 r1 #milk|She laughs until she has to sit down.`.split('\n').forEach(l=>{const a=l.replace(/'/g,'’').replace(/"([^"]*)"/g,'“$1”').split('|');SIT[a[0]]={id:a[0],who:a[1],when:a[2].split(' ').filter(Boolean),say:a[3],L:{n:a[4],e:a[5],r:a[6]},R:{n:a[7],e:a[8],r:a[9]},hint:a[10]?[a[10].slice(0,a[10].indexOf(':')),a[10].slice(a[10].indexOf(':')+1)]:0}});
const SK=Object.keys(SIT);
/* two people and a grudge: made from the list of people */
const GRUDGE=[['Say sorry, @','r1','They said it. To the floor, but they said it.'],['Shake hands, both of you','q1','They shook hands so hard that both sat down.']];
/* the old king's cards */
const CARD=[0,0,'“Dear everybody. Still in line for the milk. It is a long line. Did I leave the stove on?”','“The man in front of me is buying ALL the cheese. It rains. Which way is home, roughly?”','“I HAVE THE MILK. Now I only need to find the boat.”','“I have found a boat. Is ours the island with the lighthouse, or the other one with the lighthouse?”',''];
/* what a building does for people, once and for good */
const BE={windmill:'k1 p1 f1',bath:'s2 j1',library:'q2 r1',bridge:'s1 k1 r1',school:'r2 q-1',theater:'j2 m1',fountain:'p1 g1 q1',observ:'q1 k1 g1',green:'p2 f1',oven:'f2 m1',cable:'k2 j1',sub:'s2 k1'};
/* one term: S somebody asks, B the builder, K the king's card, P pie, W who did it, T storm, H haggling, F parade, G speech, V vote */
const PLAN=['SSSSWSSBSSSSV','PSKSSTSSBSSSSV','PSKSSHSSBSSGSSSV','PSKSSFSSBSSTSSSV','PSKSHSSGSBSSWSSSV','PSSTSSFSBSSGSKSV'];
const FIRST=['ducks','flag','tuba','hole'];
const NEWN='Edie Wren Sunny Pip Fay Clover Bruno Heath Ivy Juno Basil Olive Finn Goldie Swift Reed Aria Fizz Iris Barley Kit Clem Rex Indigo Tick Coral Velvet Ash Hem Bubbles Flint Honey Luna Pearl Bo Lo Presto Curly Tater Echo Methuselah'.split(' ');
const rnd=s=>{s.r=(s.r+0x6D2B79F5)|0;let t=Math.imul(s.r^s.r>>>15,1|s.r);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const pick=(s,a)=>a[rnd(s)*a.length|0],cl=(v,a,b)=>v<a?a:v>b?b:v,TERMS=6,SKEW=12,SURE=15;
const fresh=(seed,old)=>{const s={v:1,r:seed|0,gen:old?old.gen+1:0,term:0,at:-1,coins:8,mood:[],known:Array(41).fill(0),gone:Array(41).fill(0),pack:Array(41).fill(0),heard:Array(41).fill(0),made:Array(41).fill(0),props:{},n:0,extra:0,seen:old?[]:[],later:[],flags:{},album:old?old.album:{},mis:old?old.mis:{},dry:old?old.dry:3,votes:[],wins:0,now:null,ends:old?old.ends:{},feuds:[],built:0,fin:0,best:old?old.best:0,tut:old?old.tut:0};for(let i=0;i<41;i++)s.mood.push(rnd(s)*.3-.02);return s};
/* the people of this reign. After the ending their children take over the houses and the jobs, with likes of their own */
let pg=-1,pl=FOLK;const folk=s=>{if(pg===s.gen)return pl;pg=s.gen;if(!s.gen)return pl=FOLK;const q={r:s.gen*7919},sh=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(q)*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a},A=sh(FOLK),B=sh(FOLK),C=sh(FOLK);
 return pl=FOLK.map((f,i)=>{const [b,h,,,]=A[i].look.split(' '),[,,t,c]=B[i].look.split(' '),z=f.look.split(' '),like=C[i].like,no=C[i].no,k=f.k==='kid1'||f.k==='kid2'?'c':b[0]==='c'?'n':b[0];return{...f,n:NEWN[i]+' '+f.n.split(' ').pop(),like,no,look:[k+b[1],h,z[2]==='0'?t:z[2],k==='c'?'f':c,z[4],z[5]].join(' '),gr:A[i].i===i?FOLK[(i+7)%41].k:A[i].k,why:pick(q,['They looked at my hat. For a whole minute.','They borrowed a ladder. In spring. Of last year.','They waved. But not at me.','They sang my song. With other words.','They said my soup was "warm".','They have a bigger door.'])}})};
const NAMES={Rocky:'miner',Zaza:'teen',Edgar:'night',Barnaby:'light',Otis:'kid2',Penny:'bank'};
const say=(s,t)=>s.gen?t.replace(/\b(Rocky|Zaza|Edgar|Barnaby|Otis|Penny)\b/g,m=>folk(s)[WHO[NAMES[m]]].n.split(' ')[0]):t;
const people=s=>41-s.gone.reduce((a,b)=>a+b,0)+s.extra;
/* does: '…' → what everybody would feel about it */
const feel=(s,e,who)=>{const F=folk(s),d=Array(41).fill(0),tot={};for(const t of e.split(' ')){let m;if(m=/^([dmqfgspjkr])(-?\d)$/.exec(t))tot[m[1]]=(tot[m[1]]||0)+ +m[2];else if(m=/^@([a-z]+\d?)(-?\d)$/.exec(t)){const k=m[1]in WHO?m[1]:0;if(k)d[WHO[k]]+=+m[2]}}
 for(let i=0;i<41;i++){for(const k of F[i].like)d[i]+=(tot[k]||0)*.5;d[i]-=(tot[F[i].no]||0)*.85}
 const w=who in WHO?WHO[who]:-1;if(w>=0)for(let i=0;i<41;i++)if(F[i].gr===who&&!s.made[i]&&d[w]>.5)d[i]-=.35;return d};
const costs=e=>{const m=/\$(-\d+)/.exec(e);return m?-m[1]:0},can=(s,o)=>costs(o.e)<=s.coins,picOf=o=>o.e.split(' ')[0].slice(1),propOf=o=>o.e[0]==='+'?picOf(o):null;
const fits=(s,q)=>q.when.every(w=>w==='-'?false:w[0]==='t'?s.term+1>=+w[1]:w[0]==='+'?w.slice(1)in s.props:w[0]==='!'?!(w.slice(1)in s.props):w[0]==='#'?s.flags[w.slice(1)]:w[0]==='$'?s.coins>=+w.slice(1):true);
const ask=(s,id)=>{const q=SIT[id];return{k:'S',id,who:q.who,say:say(s,q.say),L:{...q.L,r:say(s,q.L.r)},R:{...q.R,r:say(s,q.R.r)},hint:q.hint}};
/* two who can't stand each other. Knowing both of them is what makes the peace hold */
const feud=s=>{const F=folk(s),c=F.filter(f=>!s.made[f.i]&&!s.gone[f.i]&&!s.gone[WHO[f.gr]]&&!s.feuds.includes(f.i));if(!c.length)return null;c.sort((a,b)=>s.known[b.i]+s.known[WHO[b.gr]]-s.known[a.i]-s.known[WHO[a.gr]]+rnd(s)-.5);const f=c[0],o=F[WHO[f.gr]],n=o.n.split(' ');s.feuds.push(f.i);const nm=/^(Mr\.|Mrs\.|Miss|Dr\.|Madame|Lady|Captain|Constable|Professor|The|Old|Granny|Big)$/.test(n[0])?o.n:n[0];return{k:'S',id:'feud'+f.i,who:f.k,foe:o.k,say:'It’s '+nm+'! '+f.why,L:{n:'Say sorry, '+(nm.length>13?'please':nm),e:`*sorry @${f.k}1 @${o.k}-1 r1`,r:GRUDGE[0][2]},R:{n:'Shake hands, both of you',e:`*shake @${f.k}0 @${o.k}1 q1`,r:GRUDGE[1][2]},hint:0}};
/* once you know both of them, shaking hands is real: they like it more, and it's over */
const peace=s=>{const q=s.now;if(!q||!String(q.id).startsWith('feud')||!s.known[WHO[q.who]]||!s.known[WHO[q.foe]])return false;q.R.e=`*shake @${q.who}1 @${q.foe}1 q1`;q.R.r='They laughed. Then they had soup. It’s over!';return true};
const shop=s=>{const all=PK.filter(k=>PROP[k].t==='b'&&!(k in s.props)),c=all.filter(k=>PROP[k].$<=s.coins);if(!c.length)return null;const a=pick(s,c),r=c.filter(k=>k!==a),b=r.length?pick(s,r):null,o=k=>({n:PROP[k].n,e:`+${k} ${BE[k]} $-${PROP[k].$}`,r:pick(s,['Hammer, hammer, done. She only builds fast.','It’s up! It’s a bit crooked. That’s style.','Everybody came to look. Everybody had advice.','Finished before the tea was.'])});
 return{k:'S',id:'build',who:'eng',say:b?'I have plans! Two of them. Which one shall I build?':'I have a plan! Shall I build it?',L:o(a),R:b?o(b):{n:'Keep the coins',e:'*coins g1',r:'She rolled up the plan very, very slowly.'},hint:0}};
const PIE=[['s','the harbor'],['m','the band'],['f','the kitchen'],['p','the garden'],['k','the workshop'],['q','the lighthouse'],['d','the ducks'],['j','the children']];
/* a line-up: somebody did it, three saw something */
const DID=['ate the last cake','rang the bell at three in the morning','drew a face on the lighthouse','let all the ducks into the bank','put soup in the fountain','took one shoe from everybody'];
const marks=f=>{const [b,h,t,fc,c,p]=f.look.split(' ');return{hat:t!=='0'&&t!=='D'?1:0,glass:/[gwE]/.test(fc)||t==='E'?1:0,beard:/[bBm]/.test(fc)?1:0,tall:b[0]==='t'?1:0,small:/[cs]/.test(b[0])?1:0,round:b[0]==='r'?1:0,stripes:c[0]==='1'?1:0,dress:c[0]==='4'||c[0]==='8'?1:0,apron:c[0]==='5'?1:0}},/* things that can be seen two ways are never a clue */dim=(f,k)=>{const [,,t,fc,c]=f.look.split(' ');return k==='hat'?/[E9D]/.test(t):k==='glass'?t==='E'||/[wp]/.test(fc):k==='apron'||k==='stripes'?/[29]/.test(c[0]):k==='small'||k==='tall'?f.look[0]==='s':false};
const SAW={hat:['A hat!','No hat!'],glass:['Glasses!','No glasses!'],beard:['A hairy face!','A bare chin!'],tall:['Very tall!','Not tall!'],small:['Small!','Not small!'],round:['Round as a bun!','Not round!'],stripes:['Stripes!','No stripes!'],dress:['No legs at all, just cloth!','I saw two legs!'],apron:['An apron!','No apron!']};
const crime=s=>{const F=folk(s).filter(f=>!s.gone[f.i]&&f.k!=='guard');for(let z=0;z<300;z++){const L=[];while(L.length<5){const f=pick(s,F);if(!L.includes(f))L.push(f)}const g=L[rnd(s)*5|0],m=marks(g),ks=Object.keys(SAW);let left=L.slice(),cl=[];for(let t=0;t<40&&left.length>1&&cl.length<3;t++){const k=pick(s,ks);if(cl.some(c=>c[0]===k)||L.some(f=>dim(f,k)))continue;const n=left.filter(f=>marks(f)[k]===m[k]);if(n.length<left.length&&(n.length>1||cl.length===2)){left=n;cl.push([k,m[k]])}}if(left.length===1&&cl.length===3){const w=F.filter(f=>!L.includes(f)),seen=[];while(seen.length<3){const f=pick(s,w);if(!seen.includes(f))seen.push(f)}return{k:'W',who:'guard',did:pick(s,DID),line:L.map(f=>f.i),guilty:g.i,saw:cl.map((c,i)=>({who:seen[i].i,t:'“'+SAW[c[0]][c[1]?0:1]+'”'}))}}}return null};
const FLOAT=[['d','Ducks'],['m','Tubas'],['q','Sleepers'],['f','A cake'],['g','Gold'],['s','Big fish'],['p','Plants'],['j','Clowns'],['k','Clocks'],['r','Rules']];
const affair=(s,c)=>{const sh=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(s)*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
 if(c==='P'){const t=sh(PIE).slice(0,3),w=[1,1,1].map(()=>.6+rnd(s)*1.3),q=w[0]+w[1]+w[2];return{k:'P',who:'bank',t,w:w.map(x=>x/q)}}
 if(c==='W')return crime(s);if(c==='T')return{k:'T',who:'light',n:5+Math.min(3,s.term)};if(c==='H')return{k:'H',who:'queen',min:.3+rnd(s)*.45,good:pick(s,['fish','cheese','hatpic','cake'])};
 if(c==='F')return{k:'F',who:'magic',t:sh(FLOAT).slice(0,5)};if(c==='G')return{k:'G',who:'poet',seed:rnd(s)*1e6|0,n:8+s.term};if(c==='V')return{k:'V',who:'judge'}};
/* the next thing on the desk */
const next=s=>{const P=PLAN[s.term];s.heard.fill(0);for(let guard=0;guard<30;guard++){s.at++;const c=P[s.at];if(!c){s.at=P.length-1;s.now=affair(s,'V');break}
 if(c==='S'){let q=null;const due=s.later.findIndex(l=>l[1]<=s.n);if(due>=0){const id=s.later.splice(due,1)[0][0];if(!SIT[id].when.some(w=>w[0]==='+'&&!(w.slice(1)in s.props)))q=ask(s,id)}
  if(!q&&!s.gen&&!s.term&&s.seen.length<FIRST.length&&s.at<4)q=ask(s,FIRST[s.at]);if(!q&&s.term&&rnd(s)<.2)q=feud(s);
  if(!q){let L=SK.filter(k=>!s.seen.includes(k)&&(FIRST.includes(k)&&s.gen?true:fits(s,SIT[k])));L=L.filter(k=>{const w=SIT[k].who;return!(w in WHO)||!s.gone[WHO[w]]});if(L.length){const last=s.last,M=L.filter(k=>SIT[k].who!==last),laws=M.filter(k=>SIT[k].L.e[0]==='+'||SIT[k].R.e[0]==='+');q=ask(s,pick(s,laws.length&&rnd(s)<.55?laws:M.length?M:L))}else q=feud(s)}
  if(!q){s.seen=s.seen.filter(k=>FIRST.includes(k));continue}if(!q.id.startsWith('feud'))s.seen.push(q.id);if(!can(s,q.L)&&!can(s,q.R))continue;s.now=q;break}
 if(c==='K'){s.now=ask(s,'king'+(s.term+1));if(CARD[s.term+1])s.now.card=s.term+1;break}
 if(c==='B'){const q=shop(s);if(!q)continue;s.now=q;break}
 const q=affair(s,c);if(q){s.now=q;break}}
 s.last=s.now.who;s.think=[];if(s.now.k==='S'||s.now.k==='F'){const F=folk(s).filter(f=>!s.gone[f.i]&&f.k!==s.now.who&&f.lv>0&&f.lv<3||f.lv===3&&!s.gone[f.i]&&f.k!==s.now.who),a=pick(s,F),b=pick(s,F);s.think=[a.i];if(s.now.hint)s.think=[WHO[s.now.hint[0]]];if(b.i!==s.think[0]&&s.term)s.think.push(b.i)}return s.now};
const sum=(s,e,who)=>{const d=feel(s,e,who);let up=0,down=0;d.forEach((x,i)=>{if(s.gone[i])return;if(x>.2)up++;if(x<-.2)down++});return{up,down,d}};
/* what somebody says when you tap them. From then on you know them, and they show what they think while you lean */
const worst=(s,i)=>folk(s)[i].no;
const HATE={d:'Animals everywhere! I found one in my tea.',m:'So much NOISE. I hear it with my feet.',q:'It’s so quiet now. I can hear my knees.',f:'Food, food, food. Does nobody think of anything else?',g:'It’s all about money here lately.',s:'The sea is in everything. Even my bread.',p:'Green stuff, all over. It touched me.',j:'Everybody is being so FUNNY. I’m tired.',k:'Machines! One of them looked at me.',r:'Rules, rules. I need a permit for my own nose.'};
const WANT={d:'more animals',m:'a bit of music',q:'some peace and quiet',f:'something good to eat',g:'a fuller money box',s:'more sea in my life',p:'something green',j:'a good laugh',k:'something with wheels in it',r:'proper rules'};
const talk=(s,i)=>{const f=folk(s)[i],n=s.now,first=!s.known[i];s.known[i]=1;peace(s);const once=!s.heard[i];if(once){s.heard[i]=1;s.mood[i]=Math.min(3,s.mood[i]+.14)}
 if(s.pack[i]){s.pack[i]=0;s.mood[i]=-.35;return{t:'I was leaving. But nobody ever asked me why! '+HATE[f.no]+' ... All right. I’ll unpack one sock.',k:'stay',first}}
 const th=s.think.indexOf(i);if(th>=0&&n){s.think.splice(th,1);if(n.k==='S'){if(n.hint&&WHO[n.hint[0]]===i)return{t:say(s,n.hint[1]),k:'tip',first};const a=sum(s,n.L.e,n.who),b=sum(s,n.R.e,n.who),A=a.up-a.down*1.2,B=b.up-b.down*1.2,w=A>=B?n.L:n.R,l=A>=B?n.R:n.L,W=A>=B?a:b,X=A>=B?b:a;return{t:Math.abs(A-B)<2?'It’s all the same to most of us. Pick the one that makes you laugh.':X.down>=5&&X.down>W.down?`I asked around. “${l.n}” would make ${X.down} of us grumpy.`:`I asked around. “${w.n}”: ${W.up} of us would love that.`,k:'tip',first,side:A>=B?0:1}}
  if(n.k==='F'){const q=n.t.map((x,j)=>[j,sum(s,x[0]+'2','').up-sum(s,x[0]+'2','').down]).sort((a,b)=>b[1]-a[1])[0];return{t:`For the parade? “${n.t[q[0]][1]}”. Trust me.`,k:'tip',first}}}
 if(s.mood[i]<-.7)return{t:HATE[f.no],k:'mad',first};const r=(s.n+i*3)%4;if(first||r===0)return{t:f.say[0],k:'say',first};if(r===1)return{t:f.say[1],k:'say',first};if(r===2)return{t:'What I’d like? '+WANT[f.like[(s.n>>1)%2]].replace(/^./,c=>c.toUpperCase())+'.',k:'want',first};return s.made[i]?{t:f.say[1],k:'say',first}:{t:folk(s)[WHO[f.gr]].n+'! '+f.why,k:'grudge',first}};
const stampIt=(s,k,o)=>{const isNew=!s.album[k];s.album[k]=(s.album[k]||0)+1;s.dry++;let mis=false;if(rnd(s)<1/SKEW||s.dry>=SURE){mis=true;s.dry=0;s.mis[k]=1}o.stamp={k,isNew,mis}};
const settle=(s,o)=>{for(let i=0;i<41;i++){if(s.gone[i])continue;if(o.d&&o.d[i])s.mood[i]=cl(s.mood[i]+o.d[i],-3,3);s.mood[i]+=(-.2-s.term*.07-s.mood[i])*.06;if(s.pack[i]){if(--s.pack[i]<=0){s.pack[i]=0;s.gone[i]=1;(o.left=o.left||[]).push(i)}}else if(s.mood[i]<-1.8&&s.n>4&&s.pack.filter(Boolean).length<3){s.pack[i]=4;(o.packs=o.packs||[]).push(i)}}};
const pay=s=>{let n=0;if(s.n%3===0){n=1+Math.floor(s.built*.7);s.coins+=n}return n};
/* the decision: 0 left, 1 right */
const choose=(s,side)=>{const q=s.now;if(!q||q.k!=='S')return null;const made=peace(s),o=side?q.R:q.L;if(!can(s,o))return null;const R={side,t:o.r,d:feel(s,o.e,q.who),add:null,gone:[],who:q.who,pic:picOf(o),o};s.n++;
 for(const t of o.e.split(' ')){const k=t.slice(1);if(t[0]==='+'&&k in PROP){s.props[k]=s.n;R.add=k;if(PROP[k].t==='b')s.built++}else if(t[0]==='-'&&k in PROP){delete s.props[k];R.gone.push(k)}else if(t[0]==='$'){s.coins=Math.max(0,s.coins+ +k);R.coins=+k}else if(t[0]==='>'){const [id,n]=k.split(':');s.later.push([id,s.n+ +n])}else if(t[0]==='#')s.flags[k]=1;else if(/^pop\d/.test(t)){s.extra+=+t[3];R.pop=+t[3]}}
 if(made&&side===1){s.made[WHO[q.who]]=1;R.peace=1}
 if(R.add)stampIt(s,R.add,R);R.pay=pay(s);settle(s,R);s.now=null;return R};
/* how an affair of state went, 0 to 1 (or what was picked) */
const finish=(s,v)=>{const q=s.now,R={k:q.k,d:Array(41).fill(0)},all=x=>{for(let i=0;i<41;i++)R.d[i]+=x};s.n++;
 if(q.k==='P'){const [a,b]=v,g=[a,b-a,1-b];R.each=g.map((x,i)=>Math.abs(x-q.w[i]));q.t.forEach((t,i)=>{const e=R.each[i],z=cl(1.1-e*9,-1,1.1),d=feel(s,t[0]+'1','');for(let j=0;j<41;j++)if(folk(s)[j].like.includes(t[0]))R.d[j]+=z});const e=R.each[0]+R.each[1]+R.each[2];R.score=cl(1-e*2.2,0,1);all(R.score*.2);R.coins=Math.round(R.score*5);s.coins+=R.coins}
 if(q.k==='W'){R.right=v===q.guilty;R.score=R.right?1:0;R.d[v]-=R.right?.4:1.4;R.d[WHO.guard]+=R.right?1:.2;all(R.right?.2:-.05);if(R.right){R.coins=6;s.coins+=6}}
 if(q.k==='T'){R.score=v/q.n;all(R.score*.45-.15);R.coins=v;s.coins+=v;if(v===q.n&&!('chest'in s.props)){s.props.chest=s.n;R.add='chest';stampIt(s,'chest',R)}}
 if(q.k==='H'){R.score=v<0?0:cl(1-(v-q.min)*1.5,0,1);/* exactly the number she was shown */R.coins=v<0?1:Math.round(4+(1-v)*9);s.coins+=R.coins;const d=feel(s,'g1 s1','');for(let i=0;i<41;i++)R.d[i]+=v<0?-.05:Math.max(0,d[i])*R.score}
 if(q.k==='F'){let d=Array(41).fill(0);v.forEach(i=>{const f=feel(s,q.t[i][0]+'2','');d=d.map((x,j)=>x+f[j]*.7)});R.d=d;R.score=cl(d.filter(x=>x>.2).length/26,0,1);all(.15)}
 if(q.k==='G'){R.score=v;all((v-.35)*.75)}
 R.pay=pay(s);settle(s,R);s.now=null;return R};
/* the vote. A wave from you wins over the ones who aren't sure */
const sure=(s,i)=>s.mood[i]>.55?1:s.mood[i]<-.35?-1:0;
const vote=(s,waved)=>{const y=[],F=folk(s);for(let i=0;i<41;i++){if(s.gone[i]){y.push(-1);continue}const m=s.mood[i]+(waved[i]?.5:0)+(rnd(s)-.5)*.3;y.push(m>.17?1:0)}const n=y.filter(x=>x===1).length,all=y.filter(x=>x>=0).length,win=n*2>all,R={k:'V',y,n,all,win};s.votes.push(n);if(win)s.wins++;s.coins+=R.coins=4+Math.round(n/5);s.now=null;s.done=R;return R};
const newTerm=s=>{s.term++;s.at=-1;s.done=null;const back=[];for(let i=0;i<41;i++){s.pack[i]=0;if(s.gone[i]){s.gone[i]=0;s.mood[i]=.3;back.push(i)}s.mood[i]=s.mood[i]*.5+.02}return back};
const TITLE=['Acting king','President','Grand President','Very Grand President','President of All the Rocks','Your Extreme Presidency','The One and a Half'];
/* the end: he is back. Everybody says where they would like you */
const ENDS={you:['You stay','“I only came to bring the milk,” said the king. “You’re much better at this.” He drives the milk cart now. He is on time every day, and nobody knows how.'],king:['The king is back','They gave him his chair, and they gave you the best view: the lighthouse, with a bed, a kettle and forty-one people who come up to ask what you think. The king asks most.'],both:['Half and half','He is king until four o’clock and you after four. It’s a small country, so you wave when you pass each other. Nobody has ever had two of anything before.'],ducks:['The ducks have it','While everybody was counting, six ducks sat down on the throne. Nobody had the heart to move them. You and the king share the bench, and the milk.']};
const ending=s=>{const y=s.mood.map((m,i)=>s.gone[i]?-1:m+(s.known[i]?.12:0)>.2?1:0),n=y.filter(x=>x===1).length,e=n>=27?'you':n<=17?'king':s.flags.seat?'ducks':'both';s.fin=1;s.ends[e]=1;s.best=Math.max(s.best,n);return{y,n,e}};
/* a save that comes back from anywhere: every number is looked at */
const mend=o=>{if(!o||o.v!==1||!Array.isArray(o.mood)||o.mood.length!==41)return null;const b=fresh(1),s={...b,...o},num=(v,a,z,d)=>typeof v==='number'&&isFinite(v)?cl(v,a,z):d;s.gen=num(s.gen,0,999,0)|0;s.term=num(s.term,0,TERMS-1,0)|0;s.r=num(s.r,-2147483648,4294967295,1)|0;s.at=num(s.at,-1,20,-1)|0;s.coins=num(s.coins,0,9999,8)|0;s.n=num(s.n,0,1e6,0)|0;s.extra=num(s.extra,0,40,0)|0;s.dry=num(s.dry,0,SURE,0)|0;s.wins=num(s.wins,0,TERMS,0)|0;s.built=num(s.built,0,12,0)|0;s.best=num(s.best,0,41,0)|0;s.tut=num(s.tut,0,1e9,0)|0;s.fin=num(s.fin,0,2,0)|0;
 for(const k of ['mood','known','gone','pack','heard','made']){if(!Array.isArray(s[k])||s[k].length!==41)s[k]=b[k];s[k]=s[k].map((v,i)=>k==='mood'?num(v,-3,3,.2):num(v,0,9,0)|0)}
 for(const k of ['props','flags','album','mis','ends']){const q=s[k]&&typeof s[k]==='object'&&!Array.isArray(s[k])?s[k]:{};s[k]={};for(const j in q)if((k==='flags'?/^\w{1,12}$/.test(j):k==='ends'?j in ENDS:j in PROP)&&q[j])s[k][j]=num(q[j],0,1e6,1)}
 s.seen=(Array.isArray(s.seen)?s.seen:[]).filter(k=>k in SIT);s.later=(Array.isArray(s.later)?s.later:[]).filter(l=>Array.isArray(l)&&l[0]in SIT&&isFinite(l[1]));s.feuds=(Array.isArray(s.feuds)?s.feuds:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<41);s.votes=(Array.isArray(s.votes)?s.votes:[]).filter(isFinite).slice(0,9);s.think=(Array.isArray(s.think)?s.think:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<41);
 const q=s.now;if(q){let ok=false;try{ok=q.k==='S'?(SIT[q.id]||/^(build|feud\d+)$/.test(q.id))&&(q.who in WHO||q.who==='ghost')&&typeof q.say==='string'&&(can(s,q.L)||can(s,q.R))&&[q.L,q.R].every(o=>o&&typeof o.n==='string'&&typeof o.e==='string'&&typeof o.r==='string'&&(o.e[0]==='*'||picOf(o)in PROP)):q.k==='P'?q.t.length===3&&q.w.every(isFinite):q.k==='W'?q.line.length===5&&q.line.every(i=>Number.isInteger(i)&&i>=0&&i<41)&&q.saw.length===3&&q.saw.every(w=>Number.isInteger(w.who)&&w.who>=0&&w.who<41):q.k==='F'?q.t.length===5&&q.t.every(t=>t[0]in TOP):q.k==='T'?q.n>0&&q.n<20:q.k==='H'?isFinite(q.min):q.k==='G'?q.n>0&&q.n<30:q.k==='V'}catch{}if(!ok){s.now=null;s.at=Math.max(-1,s.at-1)}}
 if(s.done&&!(Array.isArray(s.done.y)&&s.done.y.length===41&&isFinite(s.done.n)))s.done=null;return s};
/* END SIM */
/* ---------- drawing: two inks and paper, like a stamp. Every picture is a short list of shapes: ink, shape, numbers
   inks: 0 paper  1 dark ink  2 bright ink  a b c dark lines, thin to dense  r s bright lines  5 skin
   shapes: o circle or oval, r box, p path, l line only, w paper-colored line, @ another picture inside this one */
const TAU=Math.PI*2,sin=Math.sin,cos=Math.cos,abs=Math.abs,min=Math.min,max=Math.max;
const INKS=[['#1f5748','#d4472c','#f7edd8'],['#2a4a87','#dd7420','#f8f0df'],['#5a2d5c','#c98f14','#f5ead9'],['#28505f','#b8324a','#f1efe6'],['#5b3a22','#178a84','#f7ecd5'],['#28305c','#bf5b1e','#f8efd8']];
let A,B,P,BT,g,SK5='#fff',HS=1;const canv=(w,h)=>{const c=document.createElement('canvas');c.width=max(1,Math.ceil(w));c.height=max(1,Math.ceil(h));return c};
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
/* the bright ink, dark enough to read or to be written on */
const lum=c=>[1,3,5].reduce((s,i,k)=>{const v=parseInt(c.slice(i,i+2),16)/255;return s+[.2126,.7152,.0722][k]*(v<.04045?v/12.92:((v+.055)/1.055)**2.4)},0),contrast=(a,b)=>{const x=lum(a)+.05,y=lum(b)+.05;return x>y?x/y:y/x};
const PAT={};let patFor='';
const setInk=n=>{[A,B,P]=INKS[(n%6+6)%6];BT=B;while(contrast(BT,P)<4.2)BT=mix(BT,'#000000',.05);patFor='';for(const k in PAT)delete PAT[k]};
const night=on=>{if(on){const a=A;A=P;P=mix(a,'#000000',.35);B=mix(B,A,.25)}for(const k in PAT)delete PAT[k]};
/* the engraver's lines. They keep their width however large the picture is */
const HATCH={a:[7,.9,0,0],b:[4.4,1.1,0,0],c:[4.6,1.1,0,1],r:[6,1,1,0],s:[4,1.3,1,0],d:[9,.8,0,0]};
const DPR=()=>Q;let Q=1;
const pat=k=>{const id=k+Q;if(PAT[id])return PAT[id];const [z,w,ink,x]=HATCH[k],n=8,c=canv(z*n*Q/2,z*n*Q/2),q=c.getContext('2d'),N=c.width;q.fillStyle=P;q.fillRect(0,0,N,N);q.strokeStyle=ink?B:A;q.lineWidth=w*Q*.62;const st=N/n;for(let i=-n;i<=n*2;i++){q.beginPath();q.moveTo(i*st,-1);q.lineTo(i*st+N+1,N);q.stroke();if(x){q.beginPath();q.moveTo(i*st,N+1);q.lineTo(i*st+N+1,0);q.stroke()}}return PAT[id]=[g.createPattern(c,'repeat'),N]};
const M1=()=>new DOMMatrix();
const ink=k=>{if(k==='0')return P;if(k==='1')return A;if(k==='2')return B;if(k==='6')return BT;if(k==='5')return SK5;const p=pat(k)[0],m=g.getTransform();const s=Math.hypot(m.a,m.b)||1;p.setTransform(M1().scale(1/s));return p};
const P2=new Map(),path=d=>{let p=P2.get(d);if(!p)P2.set(d,p=new Path2D(d));return p};
const cut=new Map();const parse=s=>{let a=cut.get(s);if(!a){a=s.split('|').map(t=>{const k=t[0],h=t[1],r=t.slice(2).trim();return h==='p'||h==='l'||h==='w'?[k,h,r]:h==='@'?[k,h,r.split(' ')]:[k,h,r.split(/[ ,]+/).map(Number)]});cut.set(s,a)}return a};
const at=(x,y,k,f,r=0,kx=1)=>{g.save();g.translate(x,y);if(r)g.rotate(r);g.scale(k*kx,k);f();g.restore()};
const LW=1.15;const D=(s,lw=LW)=>{g.lineJoin=g.lineCap='round';for(const [k,h,v] of parse(s)){if(h==='@'){at(+v[1]||0,+v[2]||0,abs(+v[3]||1),()=>D(ART[v[0]],lw/abs(+v[3]||1)),+v[4]||0,(+v[3]||1)<0?-1:1);continue}g.lineWidth=lw;g.strokeStyle=k==='2'&&h==='l'?B:h==='w'?P:A;
  if(h==='l'||h==='w'){g.stroke(path(v));continue}if(h==='p'){const p=path(v);g.fillStyle=ink(k);g.fill(p);g.stroke(p);continue}g.beginPath();if(h==='o')g.ellipse(v[0],v[1],v[2],v[3]||v[2],0,0,TAU);else if(v[4]&&g.roundRect)g.roundRect(v[0],v[1],v[2],v[3],v[4]);else g.rect(v[0],v[1],v[2],v[3]);if(k!=='-'){g.fillStyle=ink(k);g.fill()}g.stroke()}};
const ART={};
`duck|0p M-9-3C-12-8-7-11-2-9C2-8 3-10 3-13A4.500 4.5 0 1 1 9-9C10-4 6 0 0 0C-5 0-8-1-9-3Z|ap M-6-6C-3-8 1-7 2-4C-1-2-4-3-6-6Z|2p M11-14L16-12L11-11Z|1o 8 -14 .7|2l M-2 0V3M2 0V3
duckvote|bp M-14 0V-13H-1V0Z|0r -15 -15 15 3|1r -10 -14.5 5 1|0p M-10-22L-5-23L-4-15L-9-15Z|2l M-8-19l1 2l2-3|0@ duck 7 0 .8|0@ duck 20 1 .7|0@ duck 32 0 .62
duckhat|0@ duck -14 0 .9|1p M-11-16h9v-8h-7v8Z|0@ duck 6 1 .8|2p M9-14L13-24L18-14Z|0@ duck 22 0 .7|ap M24-12c0-6 8-6 8 0h2h-12Z
hats|2r -12 -8 24 3 1|bp M-8-8V-26H8V-8Z|2r -8 -13 16 3
back|1l M8-4H-12M-7-9L-12-4L-7 1|0@ boot 4 -10 .8
nap|0r -16 -9 32 6 2|ap M-5-9H16V-4H-5Z|5o -10 -12 4.5|1l M-13-12h3|2l M-3-18h5l-5 6h5M6-27h6l-6 7h6
moust|1p M0-14C-4-19-9-17-10-12C-14-10-17-12-18-15C-19-7-6-4 0-11C6-4 19-7 18-15C17-12 14-10 10-12C9-17 4-19 0-14Z
whisper|0o 0 -16 12|1o -4 -19 1.2|1o 4 -19 1.2|5p M-2 0V-13a2 2 0 0 1 4 0V0Z|2l M-16-26l-4-3M16-26l4-3
sing|2o -8 -5 4 3|2o 7 -8 4 3|1l M-4-5V-24L11-27V-8|1p M-4-24L11-27V-22L-4-19Z
umb|2p M-16-15C-14-30 14-30 16-15C12-18 8-18 5-15C3-18-3-18-5-15C-8-18-12-18-16-15Z|1l M0-28V-31M0-16V-2C0 2 6 2 6-2
goat|0p M-11-12C-6-16 4-15 8-13L10-20C10-25 18-26 19-20L22-16L18-13L14-14C13-6 10-5 9-5V0H6V-5H-6V0H-9V-6C-12-7-12-10-11-12Z|1l M12-24C9-31 4-30 3-27M15-25C14-32 9-33 7-31|ap M-9-12C-4-15 4-14 7-12C3-8-6-8-9-12Z|1o 16 -20 .8|1l M18-13l-1 5
goatmin|bp M-14 6V0H22V6Z|0@ goat 0 0 1|2p M10-13L13-6L16-13Z|2o 12 -5 2.5
shoes|cp M-16 0C-14-10-4-12 0-15C6-12 14-9 17 0Z|0@ boot -9 -4 .5|0@ boot 2 -8 .55 -.4|2@ boot 8 -2 .5|0@ boot -2 0 .5
sock|1l M0 0V-32|2p M1-31H10V-19C16-18 19-15 17-12C12-10 2-11 1-17Z|0r 1 -31 9 3|1l M12-18c-2 1-3 3-2 6
tree|bp M-3 0C-1-8-3-12-4-16H4C3-10 2-6 4 0Z|ao 0 -25 13 11|ao -8 -19 7|ao 8 -19 8|1l M-6-26c2-3 5-3 7-1M4-30c3 0 4 2 4 4
ear|0@ tree 0 0 1.15|5p M-3-16c-6-1-6-10 1-10c6 0 6 6 2 8c-1 2-1 3-3 2Z|1l M-2-23c3-1 3 2 1 3|2o 9 -26 1.5|2o 13 -23 1.5
doors|1r -11 -27 22 27 2|2r -8 -24 16 24 1|0o 5 -11 1.5|sr -5 -21 10 7 1
moon|0p M4-34A15 15 0 1 0 14-10A12 12 0 0 1 4-34Z|1l M-2-26V-44|2p M-2-44L9-41L-2-37Z
slide|1l M-13 0V-29M-7 0V-29M-13-22h6M-13-15h6M-13-8h6|2p M-7-29C2-28 4-8 18-3V0C0-1-2-20-7-25Z
disco|0o 0 -15 12|1l M0-27V-34M-12-15H12M-10-21H10M-10-9H10M0-27C-7-20-7-9 0-3M0-27C7-20 7-9 0-3|2l M-15-26l-5-4M15-26l5-4M-16-6l-5 2M16-6l5 2
kite|2p M0-14L8-3L0 12L-8-3Z|0p M0-14L8-3H0Z|0p M0 12L-8-3H0Z|1l M0 12c-4 5 4 7 0 12c-3 4 2 5 0 8
kites|0@ kite -9 -22 .8 .3|0@ kite 10 -28 .6 -.3
souphour|1l M-13 0l-3 4M13 0l3 4|bp M-17-14H17C17 2-17 2-17-14Z|0r -19 -17 38 4 2|2l M-7-21c-3-4 3-5 0-9M1-21c-3-4 3-5 0-9M9-21c-3-4 3-5 0-9
cat|1p M-7 0C-10-8-6-14-2-14L-2-21L1-18H5L8-21V-14C10-8 8-3 8 0Z|1l M-7-2c-8 0-8-9-4-10|0o 1 -14.5 .9|0o 5 -14.5 .9
catcop|0@ cat -2 0 1.3|2p M-6-26C-4-32 8-32 10-26L13-24H-6Z|0o 2 -28 1.5|0p M2-9l1 2h2l-1.5 1.500l.5 2l-2-1l-2 1l.5-2L-1-7h2Z
bird|0p M-9-4C-6-9 0-8 3-9C5-13 10-12 10-8L13-7L10-6C9-1 0 1-9-4Z|bp M-4-6C0-7 4-5 3-3C0-2-3-3-4-6Z|1o 8 -9 .6
pigeon|0@ bird 0 -16 1.3|0r 14 -26 11 8|2l M14-26l5.500 4l5.500-4
statue|br -9 -8 18 8|0r -11 -10 22 3|0p M-5-10L-7-22C-14-24-12-32-7-30L-3-28H3L7-30C12-32 14-24 7-22L5-10Z|0o 0 -33 4.5|2p M-4-37l1-5l3 3l3-3l1 5Z
nobody|1l M-9 0V-12H9V0M-9-12V-26H-7V-12|ar -9 -13 18 3|2r -9 -34 20 2.5|2p M-5-34V-43H7V-34Z
snail|0p M-14 0C-14-4-8-5-4-4H10C12-10 12-14 14-16C19-16 18-3 13 0Z|so -1 -10 9|1l M-1-10c3 0 3-5-1-5c-6 0-6 9 1 9M14-16l-1-6M16-16l3-5
balloon|2o -5 -25 7 9|0o 7 -28 6 8|1l M-5-16C-5-8 0-6 0 0M7-20C7-10 1-8 0 0|wl M-8-28c0-2 1-3 2-3
laundry|1l M-20-26C-8-20 8-20 20-26|0p M-15-24l8 2l-1 10h-8Z|2p M-4-21h9l1 8h-4l-1-3l-1 3h-4Z|ap M9-22l7-2l2 12l-7 1Z
four|br -7 -26 14 26|0p M-9-26L0-34L9-26Z|0o 0 -18 6|1l M0-18V-22.500M0-18L3-15.5|2o 0 -18 1
bedtime|0r -17 -12 34 7 2|sr -7 -12 24 8 2|1l M-17-18V0M17-14V0|5o -12 -15 4|1p M-16-17C-14-24-8-24-3-19L-8-17Z|0o -3 -19 1.5
queue|1l M-17 0V-14M17 0V-14|2l M-17-12C-8-5 8-5 17-12|1o -17 -15 2|1o 17 -15 2|0r -8 -29 16 11 1|1l M-4-23h7M1-26l3 3l-3 3
pie|0p M-17-6H17L13 0H-13Z|sp M-17-6C-15-18 15-18 17-6Z|1l M-8-9l2-4M0-10v-4M8-9l-2-4|0@ leaf 0 -16 .8
leaf|ap M0 0C-9-4-8-13 0-17C8-13 9-4 0 0Z|1l M0 0V-13
echo|bp M12 0L9-30H22V0Z|1l M-14-12c3-4 3-7 0-11M-8-9c5-6 5-11 0-17M-2-6c7-8 7-15 0-23|2o -17 -17 2
gulls|0@ bird -4 -2 1.2|2p M10-1l2-10h8l-1 10Z|0r 12 -16 1.8 6|0r 15 -18 1.8 8|0r 18 -15 1.8 5
windmill|0p M-9 0L-6-26H6L9 0Z|2p M-7-26C-6-34 6-34 7-26Z|1r -2.5 -8 5 8|ar -2 -19 4 5
bath|0r -17 -17 34 17|2p M-20-17C-14-26 14-26 20-17Z|1r -4 -9 8 9 3|ao -11 -9 3|ao 11 -9 3|1l M-9-27c-2-3 2-4 0-7M0-29c-2-3 2-4 0-7M9-27c-2-3 2-4 0-7
library|0r -14 -18 28 18|bp M-17-18L0-28L17-18Z|1l M-10-18V0M-5-18V0M5-18V0M10-18V0|2r -3 -10 6 10|0o 0 -22 2
bridge|br -20 -13 46 4|1l M-14-9V4M-2-9V4M10-9V4M22-9V4|1l M-20-20H26M-20-20V-13M-8-20V-13M4-20V-13M16-20V-13M26-20V-13|2p M26-20V-30L18-27L26-24
school|0r -16 -18 32 18|2p M-18-18L0-28L18-18Z|0r -4 -36 8 10|1p M-6-36L0-42L6-36Z|2o 0 -30 2.5|ar -12 -13 7 6|ar 5 -13 7 6|1r -3 -9 6 9
theater|0r -18 -20 36 20|sp M-18-20H18V-14C12-8 10-14 6-14C2-8-2-8-6-14C-10-14-12-8-18-14Z|1r -14 -3 28 3|0o -4 -27 4|1o 4 -26 4|1l M-6-27.500h.5M-3-27.500h.5
fountain|ap M-16-5H16L13 0H-13Z|0r -2 -18 4 13|ap M-8-17H8L6-13H-6Z|2l M0-18V-27M0-26c-4-3-8 0-9 7M0-26c4-3 8 0 9 7
observ|0r -11 -15 22 15|bp M-12-15C-12-32 12-32 12-15Z|0p M-1-30L14-37L16-32L3-24Z|1r -3 -8 6 8|2p M-13-35l1.500 3l3 .5l-2.5 2l1 3l-3-1.500l-3 1.500l1-3l-2.5-2l3-.5Z
green|0p M-15 0V-14C-15-28 15-28 15-14V0Z|1l M-15-12H15M-7 0V-23M7 0V-23M0 0V-25|2o -10 -5 3|ap M-3 0c-4-8 2-9 3-13c3 5 5 6 2 13Z|2o 10 -6 2.5
oven|bp M-16 0V-12C-16-26 16-26 16-12V0Z|0p M-8 0V-8C-8-15 8-15 8-8V0Z|2p M-5 0C-6-6-1-6 0-11C2-6 6-6 5 0Z|br 7 -32 6 11
cable|1l M-20-34L22-22|2r -10 -20 20 15 3|0r -7 -17 6 6|0r 1 -17 6 6|1l M0-20V-28M-3-29h6
sub|2p M-18-8C-18-18 14-18 20-8C14 1-18 1-18-8Z|br -5 -23 10 8|1l M2-23V-29H7|0o -8 -9 2.6|0o 0 -9 2.6|0o 8 -9 2.6|1l M-18-13v10
egg|0p M0-34C11-34 15-16 14-11C13 2-13 2-14-11C-15-16-11-34 0-34Z|2o -5 -20 3|2o 6 -12 3.5|2o 3 -26 2|1l M-14-1c4 3 24 3 28 0
chick|0p M-14-8C-16-22-6-20-4-26C-4-38 14-38 14-26C16-10 14 0 0 0C-8 0-13-3-14-8Z|1o 7 -28 1.3|2p M13-28l7 2l-7 3Z|ap M-10-10c4-5 10-4 11 0c-3 5-9 4-11 0Z|1l M3-37c-1-3 1-4 2-5M6-37c1-3 3-3 4-3
hen|0p M-24-18L-28-34C-20-30-14-28-6-28C2-28 2-34 4-42C6-52 20-50 20-40C22-16 18 0 0 0C-14 0-23-6-24-18Z|1o 14 -42 1.5|2p M19-42l9 3l-9 4Z|2p M5-46c-2-6 3-8 4-5c1-5 6-4 5 0c4-2 6 2 4 4Z|2o 20 -33 2.5 4|ap M-16-18c6-6 16-5 18 0c-5 7-15 6-18 0Z|2l M-5 0V4M5 0V4
hole|bp M-17 0C-10-8-6-12-2-12H6C10-9 13-6 18 0Z|1o 1 -9 10 3.5|1l M-3-9V-24M4-9V-24M-3-14h7M-3-19h7|2@ spade 15 0 .8 .3
toast|bp M-17 0C-10-8-6-12-2-12H6C10-9 13-6 18 0Z|1o 1 -9 10 3.5|sp M-6-11V-20C-10-24-4-28 1-27C7-28 12-24 8-20V-11Z|2l M-6-29c-2-3 1-4 0-6M8-30c-2-3 1-4 0-6
ghost|0p M-10 0V-20C-10-36 10-36 10-20V0L6-4L3 0L0-4L-3 0L-6-4Z|1o -3 -22 1.5|1o 4 -22 1.5|1o 1 -16 1.5 2|ro -6 -18 2 1.3|ro 8 -18 2 1.3
whale|bp M-30 0C-30-18-6-22 8-14C16-10 20-10 22-18C16-22 16-28 18-28C22-26 25-26 27-29C30-26 31-20 26-17C26-4 14 0 8 0Z|0p M-30 0C-29-6-20-7-12-6C-4-5 0-2 6 0Z|0o -20 -11 1.6|2l M-14-20V-28M-14-28c-5-3-8-1-8 3M-14-28c5-3 8-1 8 3
ice|0p M-22 0L-15-18L-6-13L0-32L9-20L14-24L24 0Z|ap M0-32L4-10L-4 0H12L9-20Z|0@ peng -11 -16 .7
peng|1p M-6 0C-9-12-6-22 0-22C6-22 9-12 6 0Z|0p M-3-1C-5-9-3-14 0-14C3-14 5-9 3-1Z|0o -2 -17 1.3|0o 2 -17 1.3|2p M-1-15.500h3l-1.5 2Z
rocket|0p M-8-6C-9-24-4-34 0-40C4-34 9-24 8-6Z|2p M-8-14L-15-2L-7-5ZM8-14L15-2L7-5Z|2p M-6-28C-4-34-2-37 0-40C2-37 4-34 6-28Z|bo 0 -20 3.5|1r -4 -6 8 3
piano|1p M-15 0V-22H8C14-22 15-14 15-10V0H12V-8H-12V0Z|0r -13 -13 26 4|1l M-9-13v4M-5-13v4M-1-13v4M3-13v4M7-13v4|2l M-4-27l4-2v6
cannon|bp M-14-14L12-24L15-16L-10-4Z|1o -5 -5 7|0o -5 -5 3|2o 14 -20 1
cheesy|2p M-14-2L14-12V-2ZM-14-2V4H14V-2Z|0o -2 1 2|0o 8 1 1.5|0o 7 -6 1.7
cheese|so 0 -14 17 14|0o -6 -18 3|0o 6 -9 4|0o 6 -20 2|0o -5 -7 2.3
robot|0r -11 -24 22 24 1|1l M-11-16h22|2o -4 -20 1.8|2o 4 -20 1.8|1l M-3-8h6M-11-12l-6 5M11-12l6-5M0-24v-6|2o 0 -31 1.5|bp M-11-24l-3-4h9ZM11-24l3-4h-9Z
circus|0p M-18 0V-12L0-26L18-12V0Z|2p M-10 0L-9-19L0-26V0ZM9-19L10 0H18V-12Z|1l M0-26V-35|2p M0-35l9 3l-9 3Z|1p M-3 0V-7C-2-10 2-10 3-7V0Z
bees|sr -11 -7 22 7|sr -10 -14 20 7|sr -8 -20 16 6|1p M-10-20L0-26L10-20Z|1o 0 -4 2|1o 15 -22 1.5|1o -15 -17 1.5|1o 12 -30 1.5|0o 16 -24 1|0o -14 -19 1
chest|br -14 -11 28 11|2p M-14-13C-13-24 13-24 14-13Z|0r -2 -13 4 5|0o -7 -13 2|0o 6 -13.5 2|0o 0 -15 2
snowman|0o 0 -8 9 8.5|0o 0 -22 6.5|1r -7 -29 14 2|1r -5 -36 10 7|1o -2 -23 .9|1o 2 -23 .9|2p M0-21l7 1l-7 1Z|1l M-8-11l-8-5M8-11l8-5|2l M-5-16c3 2 7 2 10 0
bandst|0r -17 -4 34 4|1l M-14-4V-19M14-4V-19M-5-4V-19M5-4V-19|2p M-18-19L0-31L18-19Z|1o 0 -32 1.5|1l M-14-9H-5M5-9H14
tele|1l M0-14L-7 0M0-14L7 0M0-14V0|bp M-10-14L10-25L13-19L-7-9Z|2p M10-26L15-20
wall|br -20 -7 40 7|1l M-20-3.500H20M-12-7v3.500M0-7v3.500M12-7v3.500M-6-3.500V0M6-3.500V0|2l M14-7V-20|2p M14-20l8 3l-8 3
gate|1l M-10 0V-20M10 0V-20|2r -10 -15 20 11|0l M-10-10H10|1o 6 -10 1|0r -9 -26 18 6
garden|0@ flower -9 0 .8|2@ flower 0 0 1|0@ flower 9 0 .75
flower|1l M0 0V-14M0-5c4 0 5-2 6-4M0-3c-4 0-5-2-6-4|2o -3.5 -17 3|2o 3.5 -17 3|2o 0 -20.5 3|2o 0 -14 3|0o 0 -17 2
mirror|0o 0 -22 10 12|ao 0 -22 7.5 9.5|wl M-4-24l6-6M-3-18l8-8|1l M0-10V0M-7 0H7
door|0p M-13 0V-26C-13-36 13-36 13-26V0Z|1p M-10 0V-25C-10-33 10-33 10-25V0Z|sp M-10 0V-25C-8-30-4-31 0-28V-3Z|2o 18 -4 2.5|1l M-18 0c0-5 2-6 0-10
mole|bp M-15 0C-10-9-5-10 0-10C6-10 11-8 15 0Z|1o 0 -8 8 3|0@ pawn -4 -8 .5|2@ pawn 5 -8 .55
pawn|0o 0 -17 6|0p M-7 0C-7-12 7-12 7 0Z|1o -2 -18 .9|1o 2 -18 .9|2p M-6-20C-4-26 4-26 6-20Z
volcano|bp M-16 0L-6-19H6L16 0Z|2p M-6-19C-3-15-2-19 0-15C2-19 4-14 6-19Z|0o -2 -26 4|0o 4 -31 5|0o -2 -36 3.5
drum|2r -12 -18 24 16 1|0o 0 -18 12 4|1l M-12-14L-4-3L4-14L12-3M-6-28L-1-19M9-29L3-19|1o -6 -28 1.5|1o 9 -29 1.5
cake|0r -14 -11 28 11 2|sp M-14-11H14V-7C10-3 9-8 5-6C2-3 0-8-4-6C-8-2-10-8-14-6Z|0r -9 -20 18 9 1|2o 0 -23 3|1l M0-26l2-3
ball|2o 0 -12 11|0p M0-23A11 11 0 0 1 11-12L0-12ZM0-1A11 11 0 0 1-11-12L0-12Z
medal|2p M-8-32H-1L3-17H-2ZM8-32H1L-3-17H2Z|0o 0 -10 9|so 0 -10 6
boot|0p M-6-14H2V-7C7-6 9-4 9 0H-6Z|1r -6 -1.5 15 1.5|2l M-1-10h3M-1-7h3
bed|0r -17 -11 34 6 2|ap M-4-11H17V-5H-4Z|0r -15 -15 9 5 2|1l M-17-20V0M17-14V0
broom|1l M7-33L-3-13|2p M-6-15L1-11L-3 0C-8 0-12-3-14-6Z|1l M-5-10l-5 7M-2-9l-3 7
mask|0p M-15-25C-8-28-2-27 2-25C3-12-2-6-7-5C-13-8-16-15-15-25Z|1l M-11-19h4M-4-19h3M-10-12c2 3 5 3 7 0|sp M3-22C7-24 12-24 17-21C16-9 12-3 7-1C2-3 0-6 0-8|1l M6-15h3M11-15h3M6-6c1-3 4-3 6 0
horn|2p M-15-17L8-27V-5L-15-13Z|0o 9 -16 3.5 11|1p M-9-13l2 8h4l-1-7Z|1l M15-22l5-3M16-16h6M15-10l5 3
bell|2p M-12-6C-7-11-9-26 0-27C9-26 7-11 12-6Z|1o 0 -4 3|1o 0 -29 2|1l M-16-16c-2-3-2-7 0-10M16-16c2-3 2-7 0-10
book|0p M0-20C-6-25-13-24-17-22V-3C-11-6-5-5 0-1C5-5 11-6 17-3V-22C13-24 6-25 0-20Z|1l M0-20V-1M-13-18c4-1 7 0 9 1M-13-13c4-1 7 0 9 1M4-17c3-1 6-2 9-1|2l M4-12c3-1 6-2 9-1
cone|2p M-6-14H6L0 0Z|0o -4 -18 5|so 4 -18 5|0o 0 -24 5|1l M-4-10l5 5M4-10l-5 5
pot|bp M-15-15H15V-4C15 1-15 1-15-4Z|0r -17 -18 34 4 2|1o 0 -20 2|2l M-6-23c-3-4 3-5 0-9M6-23c-3-4 3-5 0-9
fish|ap M-15-10C-8-20 6-19 10-10C6-1-8 0-15-10ZM10-10L18-17V-3Z|1o -8 -11 1.2|2l M-1-15c3 3 3 7 0 10M4-14c2 3 2 5 0 8
frame|2r -14 -30 28 30 1|0r -10 -26 20 22|5o 0 -17 6|1o -2 -18 .8|1o 2 -18 .8|1p M-8-4C-7-12 7-12 8-4Z|2p M-5-22l1-4l4 2l4-2l1 4Z
box|0p M-14-16L0-20L14-16V0H-14Z|ar -14 -16 28 16|2r -3 -16 6 16|2p M0-18C-8-26-10-18 0-17C10-18 8-26 0-18Z
heart|2p M0 0C-22-14-14-28-6-26C-2-26 0-22 0-20C0-22 2-26 6-26C14-28 22-14 0 0Z|wl M-9-20c0-2 2-3 3-3
snow|0o 0 -10 9|0o 14 -5 5|0o -13 -6 6|1l M0-32v10M-5-29l10 4M5-29l-10 4
piano2|0@ piano 0 -4 1 .35|1l M-20-8h-6M-19-15h-8M-17-22h-7
wave|5p M-5 0V-12L-12-20C-13-23-10-24-8-22L-5-18V-28C-5-31-1-31-1-28V-30C-1-33 3-33 3-30V-27C4-30 7-29 7-26V-22C8-25 11-24 11-21V-10L7 0Z|1l M-1-28V-19M3-28V-19M7-24V-18|2l M-13-30l-4-4M15-28l4-3
boat|1l M0-8V-34|0p M1-33C12-28 14-18 13-12H1Z|2p M-1-28C-8-24-11-17-11-12H-1Z|bp M-18-9H18C15 0 11 1 8 1H-8C-13 1-16-3-18-9Z
chair|1l M-8 0V-30M8 0V-13M-8-13|0r -10 -32 4 20|2r -10 -15 20 4 1|1l M-5-11V0
scissors|0p M-2-14L8-34L10-33L2-13ZM2-14L-8-34L-10-33L-2-13Z|-o -5 -6 5|-o 5 -6 5|2o 0 -14 1.5
drop|ap M0-32C8-20 11-15 11-10C11 3-11 3-11-10C-11-15-8-20 0-32Z|wl M-6-9c0 4 2 6 4 6|2o 12 -26 2|2o -13 -22 1.5
hatpic|2r -16 -7 32 4 2|bp M-10-7V-28H10V-7Z|2r -10 -13 20 4
coins|2o -7 -4 8 4|2o -7 -8 8 4|2o -7 -12 8 4|0o -7 -16 8 4|2o 9 -4 8 4|0o 9 -8 8 4|1l M-9-16h4M7-8h4
wind|1l M-17-12H6c7 0 7-9 1-9c-3 0-4 2-3 4M-12-6H13c6 0 6 8 1 8c-3 0-3-2-3-3|2l M-15-19H-4
clocky|2o 0 -15 13|0o 0 -15 10|1l M0-15V-22M0-15L5-13M-9-4l-3 4M9-4l3 4|1o -8 -28 3.5|1o 8 -28 3.5
lamp|0p M-7-6V-20H7V-6Z|2p M0-8C-5-11-2-15 0-18C2-15 5-11 0-8Z|1p M-9-20L0-28L9-20Z|1r -9 -6 18 4|-o 0 -30 3|2l M-12-14h-5M12-14h5
moonic|0o 0 -16 12|ao -4 -19 3|ao 4 -12 4|2l M-17-28l-3-3M17-28l3-3M0-32v-4
pants|2p M-10-30H10L12-2H3L0-18L-3-2H-12Z|0r -10 -30 20 4|1o 0 -28 .8|0o -6 -12 2|0o 6 -9 2|0o 5 -20 2
tub|1l M-12 0v3M12 0v3|0p M-18-13H18C17 1-17 1-18-13Z|0o -10 -15 5|0o 0 -17 6|0o 10 -15 5|5o -4 -24 5|1o -5 -25 .7|1o -2 -25 .7|2p M10-18l3-6l4 3l-3 5Z
star|2p M0-34L5-22L18-21L8-13L12 0L0-7L-12 0L-8-13L-18-21L-5-22Z|1o -3 -16 1|1o 3 -16 1|1l M-3-12c2 2 4 2 6 0
cabin|1l M-20-30L20-24|2r -12 -22 24 19 3|0r -9 -19 8 8|0r 1 -19 8 8|1l M0-22v-5
hammer|0p M-2-20L3-19L0 0H-5Z|bp M-13-32L10-28V-18L-13-21Z|2l M14-32l4-3M15-24h5
melon|ap M-17-10C-17-22 17-22 17-10C17 2-17 2-17-10Z|1l M-8-19c-4 5-4 13 0 18M0-19V-1M8-19c4 5 4 13 0 18|2p M-3-20c0-5 4-6 6-6
pan|1o -4 -8 14 6|0o -4 -9 11 4.5|2o -4 -10 4 2.5|1p M9-10L22-16L23-13L10-6Z
rope|-o 0 -12 10|-o 0 -12 7|2l M8-6C14-2 18-6 20 0|1l M-7-19l3 3M7-19l-3 3
pond|ao 0 -3 20 5|0@ duck -7 -4 .8|0@ duck 10 -3 .6
boom|2p M0-34L5-24L15-29L12-18L22-13L12-9L14 0L3-4L-4 2L-6-7L-18-7L-10-15L-16-25L-5-22Z|0o 1 -14 5
house|0r -12 -16 24 16|2p M-15-16L0-28L15-16Z|1r -3 -9 6 9|ar -9 -13 5 5|ar 5 -13 5 5
penguins|0@ peng -9 0 1|0@ peng 6 0 .75|0@ peng 16 0 .5
key|-o -8 -15 6|2o -8 -15 2|1l M-2-15H16M16-15v6M10-15v5
rocketgo|0@ rocket 0 -8 .9 .25|2p M-6-8C-8-2-3-2-2 3C0-2 4-2 3-7Z
spade|1l M0-32V-12M-4-32H4|bp M-6-14H6V-5C4-1 2 0 0 2C-2 0-4-1-6-5Z
baby|0p M-9 0C-13-14-7-18 0-18C7-18 13-14 9 0Z|5o 0 -20 8|1l M-4-20h2M2-20h2|2o 0 -16 2.5|1l M-2-28c0-3 4-3 3 0
bag|2r -15 -18 30 18 3|0r -12 -18 3 18|0r 9 -18 3 18|1l M-6-18v-5h12v5
crown|2p M-14-3L-17-24L-8-15L0-28L8-15L17-24L14-3Z|0o 0 -9 2.5|0o -8 -8 1.5|0o 8 -8 1.5
slipper|2p M-16-2C-16-10-8-14-2-13C2-7 10-6 16-6V0H-16Z|1p M-6-13C-2-13 0-11 1-8C4-7 8-6 12-6L2-13Z|0o -13 -10 3.5
note|2o -5 -5 6 4.5|1l M1-6V-30C6-29 11-25 10-18
ladder|1l M-7 0L-4-34M7 0L4-34M-6.5-6h13M-6-13h12M-5.5-20h11M-5-27h10|2o 0 -37 3
letter|0r -15 -21 30 20 1|1l M-15-21L0-9L15-21|2o 0 -9 3.5
brushp|1l M8-32L0-15|2p M-4-16L3-13C2-6-4-1-9-1C-6-6-8-11-4-16Z
milk|0p M-7 0V-19L-4-24V-31H4V-24L7-19V0Z|1l M-7-19H7|2r -5 -34 10 4 1|ap M-7-13H7V0H-7Z
shake|5p M-19-18L-5-20L2-15L-3-9L-19-8Z|5p M19-18L5-20L-4-12L2-8L6-10L19-8Z|1r -22 -20 5 14|2r 17 -20 5 14
sorry|0@ letter 0 0 1|2@ heart 0 -7 .4
no|-o 0 -15 12|2l M-8-23L8-7`.split('\n').forEach(l=>{const i=l.indexOf('|');ART[l.slice(0,i)]=l.slice(i+1).replace(/(\d)00(?=\D|$)/g,'$1')});
/* ---------- the forty-one, drawn from their short list. Feet at 0,0; a normal grown-up is 100 high */
const SKIN=[.07,.2,.36,.55],lookOf=new Map(),parts=l=>{let a=lookOf.get(l);if(!a){const [b,h,t,f,c,p]=l.split(' ');lookOf.set(l,a={b:b[0],sk:+b[1],h:+h[0],hc:h[1],t,f,c:+c[0],cc:c[1],p})}return a};
const TINT={a:'b',b:'s',p:'0'},SOLID={a:'1',b:'2',p:'0'};
const HAIRB=[0,0,'pM-19-80C-22-60-20-52-14-54H14C20-52 22-60 19-80C16-104-16-104-19-80Z','o 0 -101 8','o 0 -86 24 21','pM-18-82C-24-50-20-36-15-34H15C20-36 24-50 18-82C14-104-14-104-18-82Z',0,0,'pM-16-84C-30-86-32-66-27-56C-22-62-18-68-16-74ZM16-84C30-86 32-66 27-56C22-62 18-68 16-74Z','pM-19-76C-24-104 24-104 19-76L14-66H-14Z'];
const HAIRF=[0,'pM-17-80C-20-102 20-102 17-80C12-90 2-92-4-91C-10-90-14-86-17-80Z','pM-18-78C-20-104 20-104 18-78C14-88 6-92 0-92C-8-92-14-88-18-78Z','pM-17-81C-18-101 18-101 17-81C10-92-10-92-17-81Z','pM-17-82C-20-100-8-102 0-98C10-102 20-98 17-82C12-90 6-88 2-91C-4-88-12-90-17-82Z','pM-18-78C-18-104 18-104 18-78C14-84 4-90-3-93C-6-88-14-84-18-78Z','pM-17-80L-20-94L-11-91L-9-103L-1-94L6-104L9-93L19-95L17-80C10-88-10-88-17-80Z','pM-17-74C-22-78-20-86-16-87L-15-76ZM17-74C22-78 20-86 16-87L15-76Z','pM-17-80C-18-101 18-101 17-80C12-88 5-91 0-94C-5-91-12-88-17-80Z','pM-18-76C-21-103 21-103 18-76L14-83L9-77L4-84L-1-77L-6-84L-11-77L-15-83Z'];
const HATS={1:'0pM-15-91C-15-100 15-100 15-91L13-87H-13Z|0pM-17-93C-14-104 14-104 17-93L14-90H-14Z|2l M-13-89H13',2:'1pM-12-92V-120H12V-92Z|2pM-12-99H12V-93H-12Z|1pM-20-92C-10-96 10-96 20-92C12-87-12-87-20-92Z',3:'0pM-13-92V-102C-24-106-18-122-7-117C-4-124 6-124 8-117C19-121 23-106 13-102V-92Z|al M-5-93v-7M4-93v-7',4:'spM-18-85C-18-108 18-108 18-85C10-90-10-90-18-85Z|0o 0 -105 5',5:'apM-28-88C-14-94-13-105 0-105C13-105 14-94 28-88C14-84-14-84-28-88Z|2l M-14-93C-6-91 6-91 14-93',6:'1pM-14-90C-15-109 15-109 14-90Z|1pM-20-90C-10-93 10-93 20-90C12-86-12-86-20-90Z|wl M-12-94H12',7:'1pM-17-90C-24-104 24-104 17-90Z|2pM-16-91H16L20-86C10-84-10-84-18-87Z|0o 0 -96 3',8:'2pM-14-90L-16-108L-7-99L0-111L7-99L16-108L14-90Z',9:'spM-19-76C-24-106 24-106 19-76C14-90 2-94-4-93C-12-92-16-86-19-76Z|0o -8 -96 1.6|0o 3 -99 1.6|0o 12 -93 1.6',A:'2pM-19-89C-24-100-6-105 6-103C20-101 24-91 17-88C8-92-10-92-19-89Z|1l M2-103l2-5',B:'0pM-17-87C-17-107 17-107 17-87Z|2r -21 -89 42 4 2|1o 0 -97 5|0o 0 -97 3',C:'spM-18-85C-16-106 6-112 26-92L30-78C22-86 16-90 18-85C10-90-10-90-18-85Z|0o 30 -76 5',D:'2o 8 -98 4|2o 15 -96 4|2o 12 -103 4|0o 12 -99 2.5',E:'1r -19 -92 38 8 3|0o -8 -88 6|0o 8 -88 6',F:'apM-14-90L-11-105H11L14-90Z|apM-24-84C-16-92 16-92 24-84C12-87-12-87-24-84Z'};
const eye=(x,y,o)=>{if(o.sleep||o.blink){g.beginPath();g.arc(x,y-1,2.6,.2,Math.PI-.2);g.lineWidth=1.8;g.stroke();return}g.beginPath();g.ellipse(x+(o.look||0)*1.6,y,2.1,2.7,0,0,TAU);g.fillStyle=o.inv?P:A;g.fill()};
/* o: t time, walk, mood -1..1, talk, blink, arm wave|up|hold|down, hat/moust/umb/sleep/sing from the laws, prop */
function person(l,o={}){const q=parts(l),lw=o.lw||2,t=o.t||0,w=q.b==='r'?1.42:q.b==='t'?.86:q.b==='s'?.98:1,leg=q.b==='t'?30:q.b==='c'?14:18,bh=q.b==='t'?44:q.b==='c'?30:q.b==='s'?32:40,ht=leg+bh,up=58-ht,small=q.b==='c'?.78:q.b==='s'?.92:1;SK5=mix(P,mix(B,A,.35),SKIN[q.sk]);const cl=TINT[q.cc],cs=SOLID[q.cc],other=q.cc==='b'?'1':'2',st=o.walk?sin(t*11)*7:0,bob=o.walk?abs(cos(t*11))*2:o.still?0:sin(t*2.2+q.sk)*.7;
 g.save();g.scale(small,small);g.lineJoin=g.lineCap='round';g.strokeStyle=A;
 /* legs */if(q.c!==4&&q.c!==8){g.lineWidth=7*min(w,1.15);g.strokeStyle=q.cc==='a'?B:A;for(const s of[-1,1]){g.beginPath();g.moveTo(s*6*w,-leg-2);g.lineTo(s*6*w+st*s,-3);g.stroke()}}
 g.strokeStyle=A;for(const s of[-1,1]){g.beginPath();g.ellipse(s*6.5*w+st*s+2,-2,6.5,3.4,0,0,TAU);g.fillStyle=o.bare?SK5:A;g.fill();if(o.bare){g.lineWidth=lw;g.stroke()}}
 g.translate(0,-bob);const hy=-ht+58;/* the head parts are drawn for a body of 58 */
 g.save();g.translate(o.lean?o.lean*5:0,hy);g.rotate((o.lean||0)*.07+(o.sleep?.12:0));if(HAIRB[q.h])D(SOLID[q.hc]+HAIRB[q.h],lw);if(o.behind)o.behind();g.restore();
 /* arms behind, body, arms before */const sx=14*w,sy=-ht+7,arm=(s,ax,ay)=>{const px=s*sx,mx=(px+ax)/2+s*5,my=(sy+ay)/2+4;g.lineWidth=9+lw;g.strokeStyle=A;g.beginPath();g.moveTo(px*.9,sy);g.quadraticCurveTo(mx,my,ax,ay);g.stroke();g.lineWidth=9-lw;g.strokeStyle=cs==='0'?P:cs==='1'?mix(A,P,.25):mix(B,P,.12);g.stroke();g.beginPath();g.arc(ax,ay,4.6,0,TAU);g.fillStyle=SK5;g.fill();g.lineWidth=lw;g.strokeStyle=A;g.stroke()};
 const wv=o.arm==='wave'?sin(t*9)*7:0,L=o.arm==='up'?[-sx-12,sy-28]:o.umb?[-sx-5,sy-4]:[-sx-6,-leg-8+st*.6],R=o.arm==='wave'?[sx+15+wv,sy-27]:o.arm==='up'?[sx+12,sy-28]:o.prop||o.arm==='hold'?[sx+8,sy+13]:[sx+6,-leg-8-st*.6];
 if(o.umb){arm(-1,...L);at(L[0],L[1]-30,2.5,()=>D(ART.umb,lw/2.5))}
 const bw=q.c===4||q.c===8?19*w:15*w,by=q.c===8?-3:q.c===4?-leg+8:-leg+1,B0=`M${-11*w} ${-ht}C${-17*w} ${-ht+2} ${-bw} ${-leg-10} ${-bw} ${by}C${-bw*.4} ${by+4} ${bw*.4} ${by+4} ${bw} ${by}C${bw} ${-leg-10} ${17*w} ${-ht+2} ${11*w} ${-ht}Z`;
 g.lineWidth=lw;g.fillStyle=ink(q.c===2||q.c===9?'0':cl);const bp=path(B0);g.fill(bp);
 g.save();g.clip(bp);const F=(k,s)=>D(k+s,lw*.8);if(q.c===1){g.fillStyle=q.cc==='p'?A:P;for(let y=-ht+6;y<by;y+=9)g.fillRect(-bw,y,bw*2,3.6)}if(q.c===2){F(cs==='0'?'s':cs,`r ${-bw} ${-ht} ${bw*2} ${bh+12}`);F('0',`pM-8 ${-ht+10}H8L${11*w} ${by+9}H${-11*w}Z`);F('1',`lM${-6*w} ${-leg-9}H${6*w}`)}if(q.c===3){F('1',`lM0 ${-ht}V${by}`);for(let y=-ht+10;y<by-3;y+=10){F('0',`o 5 ${y} 1.9`);F('0',`o -5 ${y} 1.9`)}}if(q.c===4){g.fillStyle=P;for(let y=-ht+7,r=0;y<by;y+=8,r++)for(let x=-bw+(r%2)*5;x<bw;x+=10){g.beginPath();g.arc(x,y,1.9,0,TAU);g.fill()}}if(q.c===5){F(cs,`pM${-9*w} ${-ht+13}H${9*w}L${bw} ${by+9}H${-bw}Z`);F(cs,`lM${-8*w} ${-ht}V${-ht+14}M${8*w} ${-ht}V${-ht+14}`);F('0',`r -5 ${-ht+18} 10 8`)}if(q.c===7){F('0',`pM-6 ${-ht}L0 ${-ht+18}L6 ${-ht}Z`);F(other,`pM-2.5 ${-ht+3}H2.500L3.500 ${-ht+16}L0 ${-ht+21}L-3.5 ${-ht+16}Z`)}if(q.c===8){F('0',`lM0 ${-ht}V0`);F(other,`r ${-bw} ${-leg-12} ${bw*2} 5`);D(`2@ star -7 ${-leg+2} .35`,lw*.8);D(`2@ star 9 ${-ht+22} .3`,lw*.8)}g.restore();g.stroke(bp);
 if(q.c===6){D(`${other}pM${-13*w} ${-ht-1}C-6 ${-ht+7} 6 ${-ht+7} ${13*w} ${-ht-1}C${13*w} ${-ht+8} ${-13*w} ${-ht+8} ${-13*w} ${-ht-1}Z|${other}pM5 ${-ht+5}H13L12 ${-ht+27}H5Z`,lw)}if(q.c===9)D(`${cs}pM${-13*w} ${-ht}C${-22*w} ${-ht+10} ${-20*w} ${-ht+24} ${-18*w} ${-ht+26}L0 ${-ht+15}L${18*w} ${-ht+26}C${20*w} ${-ht+24} ${22*w} ${-ht+10} ${13*w} ${-ht}Z|0o 0 ${-ht+12} 3`,lw);
 if(!o.umb)arm(-1,...L);
 if(o.hold||o.prop){const k=o.hold||q.p;at(R[0]+(k==='duck'||k==='cat'?4:5),R[1]+(/duck|cat|ball|box|pot/.test(k)?2:14),1.25,()=>D(k==='can'?CAN:k==='spoon'?SPOON:k==='spanner'?SPAN:k==='cane'?CANE:k==='brush'?ART.brushp:ART[k]||'',lw/1.25))}
 arm(1,...R);
 /* head */g.save();g.translate(o.lean?o.lean*5:0,hy);g.rotate((o.lean||0)*.07+(o.sleep?.12:0));D('5o -17 -77 3.5 4.5|5o 17 -77 3.5 4.5|5o 0 -78 17.5 18',lw);g.lineWidth=lw;
 g.fillStyle=mix(SK5,B,.4);for(const s of[-1,1]){g.beginPath();g.ellipse(s*10.5,-72,3.6,2.4,0,0,TAU);g.fill()}
 const m=o.mood||0,ey=-79;eye(-6.5,ey,o);eye(6.5,ey,o);g.strokeStyle=A;g.lineWidth=1.9;if(m<-.2||m>.6||q.b==='s')for(const s of[-1,1]){g.beginPath();g.moveTo(s*10,-86+(m<-.2?-1.5:-1));g.lineTo(s*3.5,-86+(m<-.2?2:-1.5));g.stroke()}
 g.lineWidth=1.7;g.beginPath();g.moveTo(-.5,-77);g.quadraticCurveTo(3.2,-73,-.5,-72.5);g.stroke();
 const open=o.talk?abs(sin(t*13))*4+.6:o.sing?3.5:0;if(open>.8){g.beginPath();g.ellipse(0,-67,4.2,open,0,0,TAU);g.fillStyle=A;g.fill();g.beginPath();g.ellipse(0,-66+open*.4,2.4,open*.45,0,0,TAU);g.fillStyle=B;g.fill()}else{g.beginPath();g.moveTo(-5.5,-67.5-m);g.quadraticCurveTo(0,-67.5+m*5.5+.4,5.5,-67.5-m);g.stroke()}
 if(/f/.test(q.f)){g.fillStyle=A;for(const [x,y]of[[-10,-75],[-7,-73.5],[9,-75],[7,-73],[12,-73.5]]){g.beginPath();g.arc(x,y,.7,0,TAU);g.fill()}}
 const hc=SOLID[q.hc];if(/b/.test(q.f))D(hc+'pM-17-76C-18-52-8-48 0-48C8-48 18-52 17-76C13-70 7-72 0-71C-7-72-13-70-17-76Z|5pM-5-67.500C-3-63 3-63 5-67.500Z',lw);if(/B/.test(q.f))D(hc+'pM-17-76C-20-44-6-26 0-22C6-26 20-44 17-76C13-70 7-72 0-71C-7-72-13-70-17-76Z|5pM-5-67.500C-3-63 3-63 5-67.500Z|1l M-5-56L-3-38M4-56L3-36',lw);
 if(/m/.test(q.f)||o.moust)D((q.hc==='p'?'1':hc)+'pM0-71C-4-75-10-73-13-67C-8-67-3-67 0-69.500C3-67 8-67 13-67C10-73 4-75 0-71Z',lw*.8);
 if(q.h&&HAIRF[q.h]&&q.t!=='9')D(hc+HAIRF[q.h],lw);
 if(/g/.test(q.f)){g.lineWidth=1.8;for(const s of[-1,1]){g.beginPath();g.arc(s*6.8,-79,5.6,0,TAU);g.stroke()}g.beginPath();g.moveTo(-1.2,-80);g.lineTo(1.2,-80);g.stroke()}if(/w/.test(q.f)){g.lineWidth=1.8;g.beginPath();g.arc(6.8,-79,6,0,TAU);g.moveTo(12,-76);g.lineTo(14,-58);g.stroke()}if(/p/.test(q.f))D('1o -6.5 -79 5.5|1l M-17-86L16-84',lw);
 const h=o.hat?'2':q.t;if(HATS[h])D(HATS[h],lw);if(o.crown)D('2pM-14-92L-17-110L-8-102L0-113L8-102L17-110L14-92Z',lw);
 g.restore();g.restore()}
const CAN='br -7 -16 14 14 1|1l M7-12L16-20M-7-14c-8 0-8 10 0 10|0o 17 -21 3',SPOON='1l M0-2V-26|0o 0 -31 4.5 6',SPAN='1l M0 0V-26|0pM-6-38L-6-30L0-25L6-30V-38L3-33H-3Z',CANE='1l M0 16V-22c0-8 10-8 10 0';
/* the ghost and the queen next door */
const ghostly=o=>at(0,0,2.7,()=>D(ART.ghost,.8)),QUEEN='r0 3a 8 0 8b crown';
/* ---------- the country: 390 wide, the sea at 400, four steps of rock */
const LY=[385,325,262,200],LX=[[46,350],[62,335],[84,314],[106,274]],RAMP=[[312,278],[104,138],[262,228]];
const HOUSES=[[3,206,46,30,9],[2,128,28,24,0],[2,180,26,30,1],[2,236,30,22,2],[2,286,24,30,1],[1,84,26,24,1],[1,152,30,28,0],[1,212,28,22,2],[1,254,26,31,1],[1,304,30,24,0],[0,62,26,22,0],[0,112,30,28,1],[0,172,28,24,2],[0,234,30,30,0],[0,288,28,24,1],[0,334,22,19,2]];
const ICON={d:'duck',m:'note',q:'bed',f:'cake',g:'coins',s:'fish',p:'leaf',j:'ball',k:'clocky',r:'book'};
let w=0,h=0,inT=0,inB=0,U=1,K=1,ox=0,oy=0,uiY=0,SW=100,SH=134,cv,cx,bgC,islC,frC,isK=1,still0=false;
const cam={x:195,y:250,z:1,tx:195,ty:250,tz:1};
const wx=x=>w/2+(x-cam.x)*K*cam.z,wy=y=>cam.py+(y-cam.y)*K*cam.z;
const rough=(x,y,n,a)=>x+sin(y*.31+n*7)*a+sin(y*.13+n)*a;
function rock(){/* far to near */
 for(let i=3;i>=0;i--){const y=LY[i],[a,b]=LX[i],lo=i?LY[i-1]-4:424,ga=i?LX[i-1][0]+8:a-14,gb=i?LX[i-1][1]-8:b+14;let d=`M${a} ${y-6}`;for(let x=a;x<=b;x+=14)d+=`L${x} ${(y-6+sin(x*.9+i)*1.2).toFixed(1)}`;d+=`L${b+3} ${y+8}`;for(let k=1;k<=6;k++){const t=k/6;d+=`L${rough(b+3+(gb-b)*t*.55,y+k*9,i,2.6).toFixed(1)} ${(y+8+(lo-y-8)*t).toFixed(1)}`}for(let k=6;k>=1;k--){const t=k/6;d+=`L${rough(a-3+(ga-a)*t*.55,y+k*9,i+3,2.6).toFixed(1)} ${(y+8+(lo-y-8)*t).toFixed(1)}`}d+=`L${a-3} ${y+8}Z`;D('bp'+d,1.4);
  /* cracks, grass, the road on top */g.save();g.clip(path(d));g.strokeStyle=A;g.lineWidth=.9;for(let x=a;x<b;x+=17){g.beginPath();g.moveTo(x+sin(x)*5,y+14+abs(sin(x*2))*10);g.lineTo(x+3+sin(x*3)*5,y+30+abs(cos(x))*20);g.stroke()}D(`0pM${a-5} ${y-8}H${b+6}V${y+9}C${(a+b)/2} ${y+14} ${(a+b)/2} ${y+6} ${a-5} ${y+10}Z`,1.2);D(`dpM${a-5} ${y-8}H${b+6}V${y-3}H${a-5}Z`,.5);g.restore();
  g.strokeStyle=A;g.lineWidth=.9;for(let x=a+5;x<b;x+=23){const q=x+sin(x*5)*6;g.beginPath();g.moveTo(q-2,y-6);g.lineTo(q-3,y-10);g.moveTo(q,y-6);g.lineTo(q,y-11);g.moveTo(q+2,y-6);g.lineTo(q+3.5,y-9);g.stroke()}
  g.setLineDash([5,5]);g.lineWidth=1;g.strokeStyle=B;g.beginPath();g.moveTo(a+6,y+4);g.lineTo(b-4,y+4);g.stroke();g.setLineDash([]);
  if(i<3){const [x0,x1]=RAMP[i],y0=LY[i],y1=LY[i+1];D(`0pM${x0-9} ${y0+4}L${x1-8} ${y1+4}H${x1+9}L${x0+10} ${y0+4}Z`,1.2);g.lineWidth=.9;g.strokeStyle=A;for(let t=.08;t<1;t+=.09){const x=x0+(x1-x0)*t,yy=y0+4+(y1-y0)*t;g.beginPath();g.moveTo(x-8.5,yy);g.lineTo(x+9.5,yy);g.stroke()}}
  for(const q of HOUSES)if(q[0]===i)house(...q);if(i===3)lighthouse()}
 /* the half road: it stops */D('1l M336 322H347l2 3l-3 2l3 3H335|0pM340 321V306H352V315H340',1.1);D('2l M343 310h6',1.4);
 /* the quay */D('1l M344 380V396M352 380V396M360 380V396|0r 338 376 30 5 1',1.3)}
function house(l,x,W,H,t){const y=LY[l]-3,a=x-W/2,b=x+W/2;D(`0r ${a} ${y-H} ${W} ${H}|a@ flower 0 0 0`,1.3);D(`ar ${b-W*.28} ${y-H} ${W*.28} ${H}`,.8);const T=y-H;
 if(t===9){D(`2pM${a-5} ${T}L${a+4} ${T-15}H${b-4}L${b+5} ${T}Z|0r ${x-6} ${T-27} 12 14|2pM${x-9} ${T-27}L${x} ${T-37}L${x+9} ${T-27}Z|1l M${x} ${T-37}V${T-44}|1r ${x-6} ${y-15} 12 15 1|0r ${a+4} ${y-22} 8 9|0r ${b-12} ${y-22} 8 9|1l M${a+8} ${y-22}v9M${b-8} ${y-22}v9`,1.3);at(x,T-43,.3,()=>D(ART.crown,3));return}
 if(t===0)D(`2pM${a-4} ${T}L${x} ${T-15}L${b+4} ${T}Z|br ${b-9} ${T-15} 5 10`,1.3);if(t===1)D(`bpM${a-3} ${T}L${a+3} ${T-11}H${b-3}L${b+3} ${T}Z|2r ${a+5} ${T-17} 5 8`,1.3);if(t===2)D(`rpM${a-3} ${T}C${a} ${T-15} ${b} ${T-15} ${b+3} ${T}Z|1o ${x} ${T-12} 1.5`,1.3);
 D(`1r ${x-4} ${y-12} 8 12 1|0r ${a+3} ${y-H+5} 6 6|0r ${b-10} ${y-H+5} 6 6|1l M${a+6} ${y-H+5}v6M${b-7} ${y-H+5}v6|0o ${x+2} ${y-6} .7`,1)}
function lighthouse(){const x=142,y=197;D(`0pM${x-13} ${y}L${x-8} ${y-66}H${x+8}L${x+13} ${y}Z`,1.4);g.save();g.clip(path(`M${x-13} ${y}L${x-8} ${y-66}H${x+8}L${x+13} ${y}Z`));D(`2r ${x-15} ${y-20} 30 13|2r ${x-15} ${y-48} 30 13`,1);D(`1l M${x+7} ${y-66}V${y}M${x+4} ${y-66}V${y}`,.6);g.restore();D(`1r ${x-11} ${y-70} 22 4|0r ${x-7} ${y-83} 14 13|2pM${x-10} ${y-83}L${x} ${y-95}L${x+10} ${y-83}Z|2o ${x} ${y-76} 3|1l M${x-3} ${y-83}v13M${x+3} ${y-83}v13|1r ${x-4} ${y-12} 8 12 2`,1.2)}
/* the paper behind: ruled sky, sun, the horizon, the bigger rock next door */
const HZ=292;
function bakeBack(dark){bgC=canv(w*Q,h*Q);g=bgC.getContext('2d');g.scale(Q,Q);g.fillStyle=P;g.fillRect(0,0,w,h);const hz=sy(HZ),X=sx(300);let Y=sy(120)-max(0,(sy(98)-inT-60)*.35),R=26*K;Y=max(Y,inT+74+43*K);
 g.strokeStyle=A;for(let y=2,i=0;y<hz;i++){const t=y/hz;g.globalAlpha=dark?.5:.62;g.lineWidth=max(.45,(1-t)*1.5);g.beginPath();const dx=abs(y-Y)<R+7?Math.sqrt((R+7)**2-(y-Y)**2):0;if(dx){g.moveTo(0,y);g.lineTo(X-dx,y);g.moveTo(X+dx,y);g.lineTo(w,y)}else{g.moveTo(0,y);g.lineTo(w,y)}g.stroke();y+=3.2+t*3.6}g.globalAlpha=1;
 if(dark){at(X,Y,K*1.3,()=>D('1pM6-22A22 22 0 1 0 20 8A17 17 0 0 1 6-22Z',1));for(let i=0;i<34;i++){const x=(i*97.3)%w,y=(i*53.7)%(hz-30)+8;at(x,y,.12+(i%4)*.06,()=>D('1pM0-34L5-22L18-21L8-13L12 0L0-7L-12 0L-8-13L-18-21L-5-22Z',.1))}}
 else{g.strokeStyle=B;for(let i=0;i<32;i++){const a=i/32*TAU,r=R+9,q=r+(i%2?9:17)*K;g.lineWidth=1.7;g.beginPath();g.moveTo(X+cos(a)*r,Y+sin(a)*r);g.lineTo(X+cos(a)*q,Y+sin(a)*q);g.stroke()}g.beginPath();g.arc(X,Y,R,0,TAU);g.fillStyle=ink('r');g.fill();g.lineWidth=1.6;g.stroke();g.strokeStyle=A}
 /* clouds */for(const [x,y,k]of[[60,118,1],[232,86,.8],[338,190,.7],[-70,170,1.2],[470,130,1.1],[-190,110,.9],[600,180,1]])at(sx(x),max(sy(y),inT+(sx(x)<130+30*K?100+16*k*K:66)),k*K,()=>D('0pM-26 8C-38 6-34-8-22-6C-20-18-2-20 2-9C10-17 26-10 22-1C34-2 34 8 24 8Z|1l M-20 4H-6M4 4H18M-12 0H2',1.1));
 /* the sea starts */g.fillStyle=P;g.fillRect(0,hz,w,h-hz);g.lineWidth=1.4;g.beginPath();g.moveTo(0,hz);g.lineTo(w,hz);g.stroke();
 at(sx(379),hz,K*.9,()=>{D('bpM-26 1C-24-12-16-14-14-24C-4-30 10-28 13-18C20-14 24-8 26 1Z|0pM-9-25L-7-48H-1L1-26Z|2r -8 -40 7 5|2pM-9-48L-4-55L1-48Z|0r 6 -28 9 8|2pM4-28L10.500-34L17-28Z',1.1)})}
const sx=x=>w/2+(x-195)*K,sy=y=>oy+y*K;
function bakeIsland(){const z=min(1.6,2600/(400*K*Q))||1;isK=K*Q*z;islC=canv(400*isK,350*isK);g=islC.getContext('2d');g.scale(isK,isK);g.translate(0,-88);rock()}
/* the edge of the stamp */
function bakeFrame(){frC=canv(w*Q,h*Q);g=frC.getContext('2d');g.scale(Q,Q);const e=9,r=3.7,b=INKS[Math.min(S?S.term:0,5)][0];g.strokeStyle=P;g.lineWidth=e*2;g.strokeRect(0,0,w,h);g.strokeStyle=A;g.lineWidth=1.6;g.strokeRect(e+3,e+3,w-e*2-6,h-e*2-6);g.lineWidth=.7;g.strokeRect(e+6,e+6,w-e*2-12,h-e*2-12);g.fillStyle=mix(b,'#000000',.62);const nx=Math.round(w/11.5),ny=Math.round(h/11.5);for(let i=0;i<=nx;i++)for(const y of[0,h]){g.beginPath();g.arc(i*w/nx,y,r,0,TAU);g.fill()}for(let i=0;i<=ny;i++)for(const x of[0,w]){g.beginPath();g.arc(x,i*h/ny,r,0,TAU);g.fill()}}
/* moving lines of water */
function sea(t,y0){const k=K*cam.z;g.strokeStyle=A;for(let i=0,y=y0;y<h+8&&i<90;i++){const f=i/14,a=min(4.5,.6+f*2.4),L=26+f*26;g.lineWidth=min(1.7,.7+f*.5);g.beginPath();const o=(still0?0:t*(4+i%3*2)*(i%2?1:-1))+i*17;for(let x=-L+((o%L)+L)%L-L;x<w+L;x+=L){g.moveTo(x,y);g.quadraticCurveTo(x+L*.25,y-a*1.6,x+L*.5,y);if((i+Math.round((x-o)/L))%3)g.quadraticCurveTo(x+L*.72,y+a,x+L*.9,y)}g.stroke();y+=(5+f*5)*min(1.3,k)}}
/* ---------- pictures kept: things and people */
const PC=new Map();const keep=(id,W,H,ax,ay,k,f)=>{let c=PC.get(id);if(!c){const o=g;c=canv(W*k,H*k);c.ax=ax;c.ay=ay;c.k=k;c.W=W;c.H=H;g=c.getContext('2d');g.scale(k,k);g.translate(ax,ay);f();g=o;PC.set(id,c)}return c};
const put=(c,x,y,k=1,r=0,kx=1)=>{if(r||kx!==1){g.save();g.translate(x,y);g.rotate(r);g.scale(kx,1);g.drawImage(c,-c.ax*k,-c.ay*k,c.W*k,c.H*k);g.restore()}else g.drawImage(c,x-c.ax*k,y-c.ay*k,c.W*k,c.H*k)};
const thing=k=>keep('t'+k,k==='whale'||k==='hen'||k==='ice'?84:72,68,38,56,K*Q*1.35,()=>D(ART[k]));
const lawBits=()=>{const p=S.props;return(p.hats?'h':'')+(p.moust?'m':'')+(p.umb?'u':'')+(p.shoes?'s':'')};
const small=(f,pose)=>{const b=lawBits();return keep('p'+S.gen+f.k+pose+b,130,190,65,170,.29*K*Q*1.45,()=>{const o={lw:3.4,prop:pose!=='sad'&&pose!=='bag',t:pose==='w2'?.43:.14,walk:pose==='w1'||pose==='w2',still:1,mood:pose==='sad'||pose==='bag'?-1:pose==='joy'?1:.4,arm:pose==='wave'?'wave':pose==='joy'?'up':0,sleep:pose==='zz',hat:/h/.test(b),moust:/m/.test(b),umb:/u/.test(b)&&pose!=='joy',bare:/s/.test(b),hold:pose==='bag'?'bag':0};if(pose==='wave'||pose==='joy')o.prop=0;person(f.look,o)})};
/* ---------- everybody walks about */
let W41=[];const homeX=f=>f.x,setFolk=()=>{W41=folk(S).map((f,i)=>({f,i,lv:f.lv,x:f.x+(i%5-2)*4,tx:f.x,tl:f.lv,wait:(i*37%50)/10,dir:i%2?1:-1,hop:0,mood:0,go:0,emo:0,et:0,ry:0,ph:i}))};
const LOVE={d:['duckvote','duckhat','goatmin','hen','chick','egg'],m:['bandst','piano','theater'],q:['library','ear','bath'],f:['souphour','cheese','oven','toast'],g:['chest','fountain','statue'],s:['bridge','whale','bath'],p:['ear','green','bees'],j:['slide','circus','queue'],k:['robot','windmill','rocket','cable'],r:['school','gate','four']};
function stroll(p,dt){const s=S,i=p.i;if(s.gone[i])return;if(p.fixed)return;const slow=s.props.snail?.45:1;
 if(s.pack[i]){p.tl=0;p.tx=338-(i%3)*9}else if(p.call){p.tl=p.call[0];p.tx=p.call[1]}
 if(p.lv===p.tl&&!p.on){const d=p.tx-p.x;if(abs(d)>1.2){p.dir=d>0?1:-1;p.x+=p.dir*min(abs(d),dt*(p.call?34:15)*slow);p.go=1}else{p.go=0;if(!s.pack[i]&&!p.call){p.wait-=dt;if(p.wait<0){p.wait=3+Math.random()*9;const f=p.f;if(Math.random()<.22){const L=LOVE[f.like[Math.random()*2|0]].filter(k=>k in s.props&&typeof PROP[k].at==='number');if(L.length){const q=PROP[L[Math.random()*L.length|0]];p.tl=q.at;p.tx=q.x+(Math.random()-.5)*30;p.wait+=4}}else if(p.lv!==f.lv&&Math.random()<.6){p.tl=f.lv;p.tx=f.x}else p.tx=min(LX[p.lv][1]-6,max(LX[p.lv][0]+6,(p.lv===f.lv?f.x:p.x)+(Math.random()-.5)*56))}}}}
 else{/* over the steps */p.go=1;const up=p.tl>p.lv?1:p.tl<p.lv?-1:0,l=p.on?p.on.l:up>0?p.lv:p.lv-1,a=RAMP[l][0],b=RAMP[l][1];if(!p.on){const from=up>0?a:b,d=from-p.x;if(abs(d)>1.5){p.dir=d>0?1:-1;p.x+=p.dir*min(abs(d),dt*(p.call?34:17)*slow)}else p.on={l,t:up>0?0:1,up}}else{const o=p.on;o.t+=o.up*dt*(p.call?.6:.3)*slow;const t=min(1,max(0,o.t));p.x=a+(b-a)*t;p.ry=(LY[l+1]-LY[l])*t+(LY[l]-LY[p.lv]);p.dir=(b-a)*o.up>0?1:-1;if(o.t>=1&&o.up>0||o.t<=0&&o.up<0){p.lv=o.up>0?l+1:l;p.on=null;p.ry=0}}}}
const footY=p=>LY[p.lv]+p.ry+5+(p.i%3)*1.5;
function drawFolk(p,t,flags){const s=S,i=p.i;if(s.gone[i]||p.hide)return;const m=s.mood[i],nap=napping(t)&&!s.pack[i]&&!p.call,sad=m<-.7||p.emo<0,pose=s.pack[i]?'bag':p.emo>0?'joy':nap?'zz':p.go?(((t*5+i)|0)%2?'w1':'w2'):p.waving?'wave':sad?'sad':'st',c=small(p.f,pose);let y=footY(p),hop=0;if(p.emo>0)hop=abs(sin(t*9+i))*7;else if(m>1.1&&!still0&&!p.go&&!nap&&sin(t*1.7+i*2)>.86)hop=(sin(t*1.7+i*2)-.86)*40;const back=s.props.back?-1:1,sq=p.emo<0?1+sin(t*22)*.03:1;
 put(c,p.x,y-hop,1/(c.k)*K*0+.29,0,p.dir*back*sq);p.top=y-hop-31*(p.f.look[0]==='c'?.75:1);
 if(p.i===hi){const b=still0?0:abs(sin(t*4))*3;g.beginPath();g.ellipse(p.x,y,14,5,0,0,TAU);g.strokeStyle=P;g.lineWidth=5;g.stroke();g.strokeStyle=B;g.lineWidth=2.6;g.stroke();if(!s.think.includes(i))D(`2pM${p.x} ${p.top-(s.props.hats?10:4)-b}l-7-10h4v-7h6v7h4Z`,1.3)}
 const Y=p.top-(s.props.hats?6:0);if(flags){if(!s.known[i])return;const d=flags[i];if(abs(d)>.2)flag(p.x,Y-3,d>0,t+i);else D(`0o ${p.x} ${Y-6} 1.6`,.8);return}
 if(s.props.sing&&!nap&&((t*.5+i*.37)%5)<1)at(p.x+7,Y-4-((t*.5+i*.37)%5)*8,.35,()=>D(ART.note,2.4));
 if(nap){if((t+i*.3)%2<1.2)at(p.x+7,Y-2-((t+i*.3)%2)*5,.5,()=>D('2l M-3-4h5l-5 6h5',2.4))}
 if(s.think.includes(i)&&S.now){const b=still0?0:sin(t*4+i)*1.5;D(`0pM${p.x-10} ${Y-19+b}h20a5 5 0 0 1 5 5v2a5 5 0 0 1-5 5h-7l-3 5l-2-5h-8a5 5 0 0 1-5-5v-2a5 5 0 0 1 5-5Z|2o ${p.x-6} ${Y-13+b} 2|2o ${p.x} ${Y-13+b} 2|2o ${p.x+6} ${Y-13+b} 2`,1.3)}
 else if(p.emo<0||m<-1.15&&!s.pack[i]){if(m<-1.15&&p.emo>=0){const k=ICON[p.f.no];D(`1l M${p.x+9} ${y-10}V${Y-14}|0r ${p.x} ${Y-26} 18 15 1`,1.2);at(p.x+9,Y-14,.3,()=>D(ART[k],3));D(`2l M${p.x+2} ${Y-13}l14-11`,1.8)}else at(p.x,Y-6,1,()=>D('1l M-7 0c-3-4 2-7 5-5c0-5 8-5 7 0c5-1 5 5 1 5c-3 2-5-3-8 0c-2 2-4 1-5 0M-3 3l-2 4M3 3l-1 4',1.3))}
 else if(p.emo>0&&p.et>.5&&i%3===0)at(p.x+5,Y-6-(1.6-p.et)*8,.32,()=>D(ART.heart,3))}
const flag=(x,y,yes,t)=>{const s=still0?0:sin(t*6)*1.5;D(yes?`1l M${x} ${y+3}V${y-15}|0pM${x} ${y-15}C${x+5} ${y-18+s} ${x+9} ${y-12-s} ${x+15} ${y-15+s}V${y-4+s}C${x+9} ${y-1-s} ${x+5} ${y-7+s} ${x} ${y-4}Z|1l M${x+4} ${y-10}l3 3l5-6`:`1l M${x} ${y+3}V${y-15}|2pM${x} ${y-15}C${x+5} ${y-18+s} ${x+9} ${y-12-s} ${x+15} ${y-15+s}V${y-4+s}C${x+9} ${y-1-s} ${x+5} ${y-7+s} ${x} ${y-4}Z|0w M${x+5} ${y-13}l6 6M${x+11} ${y-13}l-6 6`,yes?1.5:1.6)};
let hi=-1;const napping=t=>S.props.nap&&(t%17)>12.5;
/* ---------- what stays in the country */
let born={};const popIn=k=>{const b=born[k];if(b==null)return 1;const t=(T-b)/.55;if(t<0)return 0;if(t>1)return 1;return 1-Math.pow(2,-9*t)*cos(t*13)};
const BIG={windmill:1.35,bath:1.15,library:1.2,school:1.2,theater:1.2,observ:1.15,green:1.15,oven:1.1,circus:1.1,rocket:1.1,hen:1.15,bridge:1.1,statue:1.05,ear:1.1,fountain:1.05};
function drawProp(k,t){const q=PROP[k],z=popIn(k)*(BIG[k]||.95);if(z<=0)return;const wob=still0?0:sin(t*1.3+q.i)*.03;
 if(q.at==='sky'){if(k==='kites'){for(let i=0;i<7;i++){const x=60+i*46+sin(t*.6+i)*8,y=100+(i*37%60)+cos(t*.8+i*2)*6,l=i%4;g.strokeStyle=A;g.lineWidth=.6;g.beginPath();g.moveTo(x,y+8);g.quadraticCurveTo(x+14,y+60,x+4+sin(i)*12,LY[l]-24);g.stroke();put(thing('kite'),x,y,z*.8,sin(t+i)*.3)}return}put(thing(k),q.x,q.y+24,z*.8);return}
 if(q.at==='sea'){put(thing(k),q.x,q.y+sin(t*1.1+q.i)*2.5-(k==='whale'?10:0),z,wob*1.6);return}
 if(q.at==='all'){if(k==='garden')HOUSES.forEach((H,i)=>put(thing('garden'),H[1],LY[H[0]]-3-H[3]-(H[4]===9?12:10),z*.55,wob));if(k==='balloon')HOUSES.forEach((H,i)=>put(thing('balloon'),H[1]+4,LY[H[0]]-H[3]-13,z*.75,sin(t*.9+i)*.08));return}
 const y=LY[q.at]+1;
 if(k==='doors'){HOUSES.forEach(H=>{if(H[4]!==9)D(`2r ${H[1]-4} ${LY[H[0]]-15} 8 12 1|0o ${H[1]+2} ${LY[H[0]]-9} .7`,1)});return}
 if(k==='disco'){put(thing(k),142,134,z*.7);const n=5;for(let i=0;i<n;i++){const a=t*.9+i/n*TAU;g.globalAlpha=.32;g.fillStyle=i%2?B:A;g.beginPath();g.moveTo(142,122);g.lineTo(142+cos(a)*190,122+sin(a)*70);g.lineTo(142+cos(a+.16)*190,122+sin(a+.16)*70);g.fill()}g.globalAlpha=1;return}
 if(k==='laundry'){for(const [x,l,z2]of[[190,2,1.1],[118,1,1],[232,1,1],[200,0,1.1]])put(thing(k),x,LY[l]-22,z*z2,wob*2);return}
 if(k==='cable'){g.strokeStyle=A;g.lineWidth=1.2;g.beginPath();g.moveTo(268,168);g.lineTo(356,352);g.stroke();D('br 352 350 9 32|br 264 166 7 34',1.1);const u=(sin(t*.35)+1)/2;put(thing('cabin'),268+88*u,190+184*u,z*.8);return}
 if(k==='slide'){put(thing(k),108,LY[1]+3,z*1.9);return}if(k==='sock'){put(thing(k),272,y,z*1.05,0);return}if(k==='bridge'){put(thing(k),358,LY[1]+13,z);return}
 if(k==='ghost'){put(thing(k),q.x+sin(t*.4)*24,y-6+sin(t*1.5)*3,z*.9);return}
 if(k==='windmill'){put(thing(k),q.x,y,z);at(q.x,y-32*z/1.35*1.05,z*.8,()=>D('0pM-2-4L-4-26H4L2-4ZM4-2L26-4V4L4 2ZM2 4L4 26H-4L-2 4ZM-4 2L-26 4V-4L-4-2Z|2o 0 0 3',1.2),still0?.4:t*.9);return}
 if(k==='duckvote'){put(thing(k),q.x-6,y+2,z*.95);for(let i=0;i<3;i++)put(thing('duck'),q.x+38+i*13+sin(t*.8+i)*2,y+3-abs(sin(t*3+i))*1.5,z*.6,0,-1);return}
 if(k==='duckhat'){put(thing(k),q.x+sin(t*.5)*10,y+3,z,0,cos(t*.5)>0?1:-1);return}
 if(k==='goatmin'||k==='chick'||k==='hen'||k==='catcop'||k==='robot'){const b=still0?0:abs(sin(t*2+q.i));put(thing(k),q.x,y,z*(1-b*.02),wob);return}
 if(k==='egg'){put(thing(k),q.x,y,z,still0?0:sin(t*2.5)*max(0,sin(t*.7))*.12);return}
 put(thing(k),q.x,y,z,/snow|tele|statue|lib|school|four|wall|gate|thea|door|observ|green|oven|bath|chair|nobody|hole|toast/.test(k)?0:wob*.7);
 if(/oven|toast|volcano|souphour/.test(k)&&!still0)for(let i=0;i<3;i++){const u=(t*.35+i/3)%1;g.globalAlpha=1-u;D(`0o ${q.x+sin(u*5+i)*4+(k==='oven'?10:0)} ${y-30-u*26} ${2+u*4}`,.9);g.globalAlpha=1}}
/* ---------- sound: a small brass band that has only one member */
let AC=null,out,muted=false,nz=null;const wake=()=>{if(muted||!alive)return;if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();out=AC.createGain();out.gain.value=.55;const c=AC.createDynamicsCompressor();out.connect(c);c.connect(AC.destination);const n=AC.sampleRate*.6|0;nz=AC.createBuffer(1,n,AC.sampleRate);const d=nz.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1}catch{AC=null;return}}if(AC.state!=='running')AC.resume().catch(()=>{})};
const tone=(f,t=0,d=.15,v=.12,type='triangle',f2)=>{if(!AC||muted||AC.state!=='running')return;const o=AC.createOscillator(),a=AC.createGain(),n=AC.currentTime+max(0,t);o.type=type;o.frequency.setValueAtTime(f,n);if(f2)o.frequency.exponentialRampToValueAtTime(f2,n+d);a.gain.setValueAtTime(.0001,n);a.gain.linearRampToValueAtTime(v,n+.012);a.gain.exponentialRampToValueAtTime(.0004,n+d);o.connect(a);a.connect(out);o.start(n);o.stop(n+d+.03)};
const hiss=(t=0,d=.08,v=.12,f=1800,q=.8,type='bandpass')=>{if(!AC||muted||AC.state!=='running')return;const s=AC.createBufferSource(),b=AC.createBiquadFilter(),a=AC.createGain(),n=AC.currentTime+max(0,t);s.buffer=nz;b.type=type;b.frequency.value=f;b.Q.value=q;a.gain.setValueAtTime(v,n);a.gain.exponentialRampToValueAtTime(.0004,n+d);s.connect(b);b.connect(a);a.connect(out);s.start(n,Math.random()*.3,d+.02)};
const N=n=>261.63*Math.pow(2,n/12);
const SND={tap(){tone(520,0,.06,.09)},lean(k){tone(300+k*160,0,.05,.05,'sine')},thump(){tone(150,0,.2,.42,'sine',55);hiss(0,.09,.3,500,.6);hiss(.01,.05,.12,2600)},none(){tone(190,0,.12,.12,'square',150);tone(160,.1,.14,.1,'square',120)},pop(){tone(340,0,.1,.13,'sine',760)},coin(n=1){for(let i=0;i<min(n,7);i++){tone(1180+i*60,i*.06,.12,.07,'square');tone(1760+i*60,i*.06+.03,.15,.05,'square')}},
 voice(i,n=5){const f=170+(i*73%11)*24;for(let k=0;k<n;k++)tone(f*(1+((i*7+k*5)%6)*.07),k*.075,.07,.07,i%3?'triangle':'square')},joy(n){for(let i=0;i<min(6,n);i++)tone(N([12,16,19,24,28,31][i]),i*.055,.16,.07)},grump(){tone(150,0,.2,.1,'sawtooth',110);tone(130,.12,.24,.09,'sawtooth',90)},fan(k=1){[[0,0],[4,.11],[7,.22],[12,.33],[7,.5],[12,.6]].forEach(([n,t])=>{tone(N(n),t,.24,.12*k,'sawtooth');tone(N(n-12),t,.24,.08*k,'square')})},rare(){for(let i=0;i<14;i++)tone(N([0,4,7,11,14,16,19,23,26,28,31,35,38,40][i]),i*.055,.5,.07,'triangle');hiss(0,.9,.05,6000,1)},page(){hiss(0,.11,.14,2400,.6);hiss(.05,.09,.09,3600,.6)},toot(){tone(196,0,.5,.13,'sawtooth');tone(247,0,.5,.09,'sawtooth')},flag(){hiss(0,.05,.07,3200,1.5)},cut(){hiss(0,.14,.2,3000,1.2);tone(700,0,.09,.06,'sine',300)},boom(){tone(90,0,.5,.3,'sine',35);hiss(0,.5,.2,700,.5)},beat(p){tone(p?1040:660,0,.09,.12);if(p)tone(1560,.02,.14,.08)},stone(i){tone(420+i*9,0,.06,.1,'sine',300);hiss(0,.03,.07,1500)}};
/* the tune: oom-pah, and it changes with the laws */
let mT=0,mB=0,MEL=[];const KEYS=[[0,132],[5,118],[-2,104],[-3,92],[3,124],[2,112]],CH=[[0,4,7],[5,9,12],[7,11,14],[0,4,7],[9,12,16],[5,9,12],[7,11,14],[0,4,7]];
const makeTune=()=>{const q={r:((S?S.term:0)+1)*977+(S?S.gen*31:0)},sc=[0,2,4,5,7,9,11,12,14,16];MEL=[];let n=4;for(let b=0;b<32;b++){const c=CH[(b>>2)%8],strong=b%2===0;if(rnd(q)<.24&&!strong){MEL.push(null);continue}if(strong){const o=c.map(x=>x%12);let best=n;for(let i=0;i<sc.length;i++)if(o.includes(sc[i]%12)&&abs(i-n)<=2&&(best===n||rnd(q)<.5))best=i;n=best}else n=min(9,max(0,n+(rnd(q)<.5?-1:1)));MEL.push(sc[n])}};
function music(){if(!AC||muted||AC.state!=='running')return;const now=AC.currentTime;if(mT<now-.3)mT=now+.1;while(mT<now+.25){const [key,bpm]=KEYS[S.term%6],e=30/bpm,t=mT-now,c=CH[(mB>>2)%8],P0=S.props,soft=mode==='aff'?.5:1,wh=P0.whisper?.45:1,v=soft*wh,b=mB%32,swing=mB%2?e*.12:0;
 if(mB%2===0)tone(N(key+(mB%4?c[2]:c[0])-24),t,.2,.14*v,'triangle');else for(const x of c)tone(N(key+x-12)+.4,t+swing,.09,.022*v,'sawtooth');
 const rest=(mB>>5)%3===2,m=MEL[b];if(m!=null&&!rest)tone(N(key+m),t+swing,.22,.05*v,P0.piano?'triangle':'square');if(rest&&P0.bandst&&m!=null)tone(N(key+m-12),t+swing,.26,.05*v,'sawtooth');if(P0.disco){if(mB%2===0)tone(110,t,.1,.14*v,'sine',45);else hiss(t,.03,.04*v,7000)}else if(mB%4===2)hiss(t,.04,.025*v,4200);
 if(P0.duckvote&&mB%32===30){tone(420,t,.08,.05*v,'sawtooth',300);tone(400,t+.1,.08,.05*v,'sawtooth',280)}if(P0.fountain&&mB%16===11)tone(N(key+28),t,.3,.02,'sine');mB++;mT+=e+(mB%2?swing:-swing)*0}}
/* ---------- the desk: who is there, what lies left and right, and what happens then */
let S,T=0,alive=true,mode='walk',mt=0,R=null,lean=0,leanV=0,TK=null,pr=null,shake=0,popShow=41,popT=9,coinShow=0,coinT=9,prevFlags=null,prevSide=0,hintT=0,FX=[],CAP='',AF=null,cardUp=0,nope=0,wipe=0,wipeC=null,quiet=0;
const KEY='population-forty-one-1',$=i=>document.getElementById(i);const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({v:1,mute:muted,s:S}))}catch{}};
const load=()=>{let o=null;try{o=JSON.parse(localStorage.getItem(KEY))}catch{}muted=!!(o&&o.mute===true);S=mend(o&&o.s)||fresh((Math.random()*2**31)|0)};
const tut=b=>!!(S.tut&1<<b),done=b=>{if(!tut(b)){S.tut|=1<<b;hintT=0}};
const say2=t=>{const e=$('say');if(e.textContent!==t)e.textContent=t};
/* words that fit their box */
const WR=new Map();const wrap=(t,W,px,font='',nb=0)=>{const id=t+W+px+font+nb;let a=WR.get(id);if(a)return a;g.font=`${font} ${px}px Georgia,'Times New Roman',serif`;a=[];let l='';for(const x of t.split(' ')){const n=l?l+' '+x:x;if(g.measureText(n).width>W&&l){a.push(l);l=x}else l=n}a.push(l);if(a.length>1&&a.length<5&&!nb){/* lines of about the same length */for(let k=W*.96;k>W*.45;k-=W*.04){const b=wrap(t,k,px,font,1);if(b.length>a.length||b.some(z=>g.measureText(z).width>W))break;a=b}}if(WR.size>900)WR.clear();WR.set(id,a);return a};
/* TS: words grow along in a big window */let TS=1;const text=(t,x,y,W,px,o={})=>{let s=px>11&&px<22?px*TS:px,a=wrap(t,W,s,o.f);while(o.H&&a.length*s*1.24>o.H&&s>13){s-=.5;a=wrap(t,W,s,o.f)}g.font=`${o.f||''} ${s}px Georgia,'Times New Roman',serif`;g.textAlign=o.al||'center';g.textBaseline='middle';const lh=s*1.24,y0=o.top?y+lh/2:y-(a.length-1)*lh/2;if(o.halo){g.lineWidth=o.halo;g.strokeStyle=P;g.lineJoin='round';a.forEach((l,i)=>g.strokeText(l,x,y0+i*lh))}g.fillStyle=o.c===B&&B===INKS[S.term%6][1]?BT:o.c||A;a.forEach((l,i)=>g.fillText(l,x,y0+i*lh));return a.length*lh};
/* one stamp: teeth, picture, name, price */
const teeth=(W,H)=>{const id='z'+W+','+H;let p=P2.get(id);if(p)return p;p=new Path2D();const r=3.1,nx=Math.round(W/9.5),ny=Math.round(H/9.5),dx=W/nx,dy=H/ny;p.moveTo(-W/2,-H/2);for(let i=0;i<nx;i++){const x=-W/2+(i+.5)*dx;p.lineTo(x-r,-H/2);p.arc(x,-H/2,r,Math.PI,0,true)}p.lineTo(W/2,-H/2);for(let i=0;i<ny;i++){const y=-H/2+(i+.5)*dy;p.lineTo(W/2,y-r);p.arc(W/2,y,r,-Math.PI/2,Math.PI/2,true)}p.lineTo(W/2,H/2);for(let i=nx-1;i>=0;i--){const x=-W/2+(i+.5)*dx;p.lineTo(x+r,H/2);p.arc(x,H/2,r,0,Math.PI,true)}p.lineTo(-W/2,H/2);for(let i=ny-1;i>=0;i--){const y=-H/2+(i+.5)*dy;p.lineTo(-W/2,y+r);p.arc(-W/2,y,r,Math.PI/2,-Math.PI/2,true)}p.closePath();P2.set(id,p);return p};
function stamp(x,y,W,H,o,k=1,r=0,q={}){g.save();g.translate(x,y);g.rotate(r);g.scale(k,k);const p=teeth(W,H);g.save();g.translate(3,5);g.fillStyle='rgba(20,30,30,.28)';g.fill(p);g.restore();g.fillStyle=q.hot?mix(P,'#ffffff',.55):P;g.fill(p);g.lineWidth=1.3;g.strokeStyle=A;g.stroke(p);const th=min(44*TS,H*.34),ih=H-th-18;g.lineWidth=q.hot?2.6:1.4;g.strokeStyle=q.hot?B:A;g.strokeRect(-W/2+8,-H/2+8,W-16,H-16);const pic=picOf(o),price=costs(o.e),gain=/\$(\d+)/.exec(o.e);
 g.save();g.beginPath();g.rect(-W/2+9,-H/2+9,W-18,ih);g.clip();g.fillStyle=ink('d');g.fillRect(-W/2+9,-H/2+9,W-18,ih);g.fillStyle=mix(P,'#ffffff',.35);g.beginPath();g.ellipse(0,-H/2+9+ih*.56,W*.36,ih*.46,0,0,TAU);g.fill();const z=min((W-26)/44,ih/43)*(pic==='whale'?.72:pic==='hen'?.82:pic==='duckvote'||pic==='kite'?.86:1);if(q.flip){g.translate(0,-H/2+9+ih*.5);g.rotate(Math.PI);g.translate(0,ih*.4)}else g.translate(0,-H/2+9+ih*.9);if(pic==='duckvote')g.translate(-10*z,0);if(pic==='hen')g.translate(0,2);g.scale(z*(1+(q.hot?sin(T*6)*.03:0)),z);D(ART[pic]||ART.box);g.restore();
 text(o.n,0,H/2-th/2-7,W-20,14.5,{H:th-2,f:'bold'});if(price||gain){const bad=price>S.coins,t=(gain?'+':'−')+(price||gain[1]);g.fillStyle=bad?A:BT;g.beginPath();g.arc(W/2-17,-H/2+18,16*TS,0,TAU);g.fill();g.lineWidth=2;g.strokeStyle=P;g.stroke();text(t,W/2-17,-H/2+19,60,15,{c:P,f:'bold'});if(bad)D(`2l M${-W/2+14} ${-H/2+14}L${W/2-14} ${H/2-40}`,3)}g.restore()}
const postmark=(x,y,k,r)=>at(x,y,k,()=>{g.globalAlpha=.86;g.strokeStyle=A;g.lineWidth=2.6;for(const q of[31,24]){g.beginPath();g.arc(0,0,q,0,TAU);g.stroke()}for(let i=0;i<4;i++){g.beginPath();g.moveTo(31,-12+i*8);for(let j=0;j<4;j++)g.quadraticCurveTo(36+j*12,-17+i*8,42+j*12,-12+i*8);g.stroke()}text('NEARLY',0,-6,60,11,{f:'bold'});text('ISSUED',0,8,60,10,{f:'bold'});g.globalAlpha=1},r);
/* the drawn hand: shows the next move once, without a word */
const HAND='0pM-5 26V8L-13 1C-16-3-12-7-8-5L-4-2V-21C-4-26 3-26 3-21V-6C5-9 10-8 10-4C12-7 17-5 17-1C20-3 24-1 23 4V15C23 21 20 23 19 28Z|1l M3-6V3M10-4V4M17-1V5|2p M-6 26H20V34H-6Z';
const hand=(x,y,k)=>at(x,y,1.15*(k?1:1.08),()=>D(HAND,2),-.12);
const who=q=>q.who==='ghost'?null:q.who==='queen'?QUEEN:q.who==='king'?KING:folk(S)[WHO[q.who]].look,KING='r1 4p 8 b 8b milk',nameOf=q=>q.who==='ghost'?'A polite ghost':q.who==='queen'?'The Queen of Slightly':folk(S)[WHO[q.who]].n;
const stX=i=>w/2+(i?1:-1)*(min(w/2-15,U*188)-SW/2),stY=()=>uiY+U*8+SH/2;
/* what's next */
function go(){if(S.fin===1){startEnd();return}if(S.done){termCard();return}if(!S.now)next(S);save();R=null;TK=null;hi=-1;lean=leanV=0;CAP='';AF=null;pr=null;hintT=0;prevFlags=null;prevSide=0;look(195,250,1);for(const p of W41){p.call=null;p.waving=0;p.fixed=0;p.hide=0}const k=S.now.k;peace(S);cardUp=CARD[S.now.card]?1:0;
 if(k==='S'){mode='walk';mt=0;const p=W41[WHO[S.now.who]];if(p){p.hide=1}}else{mode='aff';mt=0;AF=AFF[k](S.now)}}
const look=(x,y,z)=>{cam.tx=x;cam.ty=y;/* a big window shows enough from further away */cam.tz=w>900?1+(z-1)*.5:z;if(w>900)cam.tx=195+(x-195)*.6};
const petX=()=>w/2+(mode==='walk'?(1-ease(mt/.5))*-w*.62:0)+lean*22*U;const ease=t=>t<0?0:t>1?1:1-(1-t)**3;
function commit(side){if(mode!=='ask')return;const q=S.now,o=side?q.R:q.L;if(!can(S,o)){SND.none();nope=.5;coinT=0;lean=0;return}
 TK=null;hi=-1;cardUp=0;const was={pop:people(S)};R=choose(S,side);R.was=was;R.from=[stX(side)+lean*8,stY()];save();done(0);done(1);mode='issue';mt=0;prevFlags=null;SND.lean(1);say2(o.n+'. '+R.t)}
/* where in the country it happens */
const spot=R=>{const k=R.add;if(k){const q=PROP[k];if(k==='disco')return[142,130,1.45];if(k==='bridge')return[330,310,1.7];if(k==='slide')return[108,295,1.7];if(k==='cable')return[300,262,1.3];if(k==='windmill')return[q.x,LY[2]-20,1.7];if(typeof q.at==='number')return[q.x,LY[q.at]-14,1.8];if(q.at==='sky')return[q.x-30,q.y+50,1.25];if(q.at==='sea')return[q.x,q.y-22,1.6];return[195,270,1.2]}let b=-1,v=.4;R.d.forEach((x,i)=>{if(abs(x)>v&&!S.gone[i]&&!W41[i].hide){v=abs(x);b=i}});return b>=0?[W41[b].x,footY(W41[b])-14,1.55]:[195,270,1.15]};
const react=(d,near)=>{let up=0,dn=0;W41.forEach(p=>{const x=d[p.i];if(S.gone[p.i])return;if(x>.2){p.emo=1;p.et=1.8+Math.random()*.8;up++}else if(x<-.2){p.emo=-1;p.et=2.2+Math.random();dn++}});if(up)SND.joy(up);if(dn>up)SND.grump();return[up,dn]};
function show(){mode='show';mt=0;const [x,y,z]=spot(R);look(x,y,z);if(R.add){born[R.add]=T+.15;SND.pop();const q=PROP[R.add];for(const p of W41)if(p.lv===q.at&&!p.on&&!p.call&&abs(p.x-q.x)<24){const s=p.x<q.x?-1:1;p.tl=p.lv;p.tx=max(LX[p.lv][0]+4,min(LX[p.lv][1]-4,q.x+s*(28+(p.i%3)*5)));p.wait=5}}R.n=react(R.d);if(R.coins>0)SND.coin(R.coins);if(R.coins||R.pay)coinT=0;if(R.add&&!still0)for(let i=0;i<14;i++)FX.push({x,y:y+8,vx:(Math.random()-.5)*70,vy:-30-Math.random()*50,t:.9,k:i%2});const p=W41[WHO[R.who]];if(p){p.hide=0}if(R.stamp&&R.stamp.mis)SND.rare();if(R.left)SND.toot();bakeAlb()}
/* the long way out: what else happened, in words short enough for a flag */
const news=R=>{const F=folk(S);if(R.left)return F[R.left[0]].n+' took the ferry to Slightly.';if(R.packs)return F[R.packs[0]].n+' is packing a suitcase!';return''};
/* touch. Only sideways and taps: up and down belong to whoever wants to leave */
let D0=null;
const nearFolk=(x,y)=>{let b=null,v=30;for(const p of W41){if(p.hide||S.gone[p.i])continue;const X=wx(p.x),Y=wy(footY(p)-13),d=Math.hypot((x-X)*1.1,(y-Y)*.8)-(S.think.includes(p.i)||S.pack[p.i]?9:0);if(Y>uiY+30*U&&abs(x-w/2)<60*U)continue;if(d<v){v=d;b=p}}return b};
const onStamp=(x,y)=>{for(const i of[0,1])if(abs(x-stX(i))<SW/2+4&&abs(y-stY())<SH/2+6)return i;return-1};
function down(x,y){wake();hintT=0;if(D0)return;D0={x,y,x0:x,t:T,on:-1};if(mode==='aff'){AF.down&&AF.down(x,y);return}if(mode==='ask'){D0.on=onStamp(x,y);if(D0.on>=0){D0.aim=D0.on?.82:-.82;SND.tap()}}else if(mode==='show'&&mt>.55){D0.skip=1}}
function move(x,y){if(!D0)return;if(!D0.free&&T-D0.t<.25&&abs(y-D0.y)>8&&abs(y-D0.y)>abs(x-D0.x)){drop();return}/* it turned into a long stroke up or down: they want to leave, so nothing is decided */if(abs(y-D0.y)>70&&abs(y-D0.y)>abs(x-D0.x)*1.3){drop();return}if(abs(x-D0.x)>7)D0.free=1;D0.nx=x;if(mode==='aff'){AF.move&&AF.move(x,x-D0.x0);return}if(mode==='ask'&&abs(x-D0.x)>7){D0.on=-1;D0.aim=max(-1,min(1,(x-D0.x)/(64*max(U,.85))))}}
function up(x,y){const d=D0;D0=null;if(!d)return;if(mode==='aff'){AF.up&&AF.up(x,y,d);return}
 if(mode==='show'&&d.skip&&mt>.55){go();return}if(mode!=='ask')return;
 if(d.on>=0){lean=d.on?.8:-.8;commit(d.on);return}if(d.aim!=null){if(abs(d.aim)>.68)commit(d.aim>0?1:0);return}
 if(T-d.t<.6){if(cardUp){cardUp=0;SND.page();return}const p=nearFolk(d.x,d.y);if(p)listen(p.i);else if(TK){TK=null;hi=-1;look(195,250,1)}else if(abs(d.x-w/2)<50*U&&d.y>uiY){SND.voice(WHO[S.now.who]||7,6);talkT=1}}}
function drop(){const d=D0;D0=null;if(mode==='aff'&&d&&AF.cancel)AF.cancel()}
let talkT=0;
function listen(i){const r=talk(S,i),p=W41[i];TK={i,...r,t0:T};hi=i;SND.voice(i,7);done(1);if(r.k==='stay')done(2);p.waving=1;p.et=0;p.emo=0;setTimeout(()=>{p.waving=0},1600);look(195+(p.x-195)*.5,250+(footY(p)-14-250)*.4,1.28);save();say2(folk(S)[i].n+': '+r.t)}
function key(e){const k=e.key;if(card){if(k==='Escape'&&card.x)card.x();return}if(k==='ArrowLeft'||k==='ArrowRight'){e.preventDefault();wake();const s=k==='ArrowRight'?1:0;if(mode==='ask'){if(prevSide===(s?1:-1)&&keyAim){keyAim=0;lean=s?.8:-.8;commit(s)}else keyAim=s?1:-1}else if(mode==='aff'&&AF.key)AF.key(s?1:-1)}else if(k===' '||k==='Enter'){if(document.activeElement&&document.activeElement.tagName==='BUTTON')return;e.preventDefault();wake();if(mode==='ask'&&keyAim){const s=keyAim>0?1:0;keyAim=0;commit(s)}else if(mode==='ask'&&S.think.length)listen(S.think[0]);else if(mode==='show'&&mt>.5)go();else if(mode==='aff'&&AF.key)AF.key(0)}}
let keyAim=0;
/* ---------- each frame */
function tick(dt){T+=dt;mt+=dt;hintT+=dt;talkT=max(0,talkT-dt);shake=max(0,shake-dt*3);nope=max(0,nope-dt);popT+=dt;coinT+=dt;wipe=max(0,wipe-dt*1.5);
 const f=1-Math.exp(-dt*(mode==='show'?5:6));cam.x+=(cam.tx-cam.x)*f;cam.y+=(cam.ty-cam.y)*f;cam.z+=(cam.tz-cam.z)*f;const mid=(inT+58+(mode==='show'?uiY+60*U:uiY))/2,z=min(1,max(0,(cam.z-1)/.35)),rest=oy+cam.y*K;cam.py=rest+(mid-rest)*z*.8;
 for(const p of W41){stroll(p,dt);if(p.et>0){p.et-=dt;if(p.et<=0)p.emo=0}}
 const aim=D0&&D0.aim!=null?D0.aim:keyAim*.85;if(mode==='ask'){lean+=(aim-lean)*(1-Math.exp(-dt*18));const s=lean>.3?1:lean<-.3?-1:0;if(s!==prevSide){prevSide=s;if(s){SND.lean(s>0?1.5:1);const o=s>0?S.now.R:S.now.L;prevFlags=feel(S,o.e,S.now.who);if(S.known.some(Boolean))SND.flag();if(TK){TK=null;hi=-1;look(195,250,1)}}else prevFlags=null}if(TK&&T-TK.t0>min(7,2.6+TK.t.length*.05)){TK=null;hi=-1;look(195,250,1)}}
 if(mode==='walk'&&mt>.5){mode='ask';mt=0;SND.voice(WHO[S.now.who]??9,6);talkT=.9;say2(nameOf(S.now)+': '+S.now.say+' '+S.now.L.n+', or '+S.now.R.n+'?')}
 if(mode==='issue'){if(mt>.24&&!R.hit){R.hit=1;shake=1;SND.thump()}if(mt>1.05){show()}}
 if(mode==='show'){const n=R.stamp&&R.stamp.mis?5.2:news(R)?4.6:3.4;if(mt>n&&!D0&&!idle)go()}
 if(mode==='aff'&&AF&&!idle)AF.tick&&AF.tick(dt);if(mode==='end')endTick(dt);
 const pn=people(S);if(pn!==popShow&&(mode!=='issue')){popShow+=pn>popShow?1:-1;popT=0;tone(pn>popShow?700:300,0,.09,.1)}if(coinShow!==S.coins&&mode!=='issue'){const d=S.coins-coinShow;coinShow+=Math.sign(d)*max(1,abs(d)>>3)}
 for(const q of FX){q.t-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=130*dt}FX=FX.filter(q=>q.t>0)}
function world(dark){/* paper, sea, island, everybody */
 const z=1+(cam.z-1)*.35;const bx=min(0,max(w-z*w,w/2-z*(w/2+(cam.x-195)*K*.3))),yy=min(0,cam.py-z*(oy+cam.y*K));g.drawImage(bgC,bx,yy,w*z,h*z);g.fillStyle=P;const hz=yy+z*(oy+HZ*K);g.fillRect(0,hz+1,w,h);g.lineWidth=1.4;g.strokeStyle=A;g.beginPath();g.moveTo(0,hz);g.lineTo(w,hz);g.stroke();sea(T,hz+5);
 g.save();g.translate(w/2,cam.py);g.scale(K*cam.z,K*cam.z);g.translate(-cam.x,-cam.y);kingBoat();const PS=S.props;for(const k in PS)if(PROP[k].at==='sky')drawProp(k,T);
 const top=mode==='show'&&R.add in PS?R.add:null;g.drawImage(islC,0,88,islC.width/isK,islC.height/isK);if(PS.doors)drawProp('doors',T);if(PS.disco)drawProp('disco',T);beam(T);
 for(let l=3;l>=0;l--){for(const k in PS)if(PROP[k].at===l&&k!=='disco'&&k!=='doors'&&k!==top)drawProp(k,T);for(const p of W41)if(p.lv===l)drawFolk(p,T,mode==='ask'&&prevFlags||AF&&AF.flags);if(top&&PROP[top].at===l&&top!=='disco'&&top!=='doors'){const q=PROP[top],n=ease((mt-.1)/.4)*(1-ease((mt-2.6)/.6));if(n>0&&!/slide|bridge|cable|laundry/.test(top)){g.save();g.translate(q.x,LY[l]-16);g.fillStyle=P;g.globalAlpha=.8*n;g.beginPath();g.arc(0,0,30*n,0,TAU);g.fill();g.globalAlpha=n;g.fillStyle=B;g.rotate(still0?0:T*.5);for(let i=0;i<12;i++){g.rotate(TAU/12);g.beginPath();g.moveTo(-1.8,-31);g.lineTo(0,-31-9*n);g.lineTo(1.8,-31);g.fill()}g.restore()}g.save();g.translate(q.x,LY[l]);g.scale(1+.22*n,1+.22*n);g.translate(-q.x,-LY[l]);drawProp(top,T);g.restore()}}
 for(const k in PS)if(PROP[k].at==='all'||PROP[k].at==='sea')drawProp(k,T);birds();ferry();season();for(const q of FX)D(`${q.k?2:0}o ${q.x} ${q.y} ${1+q.t*2.4}`,.8);g.restore()}
const beam=t=>{if(S.props.disco||still0)return;const a=t*.5;for(const s of[0,Math.PI]){const c=cos(a+s);g.globalAlpha=.16*abs(c);g.fillStyle=B;g.beginPath();g.moveTo(142,121);g.lineTo(142+c*150,108);g.lineTo(142+c*150,136);g.fill()}g.globalAlpha=1};
/* the time of year, one for each issue: petals, nothing, leaves, snow, petals, stars of light on the water */
const season=()=>{const t=S.term%6;if(t===1||t===5||still0&&t!==3)return;const n=t===3?46:12;for(let i=0;i<n;i++){const v=t===3?14+i%4*5:10+i%3*4,y=70+((i*61.7+(still0?0:T*v))%350),x=((i*83.3+sin(T*.8+i)*12+(t===3?0:T*7))%430)-20;if(t===3)D(`0o ${x} ${y} ${1.5+i%3*.6}`,.7);else at(x,y,.3,()=>D(t===2?ART.leaf:'2o 0 0 5 3',2.4),T+i)}};
const birds=()=>{for(let i=0;i<3;i++){const x=((T*(9+i*3)+i*170)%520)-60,y=120+i*24+sin(T*.7+i)*8,f=sin(T*6+i*2)*3;D(`1l M${x-6} ${y-f}Q${x-3} ${y-3} ${x} ${y}Q${x+3} ${y-3} ${x+6} ${y-f}`,1.2)}};
/* a small boat far out. Every term it is a little nearer */
const kingBoat=()=>{if(S.fin)return;const t=S.term+(S.at/16),k=.12+t*.075,x=-6+t*8+sin(T*.1)*3;at(x,HZ+3+t*5+sin(T)*.6,k,()=>D(ART.boat,1.6))};
const ferry=()=>{const t=(T*.03)%1,x=372+sin(t*TAU)*70;at(x,414+sin(T*1.3)*1.2,.9,()=>D('2pM-22-7H22L16 3H-15Z|0r -12 -17 22 10|br 0 -26 6 9|1o -7 -12 1.8|1o -1 -12 1.8|1o 5 -12 1.8'),0,cos(t*TAU)>0?1:-1)};
function hud(){const y=inT+16,x=20;/* the value in the corner is how many live here */const k=1+max(0,.35-popT)*1.2;g.save();g.translate(x,y);g.scale(k,k);text(String(popShow),0,20,99,44,{al:'left',f:'bold',c:popT<.8?B:A,halo:6});g.restore();
 at(x+8,y+58,.62*(1+max(0,.3-coinT)),()=>D('2o 0 0 12|0o 0 0 7'));text(String(coinShow),x+20+(nope?sin(T*50)*4:0),y+59,99,20,{al:'left',f:'bold',c:nope?B:A,halo:5});
 const X=x+64,W=w-X-122;if(W>60&&cam.z<1.12){text('NEARLY',X+W/2,y+10,W,min(23,W/5.2),{f:'bold',halo:5});const Pn=PLAN[S.term].length,d=min(9,(W-18)/Pn),x0=X+W/2-d*Pn/2;for(let i=0;i<Pn;i++){const now=i===S.at,v=i===Pn-1;g.beginPath();if(v){at(x0+i*d+8,y+38,.34,()=>D(ART.box,2.5));continue}g.arc(x0+i*d+3,y+32,now?3.6:2.3,0,TAU);g.fillStyle=i<S.at?A:now?B:P;g.fill();g.lineWidth=1.1;g.strokeStyle=A;g.stroke()}}}
/* the lower part: person, two stamps, words */
function desk(){if(mode!=='walk'&&mode!=='ask'&&mode!=='issue')return;const q=S.now,Q0=q||null;const sh=U,e=mode==='issue'?mt:0,px=petX(),out0=e>.3?(e-.3)*2.2:0;
 /* the counter */const by=uiY+U*152;
 if(Q0||mode==='issue'){const wq=mode==='issue'?R.who:q.who,l=who({who:wq}),k=U*(l&&l[0]==='t'?1.38:l&&l[0]==='c'?1.75:1.52);g.save();g.translate(px+out0*w*.5*(R&&R.side?1:-1)*(e>.3?1:0),uiY+U*(174));if(!l){g.translate(0,sin(T*2)*4-10*U);g.scale(3.3*U,3.3*U);D(ART.ghost,.8)}else{g.scale(k,k);const m=mode==='issue'?1:TK?.2:prevFlags?.7:.35;person(l,{t:T,prop:1,talk:talkT>0,mood:m,lean:lean*1.6+(mode==='issue'&&mt<.5?0:0),blink:(T+3)%3.7<.12,walk:mode==='walk'||e>.45,arm:mode==='issue'?'up':0,hat:S.props.hats,moust:S.props.moust,bare:S.props.shoes,lw:2})}g.restore()}
 const a=mode==='walk'?ease((mt-.12)/.4):1;
 if(mode!=='issue')for(const i of[0,1]){const o=i?q.R:q.L,v=i?lean:-lean,z=1+max(0,v)*.14-max(0,-v)*.13,hot=v>.68;stamp(stX(i)+(1-a)*(i?1:-1)*140-(i?1:-1)*max(0,v)*8,stY()+(still0?0:sin(T*1.6+i*2)*1.6),SW,SH,o,z,(i?.035:-.035)*(1-max(0,v))+(v>.3&&!still0?sin(T*14)*.008:0),{hot})}
 else{const t=ease(mt/.22),tx=w/2,ty=uiY-30*U,[fx,fy]=R.from,o=R.o;let x=fx+(tx-fx)*t,y=fy+(ty-fy)*t,k=1.1+t*.55,r=0;if(mt>.8){const u=ease((mt-.8)/.25),s=spot(R);x+=(wx(s[0])-x)*u;y+=(wy(s[1])-y)*u;k*=1-u*.9;r=u*2}const hitk=R.hit?1+max(0,.12-(mt-.24))*1.6:1;if(R.stamp&&R.stamp.mis&&R.hit)rays(x,y,k);stamp(x,y,SW,SH,o,k*hitk,r,{flip:R.stamp&&R.stamp.mis});if(R.hit&&mt<.8)postmark(x+SW*.3,y-SH*.18,1.25*U*(1+max(0,.34-mt)*6),-.25)}
 if(mode!=='issue')words(by,a)}
const rays=(x,y,k)=>{g.save();g.translate(x,y);g.rotate(T*.6);g.fillStyle=B;for(let i=0;i<14;i++){g.rotate(TAU/14);g.globalAlpha=.75;g.beginPath();g.moveTo(-9,-60);g.lineTo(0,-150*k*.9);g.lineTo(9,-60);g.fill()}g.globalAlpha=1;g.restore()};
const plate=(x,y,W,H)=>{g.fillStyle='rgba(20,30,30,.25)';g.fillRect(x+3,y+4,W,H);g.fillStyle=P;g.fillRect(x,y,W,H);g.strokeStyle=A;g.lineWidth=2;g.strokeRect(x,y,W,H);g.lineWidth=.8;g.strokeRect(x+3.5,y+3.5,W-7,H-7)};
const BW=()=>min(w-30,372*max(1,U)),BH=()=>max(78,U*86);
function words(by,a=1){const W=BW(),H=BH(),x=w/2-W/2,y=by+(1-a)*60;plate(x,y,W,H);if(TK){const f=folk(S)[TK.i];g.save();g.beginPath();g.rect(x+5,y+5,62*TS,H-10);g.clip();g.fillStyle=ink('d');g.fillRect(x+5,y+5,62*TS,H-10);g.translate(x+5+31*TS,y+H+TS*(f.look[0]==='c'?6:f.look[0]==='t'?52:f.look[0]==='s'?18:36));g.scale(.98*TS,.98*TS);person(f.look,{t:T,talk:T-TK.t0<1.2,mood:TK.k==='mad'?-1:TK.k==='grudge'?-.6:.6,blink:(T+1)%3.1<.12,hat:S.props.hats,moust:S.props.moust});g.restore();g.strokeStyle=A;g.lineWidth=1.2;g.strokeRect(x+5,y+5,62*TS,H-10);
  text(f.n,x+13+62*TS,y+16,W-98-62*TS,14,{al:'left',f:'bold',c:B});let ix=x+W-15;for(const [k,n]of[[f.no,1],[f.like[1],0],[f.like[0],0]]){at(ix-7,y+24,.52,()=>D(ART[ICON[k]],2));if(n)D(`2l M${ix-16} ${y+23}l18-15`,2.2);ix-=25}text(TK.t,x+13+62*TS,y+H/2+11,W-24-62*TS,15.5,{al:'left',H:H-32})}
 else if(CAP||mode==='show')text(CAP||R.t,w/2,y+H/2,W-26,18*max(.9,min(1.1,U)),{H:H-14});else{text(nameOf(S.now),w/2,y+15,W-20,13,{c:B,f:'bold'});text(S.now.say,w/2,y+H/2+8,W-24,18*max(.92,min(1.1,U)),{H:H-28})}}
/* the postcard from the man who went out for milk */
function postcard(){if(!cardUp||mode==='issue')return;const W=min(w-44,330),H=min(210,uiY-inT-84),x=w/2,y=inT+82+H/2;g.save();g.translate(x,y);g.rotate(-.03+sin(T)*.006);g.translate(-W/2,-H/2);plate(0,0,W,H);g.save();g.beginPath();g.rect(8,8,W*.42,H-16);g.clip();g.fillStyle=ink('a');g.fillRect(8,8,W*.42,H-16);D(`0r 8 ${H*.7} ${W*.42} ${H}`);at(8+W*.21,H-16,min(1.15,(H-20)/128),()=>person(KING,{t:T,mood:.3,prop:S.now.card>=4,umb:S.flags.umbrella&&S.now.card===4}));g.restore();text(CARD[S.now.card]||'',W*.45+W*.265,H*.56,W*.5,16,{H:H-52,f:'italic'});g.save();g.translate(W-26,24);g.scale(.3,.3);stamp(0,0,100,120,{n:'',e:'*crown'});g.restore();g.restore()}
function result(){if(mode!=='show')return;const a=ease(mt/.3);const n=news(R),by=uiY+U*152;g.save();g.translate(0,(1-a)*80);words(by);if(R.stamp&&R.stamp.mis)ribbon('A misprint! Very rare: 1 in '+SKEW,by-26);else if(n)ribbon(n,by-26);else if(R.stamp&&R.stamp.isNew)ribbon('New stamp: '+PROP[R.stamp.k].n,by-24,1);else if(R.peace)ribbon('Peace! They like each other now',by-26);g.restore()}
const ribbon=(t,y,q)=>{const px=q?14:16,z=15*TS;g.font=`bold ${px*TS}px Georgia,serif`;const W=min(w-30,g.measureText(t).width+34);D(`${q?0:6}pM${w/2-W/2} ${y-z}H${w/2+W/2}L${w/2+W/2-8} ${y}L${w/2+W/2} ${y+z}H${w/2-W/2}L${w/2-W/2+8} ${y}Z`,1.6);text(t,w/2,y+1,W-24,px,{f:'bold',c:q?A:P,H:30*TS})};
function hints(){if(mode==='aff'){AF.hint&&!D0&&hintT>1.8&&AF.hint(hintT-1.8);return}if(mode!=='ask'||D0||keyAim)return;const pk=S.pack.findIndex(Boolean);if(!tut(0)&&hintT>1.7){const t=(hintT-1.7)%2.4,u=ease((t-.3)/.9),s=Math.floor((hintT-1.7)/2.4)%2?1:-1;hand(w/2+s*(30+u*66)*U,uiY+44*U,t>.25&&t<1.6)}
 else if(!tut(1)&&S.n>=2&&S.think.length&&hintT>1.3){const p=W41[S.think[0]],t=(hintT*1.6)%1;hand(wx(p.x)+6,wy(p.top)+4+(t<.5?0:7),t>.5)}else if(tut(1)&&!tut(2)&&pk>=0&&hintT>1.5&&W41[pk].lv===0&&!W41[pk].go){const p=W41[pk],y=wy(footY(p)-12);if(y<uiY+30*U||abs(wx(p.x)-w/2)>70*U){const t=(hintT*1.6)%1;hand(wx(p.x),y+8+(t<.5?0:7),t>.5)}}}
function draw(){g=cx;g.setTransform(Q,0,0,Q,0,0);if(shake>0&&!still0)g.translate(sin(T*90)*shake*4,cos(T*70)*shake*4);
 if(AF&&AF.full)AF.full();else{world();if(!card||card.world)hud()}if(mode==='end')endDraw();else{desk();postcard();result();if(AF&&AF.draw)AF.draw()}hints();if(wipe>0&&wipeC){g.drawImage(wipeC,-((1-wipe)**2)*w*1.15,0,w,h)}g.setTransform(Q,0,0,Q,0,0);g.drawImage(frC,0,0,w,h)}
/* ---------- affairs of state: six other sorts of decision, and the vote. Each is a small object: draw, down, move, up, tick */
const endAff=(v,t)=>{R=finish(S,v);R.o=null;save();CAP=t(R);mode='show';mt=0;AF=null;D0=null;look(195,270,1.12);R.n=react(R.d);if(R.coins>0)SND.coin(R.coins);if(R.add){born[R.add]=T+.4;if(R.stamp&&R.stamp.mis)SND.rare()}coinT=0;if(R.left)SND.toot();bakeAlb();say2(CAP);if(S.now===null&&R.score>.85){SND.fan();boomAll(20)}};
const boomAll=n=>{if(still0)return;for(let i=0;i<n;i++)FX.push({x:60+Math.random()*270,y:140+Math.random()*180,vx:(Math.random()-.5)*60,vy:-40-Math.random()*50,t:.9+Math.random()*.5,k:i%2})};
/* each misdeed: what they hold when it comes out, and what is said */
const DIDP=[['cake','The cake is back. Well, half of it.'],['bell','The bell is asleep again. So is everybody.'],['brush','The lighthouse kept the face. It suits it.'],['duck','The ducks are out. One of them has a savings account now.'],['souphour','The fountain is water again. Mostly.'],['sock','The shoes are back. A few of them are even in pairs.']],did=q=>DIDP[max(0,DID.indexOf(q.did))];
const wedge=(x,y,r,a,b,k)=>{g.beginPath();g.moveTo(x,y);g.arc(x,y,r,a*TAU-Math.PI/2,b*TAU-Math.PI/2);g.closePath();if(k){g.fillStyle=ink(k);g.fill()}g.stroke()};
const title=(t,y,W=w-40)=>{ribbon(t,y)};
const byTopic=t=>folk(S).findIndex(f=>f.like[0]===t&&!S.gone[f.i]);
const AFF={
/* the year's money is a pie. Three people show how hungry they are; the knife goes round as you slide */
P(q){const F=q.t.map(t=>{const i=byTopic(t[0]);return i<0?0:i});let c=[],a=.12,a0=.12,held=0,fin=0,res=null;const cyy=()=>uiY+U*166,r=()=>U*78,px=i=>w/2+(i-1)*min(118*U*1.1,(w-60)/3),py=()=>uiY+U*52;
 return{draw(){const X=w/2,Y=cyy(),Z=r(),lo=c.length?c[0]:0,k=c.length<2?a:null;for(let i=0;i<3;i++){const act=i===c.length||c.length===1&&i===2&&0,sc=.92*U,x=px(i),ok=res?res[i]<.05?1:res[i]<.12?.2:-1:.4,l=folk(S)[F[i]].look;at(x-20*U,py()+10*U,sc,()=>person(l,{t:T+i,mood:ok,arm:res&&ok>.5?'up':0,lw:2.2,look:1}));/* how much they'd like */g.strokeStyle=A;g.lineWidth=1.5;const bx=x+26*U,b=py()-54*U+(act&&!still0?sin(T*5)*2:0),br=26*U;g.beginPath();g.arc(bx,b,br+5,0,TAU);g.fillStyle=act?mix(P,'#ffffff',.6):P;g.fill();g.lineWidth=act?3:1.4;g.strokeStyle=act?B:A;g.stroke();g.strokeStyle=A;g.lineWidth=1.2;g.setLineDash([2,3]);g.beginPath();g.arc(bx,b,br,0,TAU);g.stroke();g.setLineDash([]);const st=i===0?0:i===1?(c.length?c[0]:q.w[0]):(c.length>1?c[1]:q.w[0]+q.w[1]);wedge(bx,b,br,st,st+q.w[i],'2')}
   g.strokeStyle=A;g.lineWidth=2;g.beginPath();g.ellipse(X,Y+7,Z+13,Z+11,0,0,TAU);g.fillStyle=P;g.fill();g.stroke();g.beginPath();g.arc(X,Y,Z,0,TAU);g.fillStyle=ink('r');g.fill();g.stroke();for(let i=0;i<28;i++){const t=i/28*TAU;D(`0o ${X+cos(t)*(Z-2)} ${Y+sin(t)*(Z-2)} ${Z*.09}`,1.2)}
   g.lineWidth=1.6;if(c.length)wedge(X,Y,Z*.86,0,c[0],'0');if(c.length>1){wedge(X,Y,Z*.86,c[0],c[1],'s');wedge(X,Y,Z*.86,c[1],1,'0')}if(k!=null){wedge(X,Y,Z*.86,lo,a,'2');const t=a*TAU-Math.PI/2;at(X+cos(t)*Z*.98,Y+sin(t)*Z*.98,1.25*U,()=>D('0pM-3 4V-34C6-26 6-8 4 4Z|1r -4 3 9 20 3'),t+Math.PI/2)}},
  down(x){if(c.length<2){held=1;a0=a}},move(x,dx){if(!held)return;const lo=c.length?c[0]:0;const n=max(lo+.04,min(c.length?.96:.9,a0+dx/(w*.95)));if(Math.floor(n*24)!==Math.floor(a*24))SND.lean(n);a=n},
  up(x,y,d){if(!held)return;held=0;if(!d.free)return;c.push(a);SND.cut();done(3);a=min(.94,a+.12);if(c.length===2){fin=.0001;res=[c[0],c[1]-c[0],1-c[1]].map((g,i)=>abs(g-q.w[i]));SND.joy(res.filter(e=>e<.06).length*2)}},cancel(){if(held)a=a0;held=0},
  key(s){if(fin||c.length>1)return;const lo=c.length?c[0]:0;if(s)a=max(lo+.04,min(c.length?.96:.9,a+s*.02));else{held=1;this.up(0,0,{free:1})}},tick(dt){if(fin){fin+=dt;if(fin>1.6){fin=0;endAff(c,R=>R.score>.85?'A perfect cut! Everybody got what they were hungry for.':R.score>.5?'A decent pie. Somebody is still looking at the plate.':'Hm. Somebody got crumbs, and somebody can’t get up.')}}},
  hint(t){const u=ease((t%2.4)/1.1);hand(w/2-60*U+u*120*U,cyy()+30*U,t%2.4<1.4)}}},
/* somebody did it. Three people saw something. Tap the one it must be */
W(q){let s=-1,fin=0,won=0;const X=i=>w/2+(i-2)*min(74*U*1.1,(w-34)/5),Y=()=>uiY+U*186,KK=()=>min(1.02*U,(w-34)/5/66),btnY=()=>uiY+U*222;return{draw(){const H=U*64,y=uiY-U*36;plate(w/2-BW()/2,y-10*U,BW(),H+12*U);text('Who '+q.did+'?',w/2,y+4*U,BW()-20,15,{f:'bold',c:B});q.saw.forEach((v,i)=>{const cw=BW()/3,x=w/2-BW()/2+cw*(i+.5);g.save();g.beginPath();g.rect(x-cw/2+4,y+14*U,30*TS,U*48);g.clip();at(x-cw/2+4+15*TS,y+U*62+34*.55*TS,.5*TS,()=>person(folk(S)[v.who].look,{t:T+i,talk:(T+i)%4<1,mood:.3,lw:2.6}));g.restore();text(v.t,x+15*TS,y+U*36,cw-8-30*TS,14,{H:U*50})});
   q.line.forEach((i,j)=>{const on=s===j,g0=fin&&i===q.guilty;at(X(j),Y()-(on?8*U:0)+(g0?-abs(sin(T*9))*6:0),KK()*(on?1.12:1),()=>person(folk(S)[i].look,{t:T+j*2,mood:fin?(g0?-.5:.8):on?-.3:.3,arm:fin&&!g0?'wave':0,look:on?0:sin(T*.7+j)*1.2,hold:g0?did(q)[0]:0,lw:2.2}));if(on&&!fin)at(X(j),Y()-134*KK()+sin(T*6)*3,.8,()=>D('2pM0 0L-9-14H-4V-26H4V-14H9Z',1.6))});if(s>=0&&!fin){plate(w/2-92*U,btnY()-22*U,184*U,44*U);g.fillStyle=BT;g.fillRect(w/2-92*U+4,btnY()-22*U+4,184*U-8,44*U-8);text('It was you!',w/2,btnY(),170*U,19*max(.85,U),{c:P,f:'bold'})}},
  down(x,y){if(fin)return;if(s>=0&&abs(x-w/2)<96*U&&abs(y-btnY())<25*U){this.want=1;return}this.want=0;for(let j=0;j<5;j++)if(abs(x-X(j))<(X(1)-X(0))/2&&y>Y()-140*KK()&&y<Y()+12){this.pick=j;return}},
  up(){if(this.want){this.want=0;this.go()}else if(this.pick!=null){s=this.pick;this.pick=null;SND.voice(q.line[s],3);done(4)}},cancel(){this.want=0;this.pick=null},go(){if(s<0||fin)return;fin=.001;won=q.line[s]===q.guilty;SND.thump();shake=1;if(won)SND.fan(.8);else SND.grump()},key(d){if(fin)return;if(d){s=(s+d+5)%5;SND.tap()}else this.go()},
  tick(dt){if(fin){fin+=dt;if(fin>1.9){fin=0;endAff(q.line[s],R=>R.right?'Caught! '+did(q)[1]:folk(S)[q.guilty].n+' did it! '+folk(S)[q.line[s]].n+' is very, very offended.')}}},hint(t){const u=(t*1.4)%1;if(s<0)hand(X(Math.floor(t/1.4)%5),Y()-30*U+(u<.5?0:7),u>.5)}}},
/* a night with boats. They only dare to come on in the light */
T(q){let a=0,aim=0,a0=0,t=0,sv=0,lost=0,fin=0;const N=q.n,Bt=[];for(let i=0;i<N;i++)Bt.push({at:1+i*(4.3-min(1.4,S.term*.25)),x:((i*2.4+1.3)%5-2)/2.5,p:0,w:8.5,k:i,st:0});const hz=()=>inT+(uiY-inT)*.42,lx=()=>w/2,ly=()=>uiY+U*70,bx=b=>lx()+b.x*(w*.5-26)*(1-b.p*.72)*(.8+b.p*.2),by=b=>hz()+10+(ly()+16*U-hz())*b.p*.93;let bk=null;
 return{full(){if(!bk){const p=[A,B,P];night(true);const q0=bgC,hh=oy;bakeBack(true);bk=bgC;bgC=q0;[A,B,P]=p;night(false)}const p=[A,B,P];night(true);g=cx;g.setTransform(Q,0,0,Q,0,0);g.drawImage(bk,0,0,w,h);g.fillStyle=P;g.fillRect(0,hz(),w,h);g.strokeStyle=A;g.lineWidth=1.2;g.beginPath();g.moveTo(0,hz());g.lineTo(w,hz());g.stroke();
   for(let i=0,y=hz()+7;y<h;i++){const f=i/14,L=26+f*26,o=t*(5+i%3*3)*(i%2?1:-1)+i*17;g.globalAlpha=.5;g.lineWidth=.7+f*.5;g.beginPath();for(let x=-L+((o%L)+L)%L-L;x<w+L;x+=L){g.moveTo(x,y);g.quadraticCurveTo(x+L*.25,y-1.5-f*3,x+L*.5,y)}g.stroke();y+=6+f*6}g.globalAlpha=1;
   const lyy=ly()-62*U,an=a*1.02,R0=(ly()-hz())*1.12+40;g.fillStyle=B;for(const [d,o]of[[.2,.25],[.13,.4]]){g.globalAlpha=o;g.beginPath();g.moveTo(lx(),lyy);g.lineTo(lx()+sin(an-d)*R0*1.3,lyy-cos(an-d)*R0);g.lineTo(lx()+sin(an+d)*R0*1.3,lyy-cos(an+d)*R0);g.fill()}g.globalAlpha=1;
   for(const b of Bt){if(b.st!==1)continue;const x=bx(b),y=by(b),k=(.5+b.p*.75)*U;at(x,y+sin(T*2+b.k)*2,k*1.35,()=>D('2pM-18-8H18C15 0 11 1 8 1H-8C-13 1-16-3-18-8Z|0r -9 -17 15 9|1l M-13-8V-20|1o -3 -13 2'),sin(T*1.6+b.k)*.08);if(!b.lit){at(x+16*k,y-26*k,.9,()=>text(b.w<3.5?'!!':'?',0,0,40,22,{f:'bold',c:b.w<3.5?B:A,halo:4}))}else if(!still0)at(x+13*k,y-28*k,.36,()=>D(ART.heart,2))}
   /* our rock */const X=lx(),Y=ly();D(`cpM${X-120*U} ${Y+70*U}C${X-100*U} ${Y+18*U} ${X-46*U} ${Y+10*U} ${X-20*U} ${Y}H${X+20*U}C${X+46*U} ${Y+10*U} ${X+100*U} ${Y+18*U} ${X+120*U} ${Y+70*U}Z`,1.6);at(X-142*U,Y-197*U,U,()=>lighthouse());at(X+44*U,Y+22*U,.62*U,()=>person(folk(S)[1].look,{t:T,mood:.6,arm:'wave',lw:3}));[A,B,P]=p;night(false);},
  get aim(){return aim},draw(){const p=[A,B,P];const y=ly()+U*118;text('Every boat needs a light',w/2,inT+96,BW()-60,16,{f:'bold',halo:6});plate(w/2-BW()/2,y-22,BW(),46);for(let i=0;i<N;i++)at(w/2+(i-(N-1)/2)*min(38,(BW()-30)/N),y+11,.72,()=>{const b=Bt[i];g.globalAlpha=b.st===2?1:.35;D(b.st===3?ART.no:ART.boat,2);g.globalAlpha=1})},
  down(){a0=aim},move(x,dx){aim=max(-1,min(1,a0+dx/(w*.36)));done(5)},up(x,y,d){if(d&&!d.free){aim=max(-1,min(1,(x-lx())/(w*.42)));done(5)}},cancel(){aim=a0},key(s){if(s){aim=max(-1,min(1,aim+s*.16));done(5)}},
  tick(dt){if(!tut(5)&&t>2.2)return;t+=dt;a+=(aim-a)*(1-Math.exp(-dt*12));let open=0;for(const b of Bt){if(b.st===0){if(t>b.at){b.st=1;SND.toot()}else open++}if(b.st===1){open++;const dir=Math.atan2((bx(b)-lx())/1.3,-(by(b)-10-(ly()-62*U)));/* close to the rock the lamp can't look down that far: from there the harbor has them */b.lit=abs(dir-a*1.02)<.23||abs(dir)>1.24||b.p>.86;if(b.lit){b.p+=dt*.3;if(b.p>=1){b.st=2;sv++;SND.coin(2);SND.pop()}}else{b.w-=dt;if(b.w<=0){b.st=3;lost++;SND.none()}}}}if(!open&&!fin)fin=.001;if(fin){fin+=dt;if(fin>.9)endAff(sv,R=>R.score===1?'Every boat is in! They brought a chest up from the harbor wall.':R.score>.5?`${sv} of ${N} boats came in. The others are having breakfast in Slightly.`:'Most boats went to Slightly. They say it’s very well lit there.')}},
  hint(t){const u=sin(t*2);hand(w/2+u*80*U,ly()+60*U,1)}}},
/* the queen of Slightly buys. The more you ask, the less she smiles */
H(q){let v=.5,v0=.5,held=0,tr=3,fin=0,deal=0,face=.3,no=0;/* v: how much we ask */const cap=()=>1-q.min,X=()=>w/2,Y=()=>uiY+U*152,TX=i=>w/2-U*150+i*U*300;return{draw(){const m=max(-1,min(1,(cap()-v)*4.2+.12));face+=(m-face)*.12;const k=1.68*U;at(X()+(no?sin(no*26)*7:0),uiY+U*150,k,()=>person(QUEEN,{t:T,mood:fin&&deal?1:face,arm:fin&&deal?'up':0,blink:(T+2)%4<.12,lean:0,lw:2}));at(X()-U*128,uiY+U*96,2.1*U,()=>D(ART[q.good],1.2));text('for',X()-U*128,uiY+U*116,60,15,{f:'italic'});
   const W=BW(),y=Y();plate(w/2-W/2,y,W,BH());const x0=w/2-W/2+34,x1=w/2+W/2-34,yy=y+BH()*.62;g.lineWidth=5;g.strokeStyle=A;g.beginPath();g.moveTo(x0,yy);g.lineTo(x1,yy);g.stroke();const n=Math.round(4+v*9),kx=x0+(x1-x0)*v;for(let i=0;i<n;i++)at(X()+U*128+((i%2)*14-7)*U,uiY+U*(110-(i>>1)*8),1.25*U,()=>D('2o 0 0 8 4|0o 0 -1 4 1.6',1.2));g.beginPath();g.arc(kx,yy,19,0,TAU);g.fillStyle=BT;g.fill();g.lineWidth=2.6;g.stroke();text(String(n),kx,yy+1,40,18,{f:'bold',c:P});text(q.good==='hatpic'?'One of our hats':q.good==='fish'?'A barrel of our fish':q.good==='cheese'?'A wheel of our cheese':'One of our cakes',w/2,y+15,W-20,14,{f:'bold',c:B});for(let i=0;i<3;i++)at(x1-6-i*19,uiY+U*8,.5,()=>{g.globalAlpha=i<tr?1:.2;D(ART.shake,2);g.globalAlpha=1})},
  down(){held=1;v0=v},move(x,dx){if(fin||!held)return;const n=max(0,min(1,v0+dx/(BW()-68)));if(Math.round(n*9)!==Math.round(v*9))SND.lean(n*2);v=n},up(x,y,d){if(fin||!held)return;held=0;if(!d.free&&!(abs(x-(w/2-BW()/2+34+(BW()-68)*v))<30))return;done(6);if(v<=cap()){deal=1;fin=.001;SND.fan(.7)}else{tr--;no=.55;SND.grump();SND.voice(40,4);if(!tr)fin=.001}},cancel(){if(held&&!fin)v=v0;held=0},key(s){if(fin)return;if(s)v=max(0,min(1,v+s*.06));else{held=1;hintT=9;this.up(0,0,{free:1})}},
  tick(dt){no=max(0,no-dt);if(fin){fin+=dt;if(fin>1.5)endAff(deal?1-v:-1,R=>R.score>.8?'What a deal! She paid all she had in her crown.':deal?'Sold! She’s smiling. Perhaps a bit too much.':'“Too much!” said the queen, and left one coin for the tea.')}},hint(t){const u=sin(t*2);hand(w/2+u*70*U,Y()+BH()*.62+10,1)}}},
/* a parade with room for three */
F(q){const got=[];let press=-1,fin=0;const n=5,X=i=>w/2+(i-2)*(min(w-30,420*U)/5),Y=()=>uiY+U*70,sw=()=>min(78*U*1.1,(w-30)/5-6),AFo={flags:null,draw(){if(!fin){text('Pick three for the parade',w/2,uiY-U*2,BW(),16,{f:'bold',halo:6});q.t.forEach((t,i)=>{const at0=got.indexOf(i);if(at0>=0)return;stamp(X(i),Y()+(still0?0:sin(T*1.7+i)*2),sw(),U*118,{n:t[1],e:'*'+ICON[t[0]]},press===i?1.14:1,0,{hot:press===i})});for(let j=0;j<3;j++){const x=w/2+(j-1)*U*92,y=uiY+U*214;D(`0r ${x-38*U} ${y-20*U} ${76*U} 14|1o ${x-22*U} ${y} ${8*U}|1o ${x+22*U} ${y} ${8*U}`,1.8);if(got[j]!=null)at(x,y-20*U,1.3*U,()=>D(ART[ICON[q.t[got[j]][0]]]))}}
   else{const t=fin,y=uiY+U*150;plate(-20,y+8,w+40,16);got.forEach((i,j)=>{const x=-90*U+(t*150*U)-j*150*U;at(x,y+Math.abs(sin(t*6+j))*-4,1,()=>{D(`2r ${-46*U} ${-26*U} ${92*U} ${20*U}|1o ${-26*U} 0 ${10*U}|1o ${26*U} 0 ${10*U}|0o ${-26*U} 0 ${4*U}|0o ${26*U} 0 ${4*U}`,1.8);at(0,-27*U,2.4*U,()=>D(ART[ICON[q.t[i][0]]]));const p=folk(S)[(i*9+j*5+3)%41];at(-72*U,8*U,.75*U,()=>person(p.look,{t:T+j,walk:1,mood:1,arm:'wave',lw:2.6}))})})}},
  down(x,y){if(fin)return;for(let i=0;i<5;i++)if(!got.includes(i)&&abs(x-X(i))<sw()/2+3&&abs(y-Y())<U*62){press=i;SND.tap();AFo.flags=feel(S,q.t[i][0]+'2','');return}},move(){},
  up(x,y){if(press<0){const p=fin||x==null?null:nearFolk(x,y);if(p){const r=talk(S,p.i);TK={i:p.i,...r,t0:T};hi=p.i;SND.voice(p.i,6);ribT=T;save()}return}got.push(press);press=-1;AFo.flags=null;SND.thump();if(got.length===3){fin=.001;SND.fan();TK=null}},cancel(){press=-1;AFo.flags=null},key(s){if(fin)return;let i=press;if(s){do i=(i+s+5)%5;while(got.includes(i));press=i;AFo.flags=feel(S,q.t[i][0]+'2','')}else this.up()},
  tick(dt){if(TK&&T-TK.t0>5){TK=null;hi=-1}if(fin){fin+=dt;if(Math.random()<dt*9)boomAll(1);if(Math.floor(fin*3)!==Math.floor((fin-dt)*3))tone(N([0,4,7,12][Math.floor(fin*3)%4]),0,.15,.08,'sawtooth');if(fin>5)endAff(got,R=>R.score>.55?'Best parade ever! It went round the island twice. That took a minute.':'A nice parade. A bit of a yawn on the left side.')}},hint(t){const u=(t*1.4)%1;hand(X(2),Y()+20+(u<.5?0:7),u>.5)}};let ribT=0;const d0=AFo.draw;AFo.draw=()=>{d0();if(TK){words(uiY+U*152)}};return AFo},
/* a speech: every word wants to be said at the right moment */
G(q){const L=['My dear people','of this rock!','I promise','more soup','for everybody,','fewer holes','in the road,','longer naps,','taller hats,','and a moon','for every child!','Long live','our ducks!','Thank you!'],r={r:q.seed},M=L.slice(0,3).concat(L.slice(3,11).sort(()=>rnd(r)-.5)).slice(0,q.n-2).concat(['Long live','our ducks!']),V=.92-min(.3,S.term*.05),B0=[];let t=-1.6,x=0;M.forEach((m,i)=>{B0.push({m,at:i*V*1.25+(i%3===2&&S.term>3?-.2*V:0),h:0})});let hit=0,fin=0,cheer=0,un=null,Y=()=>uiY+U*98,sp=()=>150*U;return{draw(){const y=Y();plate(-20,y-32*U,w+40,64*U);g.beginPath();g.arc(w/2,y,46*U,0,TAU);g.fillStyle=ink(cheer>0?'s':'d');g.fill();g.lineWidth=3;g.strokeStyle=B;g.stroke();for(const b of B0){const X=w/2+(b.at-t)*sp()/V*.92;if(X<-90||X>w+120)continue;if(b.h>0){at(w/2+b.o,y-(T-b.h0)*60-10,1+(T-b.h0)*.4,()=>{g.globalAlpha=max(0,1-(T-b.h0)*1.3);text(b.m,0,0,110*U,20*U,{f:'bold',c:B,halo:5})});g.globalAlpha=1;continue}text(b.m,X,y,104*U,19*max(.8,U),{f:'bold',c:b.h<0?mix(A,P,.6):A})}
    for(let i=0;i<9;i++){const f=folk(S)[(i*4+q.seed)%41];at(w/2+(i-4)*min(44*U,(w-30)/9),uiY+U*226-(cheer>0?abs(sin(T*10+i))*12*U:0),.72*U,()=>person(f.look,{t:T+i,mood:cheer>0?1:hit/M.length>.4?.4:-.1,arm:cheer>0?'up':0,lw:2.8}))}at(w/2,y-40*U,1.1*U,()=>D('1l M0 0V-14|2o 0 -20 7 9|wl M-4-22h8M-4-18h8',1.4))},
  down(){let b=null,v=.36*V;for(const q of B0)if(!q.h&&abs(q.at-t)<v){v=abs(q.at-t);b=q}if(b){b.h=v<.13?2:1;b.o=(b.at-t)*sp()/V;b.h0=T;un=[b,v<.13?1:.7];hit+=un[1];cheer=.6;SND.beat(v<.13);SND.voice(30,2)}else{un=null;SND.none()}},up(){if(un)done(7);un=null},move(){},/* a stroke up or down takes the word back */cancel(){if(un){un[0].h=0;hit-=un[1];cheer=0;un=null}},key(){this.down();this.up()},
  tick(dt){if(!tut(7)&&t>-.06)return;t+=dt;cheer=max(0,cheer-dt);for(const b of B0)if(!b.h&&t-b.at>.36*V)b.h=-1;if(t>B0[B0.length-1].at+1.1&&!fin){fin=1;endAff(min(1,hit/M.length),R=>R.score>.85?'What a speech! Somebody fainted. In a good way.':R.score>.5?'A good speech. The middle was a bit soup.':'“Did he say hats or bats?” they asked. They clapped anyway.')}},hint(t){const u=(t*1.5)%1;hand(w/2+10,Y()+24+(u<.5?0:7),u>.5)}}},
/* the vote: everybody comes past. A wave wins over those who aren't sure */
V(q){const F=folk(S).filter(f=>!S.gone[f.i]),O=F.slice().sort((a,b)=>((a.i*17+S.term*5)%41)-((b.i*17+S.term*5)%41)),gap=()=>54*U,wv={};let un=-1,t=0,ph=0,res=null,n=0,cool=0,ct=0;const X=j=>min(w+30*U,w/2+330*U)+j*gap()-t*(gap()*(2.05)),Y=()=>uiY+U*170;return{get flags(){return null},get waved(){return Object.keys(wv).length},draw(){const y=Y();plate(-20,y+4,w+40,12);
   if(ph===0){text('The vote! Wave to those who aren’t sure',w/2,uiY+U*8,BW(),16,{f:'bold',halo:6});O.forEach((f,j)=>{const x=X(j);if(x<-50||x>w+50)return;const s=wv[f.i]?1:sure(S,f.i),W=wv[f.i];at(x,y+3-(W&&T-W<.7?abs(sin((T-W)*9))*14*U:0),.86*U*(1),()=>person(f.look,{t:T+j,walk:!(W&&T-W<.7),mood:s>0?1:s<0?-1:0,arm:W?'wave':0,hat:S.props.hats,moust:S.props.moust,umb:S.props.umb,bare:S.props.shoes,lw:2.5}));const Y2=y-(S.props.hats?138:f.look[0]==='t'?116:104)*U*.86-(S.props.umb?20*U:0);if(s>0)at(x,Y2,.72*U,()=>D(ART.heart));else if(s<0)at(x-5,Y2,1.2*U,()=>D('1l M-7 0c-3-4 2-7 5-5c0-5 8-5 7 0c5-1 5 5 1 5c-3 2-5-3-8 0c-2 2-4 1-5 0'));else{const b=still0?0:sin(T*6+j)*2;D(`0o ${x} ${Y2-6*U+b} ${13*U}`,2);text('?',x,Y2-5*U+b,30,20*U,{f:'bold',c:B})}});if(cool>0){at(w-56*U,uiY+U*225,1.3*U,()=>D(ART.wave),sin(T*20)*.2)}else at(w-56*U,uiY+U*225,1.1*U,()=>D(ART.wave))}
   else{const yes=res.y.filter((v,i)=>v===1).length,no=res.all-yes,cy=min(1,ct/2.6),a=Math.round(yes*cy),b=Math.round(no*cy);[[a,.27,'2','for you'],[b,.73,'1','for the empty chair']].forEach(([v,fx,k,t],q)=>{const x=w*fx,yy=uiY+U*150;D(`0pM${x-46*U} ${yy-96*U}H${x+46*U}L${x+40*U} ${yy}H${x-40*U}Z`,2.2);for(let i=0;i<v;i++)D(`${k}o ${x-30*U+(i%6)*12*U} ${yy-7*U-(i/6|0)*11*U} ${5.4*U}`,1);text(String(v),x,yy-116*U,90,34*U,{f:'bold',c:q?A:B,halo:6});text(t,x,yy+20*U,w*.42,16,{f:'bold',halo:5})})}},
  down(x,y){if(ph===1){if(ct>3.2)this.fin();return}if(cool>0)return;for(let j=0;j<O.length;j++){const f=O[j];if(abs(x-X(j))<gap()*.55&&y>Y()-150*U&&y<Y()+20){if(!wv[f.i]&&sure(S,f.i)<1){wv[f.i]=T;cool=.42;SND.pop();SND.voice(f.i,2);un=f.i}return}}},move(){},up(){if(un>=0)done(8);un=-1},cancel(){if(un>=0&&ph===0){delete wv[un];cool=0}un=-1},key(s){if(ph===1){if(ct>3.2)this.fin();return}const j=O.findIndex((f,j)=>abs(X(j)-w/2)<w*.4&&!wv[f.i]&&sure(S,f.i)===0);if(j>=0){this.down(X(j),Y()-30);this.up()}},
  tick(dt){cool=max(0,cool-dt);if(ph===0){if(!tut(8)&&O.some((f,j)=>!wv[f.i]&&sure(S,f.i)===0&&X(j)>w*.2&&X(j)<w*.8))return;t+=dt;if(X(O.length)<max(-30,w/2-420*U)){ph=1;const k={};for(const i in wv)k[i]=1;res=vote(S,k);save()}}else{const o=Math.floor(ct*16);ct+=dt;if(ct<2.6&&Math.floor(ct*16)!==o)SND.stone(o);if(ct>=2.7&&!n){n=1;if(res.win){SND.fan(1.1);boomAll(40)}else SND.toot();for(const p of W41){p.emo=1;p.et=4}}if(ct>5)this.fin()}},fin(){if(this.f)return;this.f=1;AF=null;termCard()},hint(t){const j=O.findIndex((f,j)=>!wv[f.i]&&sure(S,f.i)===0&&X(j)>30&&X(j)<w-30);if(ph===0&&j>=0){const u=(t*1.4)%1;hand(X(j)+4,Y()-40*U+(u<.5?0:7),u>.5)}}}}};
/* ---------- cards. Nothing scrolls: they shrink until they fit, or have pages */
let card=null;const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const pic=(W,H,f)=>{const q=canv(W*2,H*2),o=g;g=q.getContext('2d');g.scale(2,2);const z=TS;TS=1;f();TS=z;g=o;q.style.width=W+'px';q.style.height=H+'px';return q};
const tapOn=(b,f)=>{let d=null;b.addEventListener('pointerdown',e=>{wake();d=[e.clientX,e.clientY]});b.addEventListener('pointercancel',()=>{d=null});b.addEventListener('click',e=>{if(e.detail>0&&(!d||abs(e.clientY-d[1])>18))return;d=null;wake();f(e)});return b};
const closeCard=()=>{card=null;$('card').hidden=$('veil').hidden=true;$('card').replaceChildren()};
const openCard=(f,x)=>{card={re(){const C=$('card');C.replaceChildren();f(C);C.hidden=$('veil').hidden=false;place()},x};D0=null;card.re()};
function place(){const C=$('card');if(C.hidden)return;C.style.transform='';const a=inT+16,b=h-inB-20,H=C.offsetHeight,q=min(w>900?max(1,min(1.5,h/760)):1,(b-a)/(H+14)),t=a+max(7,(b-a-H*q)/2);C.style.top=t+'px';C.style.transformOrigin='50% 0';C.style.transform=`translateX(-50%) scale(${q})`}
const row=(...b)=>{const r=mk('div','row');r.append(...b);return r},btn=(t,f,c)=>tapOn(mk('button',c||'',t),f);
let page=0;function album(){page=0;const back=()=>{SND.page();closeCard()};SND.page();openCard(C=>{const have=PK.filter(k=>S.album[k]),pages=Math.ceil(PK.length/12);C.append(mk('h2','','Stamps of Nearly'));C.append(mk('p','',`${have.length} of ${PK.length}. Misprints: ${Object.keys(S.mis).length}. One in ${SKEW} is a misprint, and you never wait for more than ${SURE}.`));const G=mk('div','g');for(const k of PK.slice(page*12,page*12+12)){if(!S.album[k]){G.append(mk('div','s no','?'));continue}const s=mk('div','s'+(S.mis[k]?' mis':''));s.append(pic(54,48,()=>{const z=k==='whale'||k==='hen'?.72:k==='duckvote'?.8:1;if(S.mis[k]){g.translate(27,3);g.rotate(Math.PI)}else g.translate(k==='duckvote'?19:27,45);g.scale(z,z);D(ART[k])}),mk('b','',PROP[k].n));G.append(s)}C.append(G);C.append(row(btn('‹',()=>{page=(page+pages-1)%pages;SND.page();card.re()}),btn('Back',back,'go'),btn('›',()=>{page=(page+1)%pages;SND.page();card.re()})))},back)}
/* the end of a term */
function termCard(){const r=S.done;if(!r){go();return}mode='card';AF=null;TK=null;look(195,250,1);const last=S.term>=TERMS-1,go2=()=>{const from=canv(w,h);from.getContext('2d').drawImage(cv,0,0,w,h);closeCard();SND.page();if(last){S.done=null;S.fin=1;save();startEnd();return}newTerm(S);S.now=null;setInk(S.term);rebake();wipeC=from;wipe=still0?0:1;setFolk();makeTune();save();go()};
 openCard(C=>{C.append(pic(300,132,()=>{g.fillStyle=ink('d');g.fillRect(0,0,300,132);g.fillStyle=mix(P,'#ffffff',.3);g.beginPath();g.ellipse(150,80,120,62,0,0,TAU);g.fill();const F=folk(S),y=r.y;if(r.win){at(150,130,1.02,()=>person(PLAYER,{mood:1,arm:'up',still:1,crown:0}))}else at(150,130,1.02,()=>person(PLAYER,{mood:.8,arm:'wave',moust:1,still:1}));[3,9,18,24,35].forEach((i,j)=>at([38,82,214,258,284][j],130,.72,()=>person(F[i].look,{mood:1,arm:j%2?'wave':'up',lw:2.6,still:1})));at(66,46,.7,()=>D(ART.balloon));if(r.win)postmark(236,38,.95,-.2);else at(238,46,.7,()=>D(ART.balloon))}));C.lastChild.className='pic';
  C.append(mk('h2','',r.win?`${r.n} of ${r.all} for you!`:`${r.n} of ${r.all}. Not quite half!`));C.append(mk('p','',r.win?`Nearly has a new ${TITLE[min(6,S.wins)]}. It’s you.`:'So there’s a party for you, with cake. In the morning somebody new is in charge. They look a lot like you, but with a mustache.'));C.append(mk('p','',last?'And there is a small boat at the quay. Somebody is getting out of it, with a bottle.':`${(n=>n===1?'One thing has':n+' things have')(Object.keys(S.props).length)} changed since the king went out for milk.`));C.append(row(btn(last?'Who is it?':['','A summer issue','An autumn issue','A winter issue','A spring issue','The last issue'][S.term+1]||'Go on',go2,'go')))});}
const PLAYER='n1 2a 2 0 7b box';
/* the end: the old king is back */
let EN=null;const LINES=['“Hello! Sorry. There was a line.”','“I’ve got the milk.”','“But what’s all this? When I left, there was a rock here.”'];
function startEnd(){mode='end';AF=null;TK=null;closeCard();look(195,262,1);EN={i:0,t:0,e:null};const L=LINES.slice(),p=Object.keys(S.props);if(p.length){const k=p.find(k=>PROP[k].t==='l')||p[0];L.push(`“${PROP[k].n}? Who thought of THAT?” He laughs until his crown falls off.`)}if(S.flags.slipper||S.flags.clean)L.push('“My slipper! I’ve been walking in circles for a year!”');if(S.flags.light)L.push('“I saw your light. I said: that’s either home, or a very small sun.”');if(S.flags.umbrella)L.push('“And thank you for the umbrella. It’s a very good boat.”');L.push(S.flags.milk?'“Yes, I brought the milk. It’s a bit of a cheese now.”':'“So. Whose chair is it now?” Everybody looks at everybody.');EN.L=L;W41.forEach((q,i)=>{q.call=[i%4===3?1:0,70+((i*53)%250)]});SND.toot();say2(L[0]);D0=null}
function endTick(dt){const E=EN;E.t+=dt;if(E.e&&E.t>1&&!E.c){const n=min(41,(E.t-1)*14|0);if(n!==E.n){E.n=n;SND.stone(n)}if(E.t>5.2){E.c=1;SND.fan(1.2);boomAll(60);endCard()}}}
function endTap(){const E=EN;if(!E||E.t<.35||E.e)return;SND.voice(6,5);if(E.i<E.L.length-1){E.i++;E.t=0;say2(E.L[E.i]);return}E.e=ending(S);S.fin=1;S.end=E.e.e;E.t=0;save();SND.pop()}
function endDraw(){const E=EN,by=uiY+U*152;if(!E.e){at(w/2,uiY+U*172,1.6*U,()=>person(KING,{t:T,prop:1,mood:.8,talk:E.t<1,arm:E.i===1?'hold':0,blink:(T+2)%3.3<.12,walk:E.i===0&&E.t<.6}));const W=BW(),H=BH();plate(w/2-W/2,by,W,H);text('The old king',w/2,by+15,W-20,13,{c:B,f:'bold'});text(E.L[E.i],w/2,by+H/2+8,W-24,18*max(.92,min(1.1,U)),{H:H-28});if(E.t>1)at(w/2+W/2-16,by+H-13+sin(T*5)*2,.6,()=>D('2pM-8-6H8L0 6Z',1.6))}
 else{at(w/2-U*70,uiY+U*172,1.45*U,()=>person(KING,{t:T,prop:1,mood:.6}));at(w/2+U*70,uiY+U*172,1.45*U,()=>person(PLAYER,{t:T+1,mood:.6}));const y=E.e.y.slice(0,E.n||0),a=y.filter(v=>v===1).length,b=y.filter(v=>v===0).length;plate(w/2-BW()/2,by,BW(),BH());for(const [n,x,k]of[[b,w/2-U*92,'1'],[a,w/2+U*92,'2']]){text(String(n),x,by+BH()*.4,90,38*U,{f:'bold',c:k==='1'?A:B});for(let i=0;i<n;i++)D(`${k}o ${x-52*U+(i%14)*8*U} ${by+BH()*.72+(i/14|0)*8*U} ${3*U}`,.8)}}}
function endCard(){const e=S.end in ENDS?S.end:'both',q=ENDS[e];openCard(C=>{C.append(pic(300,138,()=>{g.fillStyle=ink('d');g.fillRect(0,0,300,138);g.fillStyle=mix(P,'#ffffff',.3);g.beginPath();g.ellipse(150,84,130,66,0,0,TAU);g.fill();if(e==='ducks'){at(150,136,2.4,()=>D(ART.crown));for(let i=0;i<5;i++)at(70+i*38,136-(i%2)*60+20*(i%2),2,()=>D(ART.duck));}else{at(e==='king'?150:96,136,1.05,()=>person(KING,{mood:1,arm:'up',still:1,crown:0,t:.3}));at(e==='king'?232:e==='you'?172:200,136,e==='you'?1.15:.95,()=>person(PLAYER,{mood:1,arm:'wave',still:1,crown:e!=='king',t:.3}))}at(268,134,1.7,()=>D(ART.milk));at(30,60,.8,()=>D(ART.balloon))}));C.lastChild.className='pic';C.append(mk('h2','',q[0]));C.append(mk('p','',q[1]));C.append(mk('p','',`${Object.keys(S.album).length} of ${PK.length} stamps. ${Object.keys(S.ends).length} of 4 endings.`));C.append(row(btn('Years later: the children take over',()=>{const n=fresh((Math.random()*2**31)|0,S);n.term=0;S=n;closeCard();SND.fan(.8);born={};setInk(0);setFolk();rebake();makeTune();popShow=41;save();go()},'go')))})}
let albK='';function bakeAlb(){const n=Object.keys(S.album).length,id=n+'/'+S.term+S.gen;if(id===albK)return;albK=id;const b=$('alb');b.replaceChildren(pic(36,36,()=>{at(17,33,.92,()=>D(`0r -13 -31 26 30|cr -10 -28 20 17|2o 4 -20 5|1l M-8-7H8`,1.6));if(n){g.fillStyle=BT;g.beginPath();g.arc(27,9,9,0,TAU);g.fill();text(String(n),27,10,20,n>9?11:13,{c:P,f:'bold'})}}))}
function bakeSnd(){$('snd').replaceChildren(pic(36,36,()=>at(16,18,1,()=>D(muted?'1pM-11-5H-5L3-12V12L-5 5H-11Z|2l M8-6L18 6M18-6L8 6':'2pM-11-5H-5L3-12V12L-5 5H-11Z|1l M8-6c3 3 3 9 0 12M12-10c6 6 6 14 0 20',2))));$('snd').setAttribute('aria-pressed',String(!muted))}
/* ---------- size, touch, and the loop */
let DPQ=0;function size(){w=Page.innerWidth;h=Page.innerHeight;const c=getComputedStyle($('probe'));inT=max(10,parseFloat(c.paddingTop)||0);inB=max(8,parseFloat(c.paddingBottom)||0);const a=h-inT-inB;U=min(w>700?1.65:1.3,w/390,a/600);TS=w>700?max(1,U/1.2):1;uiY=h-inB-12-U*240;SH=U*140;SW=min(122*max(U,.95),(w-30-86*U)/2);const top=inT+(w<900||1?64:20);K=max(.55,min(2.1,w/372,(uiY+(w>700?6:34)*U-top)/300));const room=uiY+14-top,isl=310*K;oy=top-98*K+max(0,(room-isl)*.62);ox=0;Q=min(2,window.devicePixelRatio||1);if(DPQ)Q=min(Q,DPQ);if(w*h*Q*Q>4.2e6)Q=Math.sqrt(4.2e6/(w*h));cv.width=w*Q|0;cv.height=h*Q|0;cx=cv.getContext('2d');rebake();const b=inT+14;$('alb').style.cssText+=`;top:${b}px;right:66px`;$('snd').style.cssText+=`;top:${b}px;right:14px`;cam.py=oy+cam.y*K;place();if(card)card.re();if(AF&&mode==='aff'&&AF.resize)AF.resize()}
function rebake(){PC.clear();const r=document.documentElement.style;r.setProperty('--a',A);r.setProperty('--b',B);r.setProperty('--p',P);r.setProperty('--go',BT);document.body.style.background=mix(INKS[S.term%6][0],'#000000',.62);for(const k in PAT)delete PAT[k];const o=g;g=cx;bakeBack();bakeIsland();bakeFrame();g=o||cx;g=cx;albK='';bakeAlb();bakeSnd()}
let speed=1,idle=0,raf=0,last=0,slowN=0,running=false;const frame=n=>{raf=0;if(!running)return;const d=min(.05,max(0,(n-last)/1000));if(n-last>600)idle=1;if(n-last>30&&n-last<200)slowN++;else slowN=max(0,slowN-.5);last=n;if(slowN>90&&Q>1.2){slowN=0;DPQ=Q*.8;size()}if(!(card&&card.x)&&d)for(let i=0;i<speed;i++)tick(d);draw();music();raf=requestAnimationFrame(frame)};
function resume(){alive=true;if(running)return;running=true;idle=1;last=performance.now();if(AC&&!muted)AC.resume().catch(()=>{});raf=requestAnimationFrame(frame)}
function pause(){alive=running=false;cancelAnimationFrame(raf);raf=0;drop();if(AC)AC.suspend().catch(()=>{});save()}
function mute(){muted=!muted;if(muted){if(AC)AC.suspend().catch(()=>{})}else wake();bakeSnd();save()}
function begin2(){cv=$('c');cx=cv.getContext('2d');g=cx;load();const rm=matchMedia('(prefers-reduced-motion: reduce)');still0=rm.matches;rm.addEventListener('change',()=>{still0=rm.matches});setInk(S.term);popShow=people(S);coinShow=S.coins;setFolk();size();makeTune();
 cv.addEventListener('pointerdown',e=>{if(e.isPrimary===false||e.button>0)return;try{cv.setPointerCapture(e.pointerId)}catch{}keyAim=0;idle=0;if(mode==='end'){wake();D0={end:1,x:e.clientX,y:e.clientY,x0:e.clientX,t:T};return}down(e.clientX,e.clientY)});cv.addEventListener('pointermove',e=>{if(e.isPrimary===false)return;move(e.clientX,e.clientY)});cv.addEventListener('pointerup',e=>{if(e.isPrimary===false)return;if(D0&&D0.end){D0=null;endTap();return}up(e.clientX,e.clientY)});cv.addEventListener('pointercancel',e=>{if(e.isPrimary!==false)drop()});cv.addEventListener('lostpointercapture',()=>{if(D0)drop()});
 window.addEventListener('keydown',e=>{idle=0;if(mode==='end'&&(e.key===' '||e.key==='Enter')&&!card){e.preventDefault();wake();endTap();return}key(e)});window.addEventListener('contextmenu',e=>e.preventDefault());window.addEventListener('resize',size);window.addEventListener('blur',drop);window.addEventListener('pagehide',()=>save());document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());
 tapOn($('snd'),mute);tapOn($('alb'),()=>{if(!card)album();else if(card.x)card.x()});if(S.fin===1&&S.end){mode='end';EN={i:0,t:9,e:{y:Array(41).fill(1)},c:1,L:LINES,n:0};endCard()}else go();resume();idle=0}
begin2();

/* own.js */
// Population Forty-One: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
let kept=null,plan=[],busy=null,turn=0;
/* what comes up while it plays itself, one after the other: requests (S), a new building (B) and the affairs of state, with the vote last */
const SHOW='SFSBSTSGSSWSHSSPSBSV'.split('');
const showNext=()=>{if(!plan.length)plan=SHOW.slice();const c=plan.shift(),q=c==='S'?null:c==='B'?shop(S):affair(S,c);
 if(q){S.now=q;S.last=q.who;S.think=[];S.heard.fill(0)}else{S.now=null;S.at=PLAN[S.term].lastIndexOf('S')-1}go()};
/* everything drawn afresh for the country that is in S now. The old page turns over it */
const showPage=()=>{const from=canv(w,h);from.getContext('2d').drawImage(cv,0,0,w,h);D0=busy=null;keyAim=0;FX=[];shake=0;closeCard();setInk(S.term);popShow=people(S);coinShow=S.coins;setFolk();rebake();makeTune();cam.x=195;cam.y=250;cam.z=1;wipeC=from;wipe=1};
const showLand=()=>{S=fresh((Math.random()*2**31)|0);S.tut=(1<<20)-1;S.coins=26;S.mood=S.mood.map(v=>v+.7);S.known=S.known.map((_,i)=>i%3?1:0);for(const k of ['library','fountain','balloon','bandst','goatmin'])S.props[k]=1;S.built=2;S.n=1;born={};plan=SHOW.slice()};
/* the stamp more people like, and sooner one that leaves something behind */
const showSide=q=>{const v=o=>{if(!can(S,o))return -99;const a=sum(S,o.e,q.who);return a.up-a.down+(o.e[0]==='+'?9:0)};return v(q.R)>v(q.L)?1:0};
/* a hand that slides: down, across by dx in s seconds, and up */
const slide=(b,dx,s)=>{if(!b.on){b.on=1;b.t0=mt;AF.down(0,0)}const u=min(1,(mt-b.t0)/s);AF.move(0,dx*(u*u*(3-2*u)));if(u<1)return false;b.on=0;b.n++;b.t=mt;AF.up(0,0,{free:1});return true};
const showAffair={
 // the pie: two cuts, each where somebody has had enough
 P(b,q){if(b.n<2&&mt-b.t>.7){const a=b.n?b.c+.12:.12,to=b.n?q.w[0]+q.w[1]:q.w[0];if(slide(b,(to-a)*w*.95,1.1))b.c=to}},
 // the line-up: along the row, back to the one it must be, and a finger on them
 W(b,q){if(mt-b.t<(b.n?.55:1.2)||b.end)return;b.t=mt;const g=q.line.indexOf(q.guilty);if(b.n>g){AF.key(0);b.end=1}else{AF.key(1);b.n++}},
 // the boats: the light stays on the one that came first until the harbor has it
 T(b,q){const N=q.n,hz=inT+(uiY-inT)*.42,ly=uiY+U*70;b.p=b.p||Array(N).fill(0);b.a=b.a||0;const way=i=>{const p=b.p[i],x=((i*2.4+1.3)%5-2)/2.5*(w*.5-26)*(1-p*.72)*(.8+p*.2),y=hz+10+(ly+16*U-hz)*p*.93;return Math.atan2(x/1.3,-(y-10-(ly-62*U)))};
  const dt=mt-b.t;b.t=mt;b.a+=(AF.aim-b.a)*(1-Math.exp(-dt*12));let on=-1;for(let i=0;i<N;i++){if(mt<1.1+i*(4.3-min(1.4,S.term*.25))||b.p[i]>=1)continue;const d=way(i);if(abs(d-b.a*1.02)<.17||abs(d)>1.18)b.p[i]+=dt*.28;if(on<0&&abs(d)<1.3)on=i}
  if(on>=0){AF.down(0,0);AF.move(0,max(-.16,min(.16,(way(on)/1.02-AF.aim)*.6))*w*.36)}},
 // the queen: a bit too much first, then just enough
 H(b,q){if(b.n<2&&mt-b.t>1.1){const to=b.n?1-q.min-.03:min(1,1-q.min+.14),from=b.n?b.c:.5;if(slide(b,(to-from)*(BW()-68),.9))b.c=to}},
 F(b){if(b.n<3&&mt-b.t>.55){b.t=mt;if(!b.k){b.k=1+(Math.random()*3|0)}else if(--b.k){AF.key(1)}else{AF.key(1);AF.key(0);b.n++}}},
 G(b,q){const V=.92-min(.3,S.term*.05);if(b.n<q.n&&mt-1.6>=b.n*V*1.25-(b.n%3===2&&S.term>3?.2*V:0)-.02){b.n++;AF.down();AF.up()}},
 V(b){if(!S.done&&mt-b.t>.5){b.t=mt;AF.key(1)}}
};
Page.own({
 save,
 button:'#snd',
 muted:()=>muted,
 still:()=>true, // nothing in the game goes up or down, so a flick anywhere changes games at any moment
 rest:()=>card?100:0,
 tell:()=>`They rule Nearly, a rock with ${people(S)} inhabitants, in term ${S.term+1} of 6. ${Object.keys(S.props).length} things have changed since the king went out for milk, and there are ${S.coins} coins.`,
 // it rules by itself: leans one way, then the other, stamps, and looks after every affair of state
 show:{
  start(){kept=S;showLand();showPage();wipe=0;showNext()},
  step(){idle=hintT=0;if(S.done){/* the votes are counted: on to the next term, or a new country */if(!turn)turn=T;if(T-turn<4.3)return;turn=0;if(S.term>=TERMS-1)showLand();else{newTerm(S);S.now=null;S.coins=max(S.coins,14)}showPage();showNext();return}turn=0;
   if(card||mode==='card'||mode==='end'){showLand();showPage();showNext();return}
   const q=S.now;if(mode==='aff'){if(!busy||busy.q!==q)busy={q,n:0,t:0};if(AF)showAffair[q.k]?.(busy,q);return}
   if(mode==='show'){if(mt>(R.stamp&&R.stamp.mis?3.4:2.7))showNext();return}
   if(mode!=='ask')return;if(!busy||busy.q!==q){const s=showSide(q);busy={q,s,both:can(S,s?q.L:q.R)&&Math.random()<.6,ask:S.pack.findIndex(Boolean)};if(busy.ask<0&&S.think.length&&Math.random()<.35)busy.ask=S.think[0]}
   /* whoever is packing a suitcase is asked why, and stays. Now and then it asks somebody in the street what they think */if(busy.ask>=0){if(mt>.9){listen(busy.ask);busy.ask=-1;busy.wait=mt+2.2}return}
   const t=mt-(busy.wait||.7),a=busy.s?1:-1;if(t<0)return;const one=busy.both?.8:0,aim=t<one?-a*.6:a*.82;D0={x:0,y:0,x0:0,t:T,on:-1,free:1,aim};if(t>one+.75){D0=null;commit(busy.s)}},
  // the real country comes back, just as the game opens
  end(){S=kept;kept=null;turn=0;born={};AF=TK=R=null;showPage();if(S.fin===1&&S.end){mode='end';EN={i:0,t:9,e:{y:Array(41).fill(1)},c:1,L:LINES,n:0};endCard()}else go()}
 }
});

})();
