<script setup>
import {ref} from 'vue';
import Icon from './Icon.vue';
defineProps({outings:Array,questions:Array,t:Function,duration:Function,timestamp:Function});
const filter=ref('all');
</script>
<template>
 <div class="history-toolbar"><div class="record-totals"><span><strong>{{outings.length}}</strong>{{t('totalOutings')}}</span><span><strong>{{questions.length}}</strong>{{t('totalQuestions')}}</span></div><div class="filter-group" role="group" :aria-label="t('filterRecords')"><button v-for="[value,label] in [['all','allRecords'],['outings','outingFilter'],['questions','questionFilter']]" :key="value" :aria-label="t(label)" :aria-pressed="filter===value" @click="filter=value">{{t(label)}}</button></div></div>
 <div class="history-grid" :class="{'single-column':filter!=='all'}">
  <section v-if="filter!=='questions'" class="card record-section">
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
  <section v-if="filter!=='outings'" class="card record-section">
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
