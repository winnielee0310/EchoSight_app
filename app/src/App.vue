<script setup>
import { computed, ref, watch, nextTick, onMounted, onUnmounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useSession } from './stores/session';
import { messages } from './i18n';
import { experienceCopy } from './experience-copy';
import { elapsedWalkMs, toggleWalkPause } from './services/walkClock';
import Icon from './components/Icon.vue';
import Garden from './components/Garden.vue';
import HistoryRecords from './components/HistoryRecords.vue';
const s=useSession(), route=useRoute(), router=useRouter();
const t=k=>experienceCopy[s.lang][k]||messages[s.lang][k]||k;
const page=computed(()=>route.path);
const modal=ref(null),dialog=ref(null),lastFocus=ref(null),destination=ref('market'),invite=ref(''),error=ref(''),announcement=ref(''),reminder=ref('noAlert'),urgent=ref(false),finished=ref(false),sharedHome=ref(false),now=ref(Date.now());
const pairing=ref(false);
const answering=ref(false),lastAnswer=ref(null),consentQuestions=ref(false);
let questionTimer, questionGeneration=0;
function cancelQuestion(){clearTimeout(questionTimer);questionGeneration++;answering.value=false}
function duration(ms){const total=Math.floor(ms/1000);return `${Math.floor(total/60).toString().padStart(2,'0')}:${(total%60).toString().padStart(2,'0')}`}
const timestamp=ts=>new Intl.DateTimeFormat(s.lang,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}).format(new Date(ts));
let pairingTimer;
const timer=setInterval(()=>{
 now.value=Date.now();
 if(s.autoScene && s.connected && s.walk && !s.walk.arrived && !s.walk.scenePlayed && page.value==='/walk' && now.value-s.walk.started>=8000){
  s.walk.scenePlayed=true;
  alert();
 }
},250);
function cancelPairing(){clearTimeout(pairingTimer);pairing.value=false}
function syncSession(event){
 if(event.key!=='echosight-v1'||!event.newValue)return;
 try{const data=JSON.parse(event.newValue);if(['en','zh-TW'].includes(data.lang)&&JSON.stringify(s.$state)!==event.newValue)s.$patch(data)}catch{}
}
const elapsed=computed(()=>{const seconds=Math.floor(elapsedWalkMs(s.walk,now.value)/1000);return `${Math.floor(seconds/60).toString().padStart(2,'0')}:${(seconds%60).toString().padStart(2,'0')}`});
const nav=[['home','/'],['device','/device'],['family','/family'],['settings','/settings']];
const visibleEvents=computed(()=>s.events.filter(e=>s.notifications[e.type]!==false));
const date=()=>new Intl.DateTimeFormat(s.lang,{month:'long',day:'numeric',weekday:'long'}).format(new Date());
const time=ts=>new Intl.DateTimeFormat(s.lang,{hour:'numeric',minute:'2-digit'}).format(new Date(ts));
watch(()=>s.$state,()=>s.save(),{deep:true});
watch(()=>s.lang,()=>{document.documentElement.lang=s.lang},{immediate:true});
watch(()=>route.path,async()=>{cancelPairing();if(modal.value==='ask')close();if(page.value==='/walk'&&!s.walk){finished.value=!!s.completedWalk;sharedHome.value=!!s.completedWalk?.shared;if(!finished.value)go('/')}await nextTick();document.querySelector('main h1')?.focus()});
watch(()=>s.walk,walk=>{if(!walk){if(modal.value==='ask')close();finished.value=!!s.completedWalk;sharedHome.value=!!s.completedWalk?.shared}});
function go(path){router.push(path)}
function say(key){announcement.value=t(key);if(s.audio && 'speechSynthesis' in window){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t(key));u.lang=s.lang;u.rate=s.rate==='slow'?.75:1;speechSynthesis.speak(u)}}
function open(key){lastFocus.value=document.activeElement;if(key==='ask'){cancelQuestion();lastAnswer.value=null}if(key==='consent')consentQuestions.value=false;modal.value=key;error.value='';nextTick(()=>dialog.value?.querySelector('input,button,select')?.focus())}
function close(){if(modal.value==='ask'){cancelQuestion();window.speechSynthesis?.cancel()}modal.value=null;nextTick(()=>lastFocus.value?.focus())}
function trap(e){if(e.key==='Escape'){close();return}if(e.key!=='Tab')return;const a=[...dialog.value.querySelectorAll('button,input,select')].filter(el=>!el.disabled);if(e.shiftKey&&document.activeElement===a[0]){e.preventDefault();a.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===a.at(-1)){e.preventDefault();a[0].focus()}}
function chooseRole(role){s.role=role;s.onboarded=true;go(role==='family'?'/family':'/')}
function start(){if(s.walk){go('/walk');return}if(!s.connected){go('/device');return}open('destination')}
function begin(){const started=Date.now();now.value=started;s.completedWalk=null;s.walk={id:crypto.randomUUID(),destination:destination.value,started,paused:false,pausedAt:null,pausedMs:0,arrived:false,scenePlayed:false,shareSummary:s.consent==='approved'&&s.sharing};s.event('left',destination.value);reminder.value='noAlert';urgent.value=false;finished.value=false;close();go('/walk');say('noAlert')}
function pauseWalk(){now.value=Date.now();toggleWalkPause(s.walk,now.value);say(s.walk.paused?'paused':'resume')}
function alert(){if(modal.value==='ask')close();reminder.value='alert';urgent.value=true;say('alert')}
function finish(){if(!s.walk)return;cancelQuestion();const record=s.completeWalk();sharedHome.value=record.shared;finished.value=true;say('homeSafe')}
function arrived(){if(!s.walk||s.walk.arrived)return;s.event('arrivedEvent',s.walk.destination);s.walk.arrived=true;reminder.value='arrived';urgent.value=false;say('arrived')}
function ask(key){
 if(answering.value||!s.walk||s.walk.paused)return;
 cancelQuestion();answering.value=true;lastAnswer.value=null;
 const generation=questionGeneration,walkId=s.walk.id,lang=s.lang;
 const question=t(key==='answer'?'question':'sign'),answer=t(key);
 let committed=false;
 const complete=()=>{
  if(committed||generation!==questionGeneration||modal.value!=='ask'||!s.walk||s.walk.id!==walkId)return;
  committed=true;clearTimeout(questionTimer);
  lastAnswer.value=s.completeQuestion(question,answer,lang);
  answering.value=false;reminder.value=key;urgent.value=false;
  announcement.value=t('askSaved');
 };
 // Prototype responses are scripted; no microphone recording or AI call takes place.
 questionTimer=setTimeout(()=>{
  if(generation!==questionGeneration)return;
  if(s.audio&&'speechSynthesis' in window){
   speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(answer);
   utterance.lang=lang;utterance.rate=s.rate==='slow'?.75:1;
   utterance.onend=complete;utterance.onerror=complete;
   speechSynthesis.speak(utterance);
   questionTimer=setTimeout(()=>{speechSynthesis.cancel();complete()},20000);
  }else complete();
 },700);
}
function submitInvite(){if(invite.value!=='482913'){error.value='invalid';return}s.consent='pending';close()}
function approve(){s.approve();s.shareQuestions=consentQuestions.value;close();say('consentRecorded')}
function pair(){
 if(pairing.value)return;
 if(s.connected){s.connected=false;s.walk=null;finished.value=false;window.speechSynthesis?.cancel();say('notConnected');return}
 pairing.value=true;
 pairingTimer=setTimeout(()=>{s.connected=true;pairing.value=false;say('paired')},1800);
}
function reset(){cancelPairing();cancelQuestion();window.speechSynthesis?.cancel();s.reset();finished.value=false;close();go('/welcome')}
onMounted(async()=>{window.addEventListener('storage',syncSession);await router.isReady();if(!s.onboarded)go('/welcome');else if(page.value==='/walk'&&!s.walk){if(s.completedWalk){finished.value=true;sharedHome.value=s.completedWalk.shared}else go('/')}});
onUnmounted(()=>{cancelQuestion();cancelPairing();window.removeEventListener('storage',syncSession);clearInterval(timer);window.speechSynthesis?.cancel()});
</script>

<template>
<div class="app-shell" :class="{'extra-large':s.size==='extra'}">
 <aside class="sidebar">
  <a href="#/" class="brand" :aria-label="t('brand')"><span class="brand-mark"><Icon name="device" :size="30"/></span>EchoSight<span class="brand-dot">.</span></a>
  <div class="sidebar-label">{{t('tagline')}}</div>
  <nav :aria-label="t('overview')"><a v-for="[key,path] in nav" :key="key" :href="'#'+path" :class="{active:page===path}" :aria-current="page===path?'page':undefined"><Icon :name="key"/>{{t(key)}}<span v-if="key==='family'&&s.consent==='pending'" class="notification-dot"></span></a></nav>
  <div class="sidebar-bottom"><div class="mini-leaf"><Icon name="leaf"/></div><p>{{t('footer')}}</p><button class="profile" @click="go('/welcome')" :aria-label="t('role')"><span class="avatar">{{s.role==='elder'?'E':'A'}}</span><span>{{s.role==='elder'?'Eleanor':'Amy'}}<small>{{t(s.role==='elder'?'elderTab':'familyTab')}}</small></span><Icon name="chevron" :size="18"/></button></div>
 </aside>
 <div class="workspace">
  <header class="topbar"><span class="breadcrumb">{{t(s.role==='elder'?'profile':'familyProfile')}}</span><div class="top-actions"><button class="language" @click="s.lang=s.lang==='en'?'zh-TW':'en'" :aria-label="t('language')"><Icon name="globe" :size="18"/>{{s.lang==='en'?'繁中':'EN'}}</button></div></header>
  <main id="main">
   <template v-if="page==='/welcome'">
    <section class="welcome card"><div class="welcome-copy"><span class="eyebrow">{{t('tagline')}}</span><h1 tabindex="-1">{{t('welcome')}}</h1><p>{{t('welcomeText')}}</p><button class="primary" @click="chooseRole('elder')" :aria-label="t('elderRole')">{{t('elderRole')}}<Icon name="next"/></button><button class="secondary" @click="chooseRole('family')" :aria-label="t('familyRole')"><Icon name="family"/>{{t('familyRole')}}</button></div><div class="welcome-art"><Garden/></div></section><p class="privacy-note"><Icon name="shield"/>{{t('privacyIntro')}}</p>
   </template>
   <template v-else-if="page==='/'">
    <div class="page-heading"><div><p class="eyebrow">{{date()}}</p><h1 tabindex="-1">{{t('greeting')}}</h1></div><span class="sun-icon"><Icon name="sun" :size="36"/></span></div>
    <section class="hero card"><div class="hero-copy"><span class="eyebrow">{{t('today')}}</span><h2>{{t('headline')}}</h2><p>{{t('intro')}}</p></div><Garden/></section>
    <div class="home-grid"><section class="companion card"><div class="section-top"><span class="eyebrow">{{t('status')}}</span><Icon name="device"/></div><div class="connection"><span class="status-icon" :class="{muted:!s.connected}"><Icon :name="s.connected?'check':'link'" :size="30"/></span><div><h2>{{t(s.connected?'ready':'disconnected')}}</h2><p><span :class="{'green-dot':s.connected}"></span>{{t(s.connected?'connected':'notConnected')}}<span v-if="s.connected" class="battery"><Icon name="battery" :size="20"/>82%</span></p></div></div><button class="primary start-button" @click="start" :aria-label="t(s.walk?'continue':s.connected?'start':'connect')"><Icon name="walk" :size="28"/>{{t(s.walk?'continue':s.connected?'start':'connect')}}<Icon name="next"/></button><p class="hint centered">{{t('helper')}}</p></section>
    <section class="family-card card"><div class="section-top"><span class="icon-tile"><Icon name="family"/></span><span class="pill">{{t('daughter')}}</span></div><h2>{{t('circle')}}</h2><p>{{t('circleText')}}</p><div class="family-row"><span class="avatar amy">A</span><div><strong>Amy</strong><small>{{t(s.consent==='approved'?(s.sharing?'sharing':'private'):s.consent==='pending'?'pending':'privacy')}}</small></div></div><button class="text-button" @click="s.consent==='approved'?s.toggleSharing():s.consent==='pending'?open('consent'):go('/family')" :aria-label="t(s.consent==='approved'?(s.sharing?'pauseSharing':'resumeSharing'):s.consent==='pending'?'consent':'request')">{{t(s.consent==='approved'?(s.sharing?'pauseSharing':'resumeSharing'):s.consent==='pending'?'consent':'request')}}<Icon name="arrow" :size="20"/></button></section></div>
    <section class="moments"><div class="section-top"><h2>{{t('recent')}}</h2><button class="text-button" @click="go('/history')" :aria-label="t('savedRecords')">{{t('savedRecords')}}<Icon name="next" :size="20"/></button></div><div class="moment-empty" v-if="!s.events.length"><span class="icon-tile"><Icon name="leaf"/></span><div><strong>{{t('empty')}}</strong><p>{{t('emptyText')}}</p></div></div><div class="moment-empty" v-else><span class="icon-tile"><Icon name="heart"/></span><div><strong>{{t(s.events[0].type)}} {{s.events[0].destination?t(s.events[0].destination):''}}</strong><p>{{time(s.events[0].ts)}}</p></div></div></section>
   </template>
   <template v-else-if="page==='/walk'">
    <template v-if="finished"><section class="completion card"><span class="completion-icon"><Icon name="success" :size="64"/></span><h1 tabindex="-1">{{t('completeTitle')}}</h1><p>{{t('completeText')}}</p><Garden/><p>{{t(sharedHome?'didShare':'noShare')}}</p><div v-if="s.completedWalk" class="completion-summary"><strong>{{t(s.completedWalk.destination)}}</strong><p>{{timestamp(s.completedWalk.ended)}}</p><p>{{t('activeTime')}} · {{duration(s.completedWalk.activeMs)}}</p></div><button class="primary" @click="start" :aria-label="t('startAgain')">{{t('startAgain')}}<Icon name="next"/></button><button class="secondary" @click="go('/history')" :aria-label="t('savedRecords')">{{t('savedRecords')}}</button><button class="text-button" @click="finished=false;go('/')" :aria-label="t('done')">{{t('done')}}</button></section></template>
    <template v-else-if="s.walk"><div class="page-heading"><div><p class="eyebrow">{{t('trip')}} · {{t(s.walk.destination)}}</p><h1 tabindex="-1">{{t('walking')}}</h1></div><span class="timer" :aria-label="t('elapsed')">{{elapsed}}</span></div><p class="lead">{{t('walkingText')}}</p><section class="walk-card card" :class="{urgent}"><span class="walk-orbit"><Icon :name="urgent?'alert':'device'" :size="58"/></span><p class="eyebrow">{{t('last')}}</p><h2 aria-live="assertive">{{t(reminder)}}</h2><p v-if="s.walk.paused">{{t('paused')}} {{t('urgentStay')}}</p><button class="primary" @click="pauseWalk" :aria-label="t(s.walk.paused?'resume':'pause')"><Icon :name="s.walk.paused?'play':'pause'"/>{{t(s.walk.paused?'resume':'pause')}}</button><button class="secondary" :disabled="s.walk.paused" @click="open('ask')" :aria-label="t('ask')"><Icon name="mic"/>{{t('ask')}}</button></section><div class="walk-actions"><button class="secondary" :disabled="s.walk.arrived" @click="arrived" :aria-label="t('arrive')"><Icon name="pin"/>{{t(s.walk.arrived?'arrivedButton':'arrive')}}</button><button class="secondary" @click="finish" :aria-label="t('return')"><Icon name="home"/>{{t('return')}}</button></div></template>
   </template>
   <template v-else-if="page==='/device'">
    <div class="page-heading"><div><p class="eyebrow">{{t('device')}}</p><h1 tabindex="-1">{{t('deviceTitle')}}</h1><p class="lead">{{t('deviceText')}}</p></div></div><section class="device-layout card"><div class="device-art"><div class="earpiece"><div class="ear-hook"></div><div class="ear-body"><span></span><i></i></div></div><span class="pill">EchoSight · 7F3A</span></div><div class="device-copy"><span class="status-icon"><Icon :name="s.connected?'check':'link'"/></span><h2 aria-live="polite">{{t(pairing?'connecting':s.connected?'connected':'notConnected')}}</h2><p>{{t(pairing?'connectingText':'pairText')}}</p><div v-if="s.connected" class="battery-meter"><Icon name="battery"/>{{t('battery')}} <strong>82%</strong></div><button class="primary" @click="pair" :disabled="pairing" :aria-busy="pairing" :aria-label="t(pairing?'connecting':s.connected?'unpair':'pair')"><span v-if="pairing" class="spinner" aria-hidden="true"></span>{{t(pairing?'connecting':s.connected?'unpair':'pair')}}<Icon v-if="!pairing" name="next"/></button><button v-if="s.connected" class="text-button" @click="go('/')" :aria-label="t('done')">{{t('done')}}<Icon name="arrow"/></button></div></section>
   </template>
   <template v-else-if="page==='/family'">
    <div class="page-heading"><div><p class="eyebrow">{{t('family')}}</p><h1 tabindex="-1">{{t('familyTitle')}}</h1><p class="lead">{{t('familyIntro')}}</p></div><span class="icon-tile"><Icon name="heart" :size="32"/></span></div>
    <section class="family-banner card"><span class="avatar big">E</span><div><h2>{{t('familyStatus')}}</h2><p>{{t(s.consent==='pending'?'familyPending':s.consent!=='approved'?'familyUnlinked':s.sharing?'sharing':'familyPaused')}}</p></div><button v-if="s.consent==='none'||s.consent==='declined'" class="primary" @click="open('invite')" :aria-label="t('request')">{{t('request')}}<Icon name="link"/></button><button v-else-if="s.consent==='pending'" class="primary" @click="s.role='elder';open('consent')" :aria-label="t('review')">{{t('review')}}<Icon name="arrow"/></button><span v-else class="pill"><Icon name="shield" :size="18"/>{{t(s.sharing?'connected':'private')}}</span></section>
    <div class="family-grid"><section class="card timeline"><h2>{{t('timeline')}}</h2><p class="hint">{{t('sharingHint')}}</p><div class="timeline-empty" v-if="!visibleEvents.length"><Icon name="leaf" :size="44"/><p>{{t(s.events.length?'notifyOff':'emptyText')}}</p></div><ol v-else><li v-for="event in visibleEvents" :key="event.id"><span class="event-dot"><Icon :name="event.type==='returned'?'home':event.type==='left'?'walk':event.type==='arrivedEvent'?'pin':'shield'" :size="20"/></span><div><strong>{{t(event.type)}} {{event.destination?t(event.destination):''}}</strong><p>{{timestamp(event.ts)}}</p><div v-if="event.type==='questionCompleted'" class="event-details" :lang="event.lang"><strong>{{event.question}}</strong><p>{{event.answer}}</p></div><div v-if="event.outing" class="event-details"><strong>{{t(event.outing.destination)}}</strong><p>{{t('activeTime')}} · {{duration(event.outing.activeMs)}}</p><p>{{timestamp(event.outing.started)}} → {{timestamp(event.outing.ended)}}</p></div></div></li></ol></section><section class="card notification-settings"><span class="icon-tile"><Icon name="settings"/></span><h2>{{t('notifications')}}</h2><label v-for="[key,label] in [['left','leaveNotify'],['arrivedEvent','arriveNotify'],['returned','homeNotify'],['questionCompleted','questionNotify']]" :key="key" class="toggle-row"><span>{{t(label)}}</span><input type="checkbox" v-model="s.notifications[key]" :aria-label="t(label)"/></label><p class="hint">{{t('notificationHint')}}</p></section></div>
   </template>
   <template v-else-if="page==='/history'"><div class="page-heading"><div><p class="eyebrow">{{t('profile')}}</p><h1 tabindex="-1">{{t('history')}}</h1><p class="lead">{{t('historyIntro')}}</p></div></div><HistoryRecords :outings="s.outings" :questions="s.questions" :t="t" :duration="duration" :timestamp="timestamp"/><div class="settings-bottom"><button class="primary" @click="start" :aria-label="t(s.walk?'continue':'startAgain')">{{t(s.walk?'continue':'startAgain')}}<Icon name="next"/></button></div></template>
   <template v-else-if="page==='/settings'">
    <div class="page-heading"><div><p class="eyebrow">{{t('settings')}}</p><h1 tabindex="-1">{{t('preferences')}}</h1><p class="lead">{{t('preferencesText')}}</p></div></div><section class="settings-card card"><label class="setting-row"><span><Icon name="globe"/>{{t('language')}}</span><select v-model="s.lang"><option value="en">English</option><option value="zh-TW">繁體中文</option></select></label><label class="setting-row"><span>{{t('text')}}</span><select v-model="s.size"><option value="large">{{t('large')}}</option><option value="extra">{{t('extra')}}</option></select></label><label class="setting-row"><span>{{t('alerts')}}</span><select v-model="s.alerts"><option v-for="k in ['fewer','normal','more']" :value="k">{{t(k)}}</option></select></label><label class="setting-row"><span>{{t('rate')}}</span><select v-model="s.rate"><option value="slow">{{t('slow')}}</option><option value="normal">{{t('normal')}}</option></select></label><label class="toggle-row"><span>{{t('audio')}}<small>{{t('audioText')}}</small></span><input type="checkbox" v-model="s.audio" :aria-label="t('audio')"/></label><label class="toggle-row"><span>{{t('shareQuestions')}}<small>{{t('shareQuestionsText')}}</small></span><input type="checkbox" v-model="s.shareQuestions" :disabled="s.consent!=='approved'" :aria-label="t('shareQuestions')"/></label><p class="hint"><Icon name="check" :size="18"/>{{t('saved')}}</p></section><div class="settings-bottom"><button class="secondary" @click="go('/welcome')" :aria-label="t('role')"><Icon name="family"/>{{t('role')}}</button><button class="text-button" @click="open('about')" :aria-label="t('about')"><Icon name="shield"/>{{t('about')}}</button></div>
    <details class="presenter-panel card"><summary>{{t('presenter')}}</summary><div class="presenter-content"><p>{{t('presenterText')}}</p><label class="toggle-row"><span>{{t('autoScene')}}<small>{{t('autoSceneText')}}</small></span><input type="checkbox" v-model="s.autoScene" :aria-label="t('autoScene')"/></label><p class="hint">{{t('inviteHelp')}}</p><button class="secondary" :disabled="!s.walk || !s.connected || s.walk.arrived" @click="s.walk.scenePlayed=true;go('/walk');alert()" :aria-label="t('manualScene')"><Icon name="alert"/>{{t('manualScene')}}</button><p v-if="!s.walk" class="hint">{{t('noWalk')}}</p><button class="text-button" @click="open('reset')" :aria-label="t('reset')"><Icon name="reset"/>{{t('reset')}}</button><p class="hint">{{t('resetHint')}}</p></div></details>
   </template>
   <footer><Icon name="shield" :size="17"/><span>{{t('footer')}}</span><span class="footer-brand">EchoSight</span></footer>
  </main>
  <nav class="mobile-nav" :aria-label="t('overview')"><a v-for="[key,path] in nav" :href="'#'+path" :aria-current="page===path?'page':undefined" :class="{active:page===path}"><Icon :name="key"/><span>{{t(key)}}</span></a></nav>
 </div>
 <div class="sr-only" role="status" aria-live="polite">{{announcement}}</div>
 <div v-if="modal" class="modal-backdrop" @click.self="close"><section ref="dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title" class="modal card" @keydown="trap"><button class="close-button" @click="close" :aria-label="t('close')"><Icon name="close"/></button>
  <template v-if="modal==='destination'"><span class="icon-tile"><Icon name="walk"/></span><h2 id="dialog-title">{{t('destination')}}</h2><p>{{t('destinationText')}}</p><div class="place-options"><button v-for="k in ['market','park','cafe']" :aria-pressed="destination===k" :class="{selected:destination===k}" @click="destination=k" :aria-label="t(k)"><Icon name="pin"/>{{t(k)}}<Icon v-if="destination===k" name="check"/></button></div><button class="primary" @click="begin" :aria-label="t('begin')">{{t('begin')}}<Icon name="next"/></button></template>
  <template v-if="modal==='ask'"><span class="icon-tile"><Icon name="mic"/></span><h2 id="dialog-title">{{t('askTitle')}}</h2><p>{{t('askText')}}</p><div class="answer-result" aria-live="polite" :aria-busy="answering"><p v-if="answering">{{t('answering')}}</p><template v-else-if="lastAnswer"><strong>{{lastAnswer.question}}</strong><p>{{lastAnswer.answer}}</p><p class="hint">{{t('readyAgain')}} · {{t(lastAnswer.shared?'sharedRecord':'privateRecord')}}</p></template></div><button class="primary" :disabled="answering" @click="ask('answer')" :aria-label="t('question')">{{t('question')}}</button><button class="secondary" :disabled="answering" @click="ask('signAnswer')" :aria-label="t('sign')">{{t('sign')}}</button><p class="hint ask-sharing">{{t(s.shareQuestions&&s.sharing&&s.consent==='approved'?'askShareNotice':'askPrivateNotice')}}</p><button class="text-button" @click="close();go('/history')" :aria-label="t('savedRecords')">{{t('savedRecords')}}<Icon name="next"/></button></template>
  <template v-if="modal==='invite'"><h2 id="dialog-title">{{t('request')}}</h2><p>{{t('requestText')}}</p><form @submit.prevent="submitInvite"><label class="field-label" for="invite">{{t('code')}}</label><input id="invite" v-model="invite" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required :aria-invalid="!!error" aria-describedby="invite-error"/><p v-if="error" id="invite-error" role="alert" class="error">{{t(error)}}</p><button type="submit" class="primary" :aria-label="t('send')">{{t('send')}}<Icon name="next"/></button></form></template>
  <template v-if="modal==='consent'"><span class="avatar amy big">A</span><h2 id="dialog-title">{{t('consentTitle')}}</h2><p>{{t('consentText')}}</p><label class="toggle-row"><span>{{t('questionShareConsent')}}</span><input type="checkbox" v-model="consentQuestions" :aria-label="t('questionShareConsent')"/></label><button class="primary" @click="approve" :aria-label="t('approve')">{{t('approve')}}<Icon name="check"/></button><button class="secondary" @click="s.consent='declined';s.sharing=false;close()" :aria-label="t('decline')">{{t('decline')}}</button></template>
  <template v-if="modal==='about'"><span class="icon-tile"><Icon name="shield"/></span><h2 id="dialog-title">{{t('aboutTitle')}}</h2><p>{{t('aboutText')}}</p><p>{{t('aboutVoice')}}</p><button class="primary" @click="close" :aria-label="t('close')">{{t('close')}}</button></template>
  <template v-if="modal==='reset'"><h2 id="dialog-title">{{t('reset')}}</h2><p>{{t('resetConfirm')}}</p><button class="primary" @click="reset" :aria-label="t('confirmReset')">{{t('confirmReset')}}</button><button class="secondary" @click="close" :aria-label="t('cancel')">{{t('cancel')}}</button></template>
 </section></div>
</div>
</template>
