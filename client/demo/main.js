import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createRouter, createWebHashHistory } from 'vue-router'
import BookingHomeView from '@/views/BookingHomeView.vue'
import FlightsView from '@/views/FlightsView.vue'
import '@/assets/css/main.css'
import App from './App.vue'

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: BookingHomeView, props: { demo: true } },
    { path: '/flights', name: 'flights', component: FlightsView, props: { demo: true } },
    { path: '/:pathMatch(.*)*', redirect: { name: 'home' } },
  ],
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.path !== from.path) return { top: 0, behavior: 'instant' }
  },
})

createApp(App).use(createPinia()).use(router).mount('#app')
