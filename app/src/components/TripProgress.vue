<script setup>
import Icon from './Icon.vue';
defineProps({stage:{type:Number,default:0},t:Function});
</script>
<template>
 <ol class="trip-progress" :aria-label="t('outingProgress')">
  <li v-for="(step,index) in ['stepOut','stepArrive','stepHome']" :key="step" :class="{complete:index<stage,current:index===stage}" :aria-current="index===stage?'step':undefined">
   <span class="progress-node"><Icon :name="index<stage?'check':['walk','pin','home'][index]" :size="20"/></span>
   <span>{{t(step)}}</span>
  </li>
 </ol>
</template>
