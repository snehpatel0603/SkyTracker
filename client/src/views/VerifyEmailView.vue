<template>
  <div class="min-h-screen flex items-center justify-center bg-[linear-gradient(180deg,#f6f1e7_0%,#efe7d8_34%,#fffaf3_70%,#f8fafc_100%)] px-4">
    <div class="w-full max-w-lg rounded-[2rem] border border-white/80 bg-white/92 p-8 shadow-[0_32px_90px_rgba(15,23,42,0.12)]">
      <p class="text-xs font-semibold uppercase tracking-[0.24em] text-sky-800">SkyTracker</p>
      <h1 class="mt-3 font-serif text-4xl text-slate-950">Verify your email</h1>
      <p class="mt-3 text-sm leading-7 text-slate-600">
        We’re checking your verification link now so your account can sign in with a real verified email address.
      </p>

      <div class="mt-6 rounded-[1.5rem] bg-slate-50 p-5">
        <p class="text-sm font-semibold text-slate-950">{{ statusTitle }}</p>
        <p class="mt-2 text-sm text-slate-600">{{ statusMessage }}</p>
      </div>

      <div class="mt-6 flex flex-wrap gap-3">
        <BaseButton v-if="status === 'success'" @click="router.push('/profile')">
          Go to profile
        </BaseButton>
        <BaseButton v-else variant="secondary" @click="router.push('/login')">
          Back to login
        </BaseButton>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import { useAuthStore } from '@/stores/auth'
import BaseButton from '@/components/common/BaseButton.vue'

const route = useRoute()
const router = useRouter()
const toast = useToast()
const authStore = useAuthStore()
const status = ref('loading')

const statusTitle = computed(() => {
  if (status.value === 'loading') return 'Verifying your account...'
  if (status.value === 'success') return 'Email verified'
  return 'Verification failed'
})

const statusMessage = computed(() => {
  if (status.value === 'loading') return 'Please wait while we confirm your email.'
  if (status.value === 'success') return 'Your account is now verified and you have been signed in.'
  return 'This verification link is invalid or has expired. Request a new one from your profile or registration flow.'
})

onMounted(async () => {
  const token = String(route.query.token || '')
  if (!token) {
    status.value = 'error'
    return
  }

  try {
    await authStore.verifyEmail(token)
    status.value = 'success'
    toast.success('Email verified successfully')
  } catch (error) {
    status.value = 'error'
    toast.error(error.response?.data?.message || 'Failed to verify email')
  }
})
</script>
