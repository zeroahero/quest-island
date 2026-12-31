// loads only the rules out of the page, from /* SIM to /* END SIM */
import { readFileSync } from 'node:fs';
export const load = (f = new URL('../game/index.html', import.meta.url)) => {
  const t = readFileSync(f, 'utf8'), s = t.slice(t.indexOf('/* SIM'), t.indexOf('/* END SIM */'));
  return new Function(s + ';return {N,TR,TK5,JOBS,JK,MOM,HOURS,ITEMS,IT,SHOP,NB,NK,VIS,KEEPS,FAMS,TK,ENG,newTask,tDown,tMove,tUp,tStep,stars,quality,fresh,repair,perk,rank,season,maxSteps,floors,jobsOpen,isFine,topTraits,orders,shiftPlan,endShift,offers,momLv,momentDone,hourCost,canMend,mendTask,mendDone,price,forSale,buy,useItem,meal,nap,nbState,nbAsk,nbDone,nbChat,visitorOk,visit,isFest,festNow,supper,festDone,bedDone,nextDay,nextFam,rng,starPay,oddsKeep}')();
};
