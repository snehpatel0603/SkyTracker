<template>
  <div class="min-h-screen bg-slate-50">
    <Navbar v-if="showNavbar" />
    <main :class="showNavbar ? 'pt-16' : ''">
      <router-view v-slot="{ Component }">
        <transition name="page" mode="out-in">
          <div :key="route.fullPath" class="page-shell">
            <component :is="Component" />
          </div>
        </transition>
      </router-view>
    </main>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import Navbar from '@/components/layout/Navbar.vue'

const route = useRoute()
const authStore = useAuthStore()

const authPages = ['login', 'register']
const showNavbar = computed(() => !authPages.includes(route.name))

onMounted(() => {
  authStore.initAuth()
})
</script>

<style>
.page-shell {
  min-height: inherit;
}

.page-enter-active,
.page-leave-active {
  transition:
    opacity 0.24s ease,
    transform 0.24s ease,
    filter 0.24s ease;
}

.page-enter-from,
.page-leave-to {
  opacity: 0;
  transform: translateY(12px) scale(0.992);
  filter: blur(4px);
}

@media (prefers-reduced-motion: reduce) {
  .page-enter-active,
  .page-leave-active {
    transition: opacity 0.01s linear;
  }

  .page-enter-from,
  .page-leave-to {
    transform: none;
    filter: none;
  }
}
</style>
