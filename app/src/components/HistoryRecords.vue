<script setup>
import Icon from './Icon.vue';
defineProps({outings:Array,questions:Array,t:Function,duration:Function,timestamp:Function});
</script>
<template>
 <div class="history-grid">
  <section class="card record-section">
   <h2><Icon name="walk"/>{{t('outings')}}</h2>
   <p v-if="!outings.length" class="history-empty">{{t('historyEmpty')}}</p>
   <ol v-else class="record-list">
    <li v-for="record in outings" :key="record.id">
     <h3>{{t(record.destination)}}</h3>
     <dl class="record-facts"><div><dt>{{t('startedAt')}}</dt><dd>{{timestamp(record.started)}}</dd></div><div><dt>{{t('endedAt')}}</dt><dd>{{timestamp(record.ended)}}</dd></div><div><dt>{{t('activeTime')}}</dt><dd>{{duration(record.activeMs)}}</dd></div></dl>
     <span class="pill">{{t(record.shared?'sharedRecord':'privateRecord')}}</span>
    </li>
   </ol>
  </section>
  <section class="card record-section">
   <h2><Icon name="mic"/>{{t('conversations')}}</h2>
   <p v-if="!questions.length" class="history-empty">{{t('historyEmpty')}}</p>
   <ol v-else class="record-list">
    <li v-for="record in questions" :key="record.id">
     <h3>{{record.question}}</h3><p :lang="record.lang">{{record.answer}}</p>
     <p class="hint">{{timestamp(record.ts)}}</p><span class="pill">{{t(record.shared?'sharedRecord':'privateRecord')}}</span>
    </li>
   </ol>
  </section>
 </div>
</template>
