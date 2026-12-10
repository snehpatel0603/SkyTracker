<template>
  <div class="min-h-screen flex items-center justify-center bg-[linear-gradient(180deg,#f6f1e7_0%,#efe7d8_34%,#fffaf3_70%,#f8fafc_100%)] px-4">
    <div class="w-full max-w-md">
      <div class="text-center mb-8">
        <div class="inline-flex items-center justify-center w-14 h-14 bg-slate-950 rounded-2xl mb-4 shadow-sm">
          <svg class="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 00-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>
          </svg>
        </div>
        <h1 class="font-serif text-4xl text-slate-950">SkyTracker</h1>
        <p class="mt-2 text-slate-600">Create your account and start booking right away</p>
      </div>

      <div class="rounded-[2rem] border border-white/80 bg-white/92 p-8 shadow-[0_32px_90px_rgba(15,23,42,0.12)]">
        <h2 class="text-xl font-semibold text-slate-900 mb-6">Get started</h2>

        <form @submit.prevent="handleRegister" class="space-y-4">
          <BaseInput v-model="form.name" label="Full Name" placeholder="John Doe" :error="errors.name" />
          <BaseInput v-model="form.email" label="Email" type="email" placeholder="you@example.com" :error="errors.email" />
          <BaseInput v-model="form.password" label="Password" type="password" placeholder="Min 6 characters" :error="errors.password" />
          <BaseInput v-model="form.confirmPassword" label="Confirm Password" type="password" placeholder="Repeat password" :error="errors.confirmPassword" />

          <BaseButton type="submit" fullWidth :loading="authStore.isLoading" size="lg">
            Create account
          </BaseButton>
        </form>

        <p class="mt-6 text-center text-sm text-slate-500">
          Already have an account?
          <router-link :to="{ name: 'login', query: route.query.redirect ? { redirect: route.query.redirect } : {} }" class="text-sky-600 font-medium hover:text-sky-700">Sign in</router-link>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import { useAuthStore } from '@/stores/auth'
import BaseInput from '@/components/common/BaseInput.vue'
import BaseButton from '@/components/common/BaseButton.vue'

const router = useRouter()
const route = useRoute()
const toast = useToast()
const authStore = useAuthStore()

const form = reactive({ name: '', email: '', password: '', confirmPassword: '' })
const errors = reactive({ name: '', email: '', password: '', confirmPassword: '' })

const validate = () => {
  Object.keys(errors).forEach((k) => errors[k] = '')
  let valid = true
  if (!form.name) { errors.name = 'Name is required'; valid = false }
  if (!form.email) { errors.email = 'Email is required'; valid = false }
  if (form.password.length < 6) { errors.password = 'Password must be at least 6 characters'; valid = false }
  if (form.password !== form.confirmPassword) { errors.confirmPassword = 'Passwords do not match'; valid = false }
  return valid
}

const handleRegister = async () => {
  if (!validate()) return
  try {
    await authStore.register(form.name, form.email, form.password)
    toast.success('Account created successfully!')
    router.push(route.query.redirect || '/')
  } catch (err) {
    toast.error(err.response?.data?.message || 'Registration failed')
  }
}
</script>
