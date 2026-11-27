<script setup>
import {Home, AudioLines, Users, SlidersHorizontal, ArrowUpRight, ArrowRight, Check, ShieldCheck, Footprints, Battery, Volume2, Pause, Play, Mic, X, ChevronRight, Leaf, Sun, MapPin, Clock, Heart, Link, TriangleAlert, CircleCheck, RotateCcw, Globe, ArrowLeft} from 'lucide-vue-next';
defineProps({name:String,size:{default:24}});
const icons={home:Home,device:AudioLines,family:Users,settings:SlidersHorizontal,arrow:ArrowUpRight,next:ArrowRight,check:Check,shield:ShieldCheck,walk:Footprints,battery:Battery,volume:Volume2,pause:Pause,play:Play,mic:Mic,close:X,chevron:ChevronRight,leaf:Leaf,sun:Sun,pin:MapPin,clock:Clock,heart:Heart,link:Link,alert:TriangleAlert,success:CircleCheck,reset:RotateCcw,globe:Globe,back:ArrowLeft};
</script>
<template><component :is="icons[name] || icons.check" :size="size" :stroke-width="1.7" aria-hidden="true" /></template>
