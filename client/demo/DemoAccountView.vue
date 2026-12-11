<template>
  <div class="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
    <header class="mb-8 max-w-2xl">
      <h1 class="font-serif text-4xl tracking-tight text-slate-950 sm:text-5xl">Sign in to SkyTracker</h1>
      <p class="mt-4 leading-7 text-slate-600">
        Choose an account to try a booking or explore manager reports. Demo profiles and bookings are saved in this browser.
      </p>
    </header>

    <div class="grid items-start gap-5 lg:grid-cols-2">
      <section aria-labelledby="sample-accounts" class="rounded-3xl border border-white/80 bg-white/90 p-6 shadow-sm sm:p-8">
        <h2 id="sample-accounts" class="text-xl font-semibold text-slate-950">Sample accounts</h2>
        <div class="mt-5 grid gap-3">
          <button
            v-if="samplePassenger"
            type="button"
            class="flex items-center justify-between gap-4 rounded-2xl bg-sky-50 px-4 py-4 text-left text-slate-950 ring-1 ring-inset ring-sky-100 transition hover:bg-sky-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-700"
            @click="signIn(samplePassenger)"
          >
            <span>
              <span class="block font-semibold">Continue as passenger</span>
              <span class="mt-1 block text-sm text-slate-600">Compare fares and manage sample bookings.</span>
            </span>
            <span aria-hidden="true" class="text-sky-700">→</span>
          </button>
          <button
            v-if="sampleManager"
            type="button"
            class="flex items-center justify-between gap-4 rounded-2xl bg-slate-950 px-4 py-4 text-left text-white transition hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
            @click="signIn(sampleManager)"
          >
            <span>
              <span class="block font-semibold">Continue as manager</span>
              <span class="mt-1 block text-sm text-slate-300">View booking volumes, statuses, and demo sales.</span>
            </span>
            <span aria-hidden="true" class="text-sky-300">→</span>
          </button>
        </div>

        <div v-if="savedProfiles.length" class="mt-6 border-t border-slate-200 pt-5">
          <h3 class="text-sm font-semibold text-slate-900">Profiles on this browser</h3>
          <ul class="mt-3 grid gap-2">
            <li v-for="profile in savedProfiles" :key="profile.id">
              <button
                type="button"
                class="w-full break-words rounded-xl border border-slate-200 px-4 py-2.5 text-left text-sm font-medium text-slate-800 hover:border-sky-300 hover:bg-sky-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-700"
                @click="signIn(profile)"
              >
                Continue as {{ profile.name }}
              </button>
            </li>
          </ul>
        </div>
      </section>

      <section aria-labelledby="create-profile" class="rounded-3xl border border-amber-100 bg-amber-50/80 p-6 sm:p-8">
        <h2 id="create-profile" class="text-xl font-semibold text-slate-950">Create a demo account</h2>
        <p id="profile-help" class="mt-2 text-sm leading-6 text-slate-600">
          Use a fictional name. Each new profile starts as a passenger.
        </p>
        <form class="mt-5 grid gap-3" @submit.prevent="createAccount">
          <label for="demo-display-name" class="text-sm font-semibold text-slate-800">Fictional display name</label>
          <input
            id="demo-display-name"
            v-model.trim="displayName"
            type="text"
            maxlength="40"
            required
            autocomplete="off"
            aria-describedby="profile-help"
            class="w-full rounded-xl border border-amber-200 bg-white px-4 py-3 text-slate-950 placeholder:text-slate-500 focus:border-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-700/20"
            placeholder="River Park"
          />
          <button
            type="submit"
            class="mt-2 justify-self-start rounded-xl bg-amber-300 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
          >
            Create demo account
          </button>
        </form>
      </section>
    </div>
    <p v-if="error" role="alert" class="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
      {{ error }}
    </p>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDemoStore } from './store.js'

const store = useDemoStore()
const route = useRoute()
const router = useRouter()
const displayName = ref('')
const error = ref('')

const samplePassenger = computed(() => store.accounts.find(account => account.role === 'passenger'))
const sampleManager = computed(() => store.accounts.find(account => account.role === 'manager'))
const savedProfiles = computed(() =>
  store.accounts.filter(account => account.role === 'passenger' && account.id !== samplePassenger.value?.id)
)

function finishSignIn(account) {
  if (account.role === 'manager') return router.replace({ name: 'demo-manager' })

  const redirect = route.query.redirect
  if (typeof redirect === 'string' && redirect.startsWith('/') && !redirect.startsWith('//')) {
    const target = router.resolve(redirect)
    if (target.name === 'demo-book' || target.name === 'demo-bookings') {
      return router.replace({ name: target.name, params: target.params, query: target.query })
    }
  }

  return router.replace({ name: 'home' })
}

function signIn(account) {
  error.value = ''
  if (store.signIn(account.id)) return finishSignIn(account)
  error.value = 'That demo profile is unavailable. Choose another sample account or create a profile.'
}

function createAccount() {
  error.value = ''
  const account = store.createProfile(displayName.value)
  if (account) return finishSignIn(account)
  error.value = 'Enter a fictional name with up to 40 characters.'
}
</script>
