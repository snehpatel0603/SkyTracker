<template>
  <div class="min-h-screen flex items-center justify-center bg-[linear-gradient(180deg,#f6f1e7_0%,#efe7d8_34%,#fffaf3_70%,#f8fafc_100%)] px-4">
    <div class="w-full max-w-md">
      <!-- Logo -->
      <div class="text-center mb-8">
        <div class="inline-flex items-center justify-center w-14 h-14 bg-slate-950 rounded-2xl mb-4 shadow-sm">
          <svg class="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 00-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>
          </svg>
        </div>
        <h1 class="font-serif text-4xl text-slate-950">SkyTracker</h1>
        <p class="mt-2 text-slate-600">Sign in and continue managing your trips</p>
      </div>

      <!-- Card -->
      <div class="rounded-[2rem] border border-white/80 bg-white/92 p-8 shadow-[0_32px_90px_rgba(15,23,42,0.12)]">
        <h2 class="text-xl font-semibold text-slate-900 mb-6">Sign in to your account</h2>

        <form @submit.prevent="handleLogin" class="space-y-5">
          <BaseInput
            v-model="form.email"
            label="Email"
            type="email"
            placeholder="you@example.com"
            :error="errors.email"
          />
          <BaseInput
            v-model="form.password"
            label="Password"
            type="password"
            placeholder="Enter your password"
            :error="errors.password"
          />

          <BaseButton type="submit" fullWidth :loading="authStore.isLoading" size="lg">
            Sign in
          </BaseButton>
        </form>

        <p class="mt-6 text-center text-sm text-slate-500">
          Don't have an account?
          <router-link :to="{ name: 'register', query: route.query.redirect ? { redirect: route.query.redirect } : {} }" class="text-sky-600 font-medium hover:text-sky-700">Create one</router-link>
        </p>

        <div class="mt-6 p-3 bg-slate-50 rounded-lg">
          <p class="text-xs font-medium text-slate-500 mb-2">Demo credentials:</p>
          <div class="space-y-1 text-xs text-slate-600">
            <p><span class="font-medium">Admin:</span> admin@skytracker.com / Admin123!</p>
            <p><span class="font-medium">User:</span> user@skytracker.com / User123!</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useToast } from 'vue-toastification'
import { useAuthStore } from '@/stores/auth'
import BaseInput from '@/components/common/BaseInput.vue'
import BaseButton from '@/components/common/BaseButton.vue'

const router = useRouter()
const route = useRoute()
const toast = useToast()
const authStore = useAuthStore()

const form = reactive({ email: '', password: '' })
const errors = reactive({ email: '', password: '' })

const validate = () => {
  errors.email = ''
  errors.password = ''
  let valid = true
  if (!form.email) { errors.email = 'Email is required'; valid = false }
  if (!form.password) { errors.password = 'Password is required'; valid = false }
  return valid
}

const handleLogin = async () => {
  if (!validate()) return
  try {
    await authStore.login(form.email, form.password)
    toast.success('Welcome back!')
    router.push(route.query.redirect || '/')
  } catch (err) {
    toast.error(err.response?.data?.message || 'Login failed')
  }
}
</script>
