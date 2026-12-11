<template>
  <header class="border-b border-slate-800 bg-slate-950 text-white">
    <nav aria-label="Demo" class="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-5 gap-y-3 px-4 py-4 sm:px-6 lg:px-8">
      <div class="flex flex-wrap items-center gap-3">
        <RouterLink :to="{ name: 'home' }" class="text-xl font-semibold tracking-tight hover:text-sky-200">
          SkyTracker
        </RouterLink>
        <span class="rounded-full bg-sky-400/15 px-2.5 py-1 text-xs font-medium text-sky-200">Portfolio demo</span>
      </div>
      <div class="flex flex-wrap items-center gap-2 text-sm font-medium">
        <RouterLink
          :to="sampleRoute"
          class="rounded-xl bg-white/10 px-3 py-2 text-white hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300"
        >
          Try Toronto → Vancouver
        </RouterLink>
        <template v-if="demo.account">
          <RouterLink
            :to="{ name: demo.account.role === 'manager' ? 'demo-manager' : 'demo-bookings' }"
            class="rounded-xl bg-sky-300 px-3 py-2 font-semibold text-slate-950 hover:bg-sky-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300"
          >
            {{ demo.account.role === 'manager' ? 'Manager dashboard' : 'My bookings' }}
          </RouterLink>
          <button
            type="button"
            class="rounded-xl px-3 py-2 text-slate-200 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300"
            @click="signOut"
          >
            Sign out
          </button>
        </template>
        <RouterLink
          v-else
          :to="{ name: 'demo-account' }"
          class="rounded-xl bg-sky-300 px-3 py-2 font-semibold text-slate-950 hover:bg-sky-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300"
        >
          Sign in or create a demo account
        </RouterLink>
      </div>
    </nav>
  </header>
  <main>
    <RouterView />
  </main>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useDemoStore } from './store.js'

const router = useRouter()
const demo = useDemoStore()

const sampleRoute = {
  name: 'flights',
  query: { from: 'Toronto (YYZ)', to: 'Vancouver (YVR)' },
}

function signOut() {
  demo.signOut()
  router.replace({ name: 'home' })
}
</script>
