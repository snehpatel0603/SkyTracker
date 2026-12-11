import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createRouter, createWebHashHistory } from 'vue-router'
import BookingHomeView from '@/views/BookingHomeView.vue'
import FlightsView from '@/views/FlightsView.vue'
import '@/assets/css/main.css'
import App from './App.vue'
import { useDemoStore } from './store.js'

const pinia = createPinia()

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: BookingHomeView, props: { demo: true } },
    { path: '/flights', name: 'flights', component: FlightsView, props: { demo: true } },
    { path: '/sign-in', name: 'demo-account', component: () => import('./DemoAccountView.vue') },
    {
      path: '/book/:flightNumber',
      name: 'demo-book',
      component: () => import('./DemoBookingView.vue'),
      meta: { role: 'passenger' },
    },
    {
      path: '/bookings',
      name: 'demo-bookings',
      component: () => import('./DemoBookingsView.vue'),
      meta: { role: 'passenger' },
    },
    {
      path: '/manager',
      name: 'demo-manager',
      component: () => import('./DemoManagerView.vue'),
      meta: { role: 'manager' },
    },
    { path: '/:pathMatch(.*)*', redirect: { name: 'home' } },
  ],
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.path !== from.path) return { top: 0, behavior: 'instant' }
  },
})

router.beforeEach(to => {
  if (!to.meta.role) return

  const { account } = useDemoStore(pinia)
  if (!account) return { name: 'demo-account', query: { redirect: to.fullPath } }
  if (account.role !== to.meta.role) {
    return { name: account.role === 'manager' ? 'demo-manager' : 'demo-bookings' }
  }
})

createApp(App).use(pinia).use(router).mount('#app')
