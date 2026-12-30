// six made-up people, so the desk is as full as it gets
const DAY=864e5,now=Date.now();let i=0;const ln=(t,d,x={})=>({id:'l'+ ++i,t,at:now-DAY*d,room:'family',...x});
const L=[['pmum1','Mom','sixties, short gray curls, glasses'],['pben1','Ben','thirties, dark beard, short brown hair'],['pana1','Ana','twenties, long black hair'],['pjoe1','Joe','bald, seventies, white mustache'],['pliz1','Liz','forties, red bob, freckles'],['pmax1','Max','teenager, blond, cap']];
export const people=()=>Object.fromEntries(L.map(([id,name,look],k)=>[id,{id,name,who:'someone I know',look,facts:[ln('Lives in Ohio',20)],story:[ln('We talked for a while',k+1,{draw:'flowers'})],at:now-DAY*k,made:now-DAY*30,loose:[]}]));
