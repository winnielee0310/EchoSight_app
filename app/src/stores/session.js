import { defineStore } from 'pinia';
import { completeQuestion, completeWalk } from '../services/history.js';
const initial = () => ({lang:'en',role:'elder',onboarded:false,connected:false,consent:'none',sharing:false,shareQuestions:false,events:[],questions:[],outings:[],completedWalk:null,size:'large',alerts:'normal',rate:'normal',audio:false,autoScene:true,notifications:{left:true,arrivedEvent:true,returned:true,questionCompleted:true},walk:null});
function restore(){
 try {
  const v=JSON.parse(localStorage.getItem('echosight-v1'));
  if(!v || !['en','zh-TW'].includes(v.lang))return initial();
  // Older saved outings have no pause timestamp; freeze them at migration time.
  if(v.walk?.paused && v.walk.pausedAt==null)v.walk.pausedAt=Date.now();
  return {...initial(),...v,notifications:{...initial().notifications,...v.notifications}};
 } catch {return initial()}
}
export function recordEvent(state,type,destination=null){
 if(state.consent!=='approved'||!state.sharing) return false;
 state.events.unshift({id:crypto.randomUUID(),type,destination,ts:Date.now()});
 state.events=state.events.slice(0,80);return true;
}
export const useSession=defineStore('session',{state:restore,actions:{
save(){try{localStorage.setItem('echosight-v1',JSON.stringify(this.$state))}catch{}},
event(type,destination){return recordEvent(this,type,destination)},
completeQuestion(question,answer,lang){return completeQuestion(this,question,answer,lang)},
completeWalk(){return completeWalk(this)},
toggleSharing(){if(this.consent!=='approved')return;if(this.sharing){this.event('pausedEvent');this.sharing=false;if(this.walk)this.walk.shareSummary=false}else{this.sharing=true;this.event('resumedEvent')}},
approve(){this.consent='approved';this.sharing=true;this.event('approvedEvent')},
reset(){this.$patch(initial())}
}});
