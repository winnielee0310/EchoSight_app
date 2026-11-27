import { defineStore } from 'pinia';
const initial = () => ({lang:'en',role:'elder',onboarded:false,connected:false,consent:'none',sharing:false,events:[],size:'large',alerts:'normal',rate:'normal',audio:false,autoScene:true,notifications:{left:true,arrivedEvent:true,returned:true},walk:null});
function restore(){try {const v=JSON.parse(localStorage.getItem('echosight-v1'));return v && ['en','zh-TW'].includes(v.lang) ? {...initial(),...v,notifications:{...initial().notifications,...v.notifications}} : initial()} catch {return initial()}}
export function recordEvent(state,type,destination=null){
 if(state.consent!=='approved'||!state.sharing) return false;
 state.events.unshift({id:crypto.randomUUID(),type,destination,ts:Date.now()});
 state.events=state.events.slice(0,80);return true;
}
export const useSession=defineStore('session',{state:restore,actions:{
save(){try{localStorage.setItem('echosight-v1',JSON.stringify(this.$state))}catch{}},
event(type,destination){return recordEvent(this,type,destination)},
toggleSharing(){if(this.consent!=='approved')return;if(this.sharing){this.event('pausedEvent');this.sharing=false}else{this.sharing=true;this.event('resumedEvent')}},
approve(){this.consent='approved';this.sharing=true;this.event('approvedEvent')},
reset(){this.$patch(initial())}
}});
