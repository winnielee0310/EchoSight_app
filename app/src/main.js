import { createApp } from 'vue';
import { createPinia } from 'pinia';
import { createRouter, createWebHashHistory } from 'vue-router';
import App from './App.vue';
import './style.css';
import './refinement.css';
const router = createRouter({history:createWebHashHistory(),routes:['/','/welcome','/walk','/device','/family','/settings','/history'].map(path=>({path,component:{render:()=>null}}))});
createApp(App).use(createPinia()).use(router).mount('#app');
