<script setup>
import {computed} from 'vue';
import Icon from './Icon.vue';
const props=defineProps({events:Array,sharing:Boolean,t:Function,timestamp:Function});
const latest=computed(()=>props.events.find(event=>['left','arrivedEvent','returned'].includes(event.type)));
const status=computed(()=>!props.sharing?'familyPaused':!latest.value?'awaitingUpdate':({left:'outNow',arrivedEvent:'arrivedNow',returned:'homeNow'}[latest.value.type]));
const icon=computed(()=>!props.sharing?'pause':({left:'walk',arrivedEvent:'pin',returned:'home'}[latest.value?.type]||'heart'));
</script>
<template>
 <section class="family-summary card" aria-live="polite">
  <div class="summary-copy"><span class="eyebrow">{{t('latestShared')}}</span><h2>{{t(status)}}</h2><p v-if="sharing&&latest">{{latest.destination?t(latest.destination):t('smallReassurance')}}</p><p v-else>{{t(sharing?'awaitingUpdateText':'pauseRespect')}}</p><div v-if="sharing&&latest" class="summary-time"><Icon name="clock" :size="18"/><span>{{timestamp(latest.ts)}}</span></div></div>
  <div class="summary-emblem"><Icon :name="icon" :size="56"/></div>
 </section>
</template>
