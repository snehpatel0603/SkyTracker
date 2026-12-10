<template>
  <nav class="fixed top-0 left-0 right-0 z-40 bg-white border-b border-slate-200 shadow-sm">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-16">
        <!-- Logo -->
        <router-link to="/" class="flex items-center gap-2.5">
          <div class="w-9 h-9 bg-gradient-to-br from-sky-500 to-sky-700 rounded-lg flex items-center justify-center">
            <svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 00-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>
            </svg>
          </div>
          <span class="text-lg font-bold text-slate-900">SkyTracker</span>
        </router-link>

        <!-- Desktop Nav Links -->
        <div class="hidden md:flex items-center gap-1">
          <router-link
            v-for="link in visibleNavLinks"
            :key="link.to"
            :to="link.to"
            class="px-3 py-2 text-sm font-medium rounded-lg transition-colors"
            :class="isActive(link.to) ? 'bg-sky-50 text-sky-700' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'"
          >
            {{ link.label }}
          </router-link>

          <!-- Admin Dropdown -->
          <div v-if="authStore.isAdmin" class="relative" ref="adminDropdownRef">
            <button
              @click="showAdminMenu = !showAdminMenu"
              class="px-3 py-2 text-sm font-medium rounded-lg transition-colors flex items-center gap-1"
              :class="isAdminRoute ? 'bg-sky-50 text-sky-700' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'"
            >
              Admin
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            <transition
              enter-active-class="transition duration-100 ease-out"
              enter-from-class="opacity-0 scale-95"
              enter-to-class="opacity-100 scale-100"
              leave-active-class="transition duration-75 ease-in"
              leave-from-class="opacity-100 scale-100"
              leave-to-class="opacity-0 scale-95"
            >
              <div
                v-if="showAdminMenu"
                class="absolute right-0 mt-1 w-48 bg-white rounded-lg shadow-lg border border-slate-200 py-1 z-50"
              >
                <router-link to="/dashboard" @click="showAdminMenu = false" class="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">Dashboard</router-link>
                <router-link to="/admin/revenue" @click="showAdminMenu = false" class="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">Revenue</router-link>
                <router-link to="/admin/bookings" @click="showAdminMenu = false" class="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">Active Bookings</router-link>
                <router-link to="/admin/flights" @click="showAdminMenu = false" class="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">Manage Flights</router-link>
                <router-link to="/admin/users" @click="showAdminMenu = false" class="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">Users</router-link>
              </div>
            </transition>
          </div>
        </div>

        <!-- Right Side -->
        <div class="flex items-center gap-3">
          <!-- Socket Status -->
          <div class="hidden sm:flex items-center gap-1.5 text-xs text-slate-500">
            <span class="w-2 h-2 rounded-full" :class="socketConnected ? 'bg-emerald-500' : 'bg-slate-300'" />
            {{ socketConnected ? 'Live' : 'Offline' }}
          </div>

          <!-- Guest: Login/Register buttons -->
          <template v-if="!authStore.isAuthenticated">
            <router-link
              :to="{ name: 'login', query: authRedirectQuery }"
              class="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors"
            >
              Sign in
            </router-link>
            <router-link
              :to="{ name: 'register', query: authRedirectQuery }"
              class="px-4 py-2 text-sm font-medium text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors shadow-sm"
            >
              Sign up
            </router-link>
          </template>

          <!-- Authenticated: User Menu -->
          <div v-else class="relative" ref="userDropdownRef">
            <button
              @click="showUserMenu = !showUserMenu"
              class="flex items-center gap-2 pl-3 pr-2 py-1.5 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <div class="w-8 h-8 rounded-full bg-gradient-to-br from-sky-400 to-sky-600 flex items-center justify-center text-white text-sm font-semibold">
                {{ userInitials }}
              </div>
              <span class="hidden sm:block text-sm font-medium text-slate-700">{{ authStore.user?.name }}</span>
              <svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            <transition
              enter-active-class="transition duration-100 ease-out"
              enter-from-class="opacity-0 scale-95"
              enter-to-class="opacity-100 scale-100"
              leave-active-class="transition duration-75 ease-in"
              leave-from-class="opacity-100 scale-100"
              leave-to-class="opacity-0 scale-95"
            >
              <div
                v-if="showUserMenu"
                class="absolute right-0 mt-1 w-56 bg-white rounded-lg shadow-lg border border-slate-200 py-1 z-50"
              >
                <div class="px-4 py-3 border-b border-slate-100">
                  <p class="text-sm font-medium text-slate-900">{{ authStore.user?.name }}</p>
                  <p class="text-xs text-slate-500 mt-0.5">{{ authStore.user?.email }}</p>
                  <span class="inline-flex items-center mt-1 px-2 py-0.5 rounded-full text-xs font-medium bg-sky-50 text-sky-700">
                    {{ authStore.user?.role }}
                  </span>
                </div>
                <router-link
                  to="/profile"
                  @click="showUserMenu = false"
                  class="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Profile
                </router-link>
                <button
                  @click="handleLogout"
                  class="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                >
                  Sign out
                </button>
              </div>
            </transition>
          </div>

          <!-- Mobile Menu Button -->
          <button @click="showMobileMenu = !showMobileMenu" class="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path v-if="!showMobileMenu" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
              <path v-else stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    </div>

    <!-- Mobile Menu -->
    <transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 -translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-2"
    >
      <div v-if="showMobileMenu" class="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
        <router-link
          v-for="link in visibleNavLinks"
          :key="link.to"
          :to="link.to"
          @click="showMobileMenu = false"
          class="block px-3 py-2 text-sm font-medium rounded-lg"
          :class="isActive(link.to) ? 'bg-sky-50 text-sky-700' : 'text-slate-600'"
        >
          {{ link.label }}
        </router-link>
        <template v-if="authStore.isAdmin">
          <div class="border-t border-slate-100 pt-2 mt-2">
            <p class="px-3 py-1 text-xs font-semibold text-slate-400 uppercase">Admin</p>
            <router-link to="/dashboard" @click="showMobileMenu = false" class="block px-3 py-2 text-sm font-medium text-slate-600 rounded-lg">Dashboard</router-link>
            <router-link to="/admin/revenue" @click="showMobileMenu = false" class="block px-3 py-2 text-sm font-medium text-slate-600 rounded-lg">Revenue</router-link>
            <router-link to="/admin/bookings" @click="showMobileMenu = false" class="block px-3 py-2 text-sm font-medium text-slate-600 rounded-lg">Active Bookings</router-link>
            <router-link to="/admin/flights" @click="showMobileMenu = false" class="block px-3 py-2 text-sm font-medium text-slate-600 rounded-lg">Manage Flights</router-link>
            <router-link to="/admin/users" @click="showMobileMenu = false" class="block px-3 py-2 text-sm font-medium text-slate-600 rounded-lg">Users</router-link>
          </div>
        </template>
        <template v-if="!authStore.isAuthenticated">
          <div class="border-t border-slate-100 pt-2 mt-2 space-y-1">
            <router-link :to="{ name: 'login', query: authRedirectQuery }" @click="showMobileMenu = false" class="block px-3 py-2 text-sm font-medium text-sky-600 rounded-lg">Sign in</router-link>
            <router-link :to="{ name: 'register', query: authRedirectQuery }" @click="showMobileMenu = false" class="block px-3 py-2 text-sm font-medium text-sky-600 rounded-lg">Sign up</router-link>
          </div>
        </template>
      </div>
    </transition>
  </nav>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import socketService from '@/services/socketService'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const showAdminMenu = ref(false)
const showUserMenu = ref(false)
const showMobileMenu = ref(false)
const adminDropdownRef = ref(null)
const userDropdownRef = ref(null)

const socketConnected = socketService.isConnected

const allNavLinks = [
  { to: '/', label: 'Book Flights', public: true },
  { to: '/route-map', label: 'Route Map', public: true },
  { to: '/bookings', label: 'My Bookings', public: false },
  { to: '/price-alerts', label: 'Price Alerts', public: false },
]

const visibleNavLinks = computed(() =>
  allNavLinks.filter((l) => l.public || authStore.isAuthenticated)
)

const authRedirectQuery = computed(() => ({
  redirect: route.fullPath,
}))

const isActive = (path) => route.path === path || route.path.startsWith(path + '/')
const isAdminRoute = computed(() => route.path.startsWith('/admin'))

const userInitials = computed(() => {
  const name = authStore.user?.name || ''
  return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
})

const handleLogout = () => {
  authStore.logout()
  showUserMenu.value = false
  router.push({ name: 'home' })
}

const handleClickOutside = (e) => {
  if (adminDropdownRef.value && !adminDropdownRef.value.contains(e.target)) {
    showAdminMenu.value = false
  }
  if (userDropdownRef.value && !userDropdownRef.value.contains(e.target)) {
    showUserMenu.value = false
  }
}

onMounted(() => document.addEventListener('click', handleClickOutside))
onUnmounted(() => document.removeEventListener('click', handleClickOutside))
</script>
