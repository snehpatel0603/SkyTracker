<template>
  <div class="min-h-screen bg-[linear-gradient(180deg,#f6f1e7_0%,#efe7d8_24%,#fffaf3_52%,#f8fafc_100%)]">
    <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div class="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p class="text-xs font-semibold uppercase tracking-[0.24em] text-sky-800">Account</p>
          <h1 class="mt-2 font-serif text-4xl text-slate-950">Profile settings</h1>
          <p class="mt-2 text-sm text-slate-600">Update your details, change your account email, and keep your traveler profile current.</p>
        </div>
      </div>

      <div class="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <section class="rounded-[2rem] border border-white/80 bg-white/92 p-6 shadow-sm">
          <div class="flex items-center gap-4">
            <div class="flex h-16 w-16 items-center justify-center rounded-full bg-[linear-gradient(135deg,#0f766e,#0369a1)] text-xl font-semibold text-white">
              {{ initials }}
            </div>
            <div>
              <p class="text-lg font-semibold text-slate-950">{{ authStore.user?.name }}</p>
              <p class="text-sm text-slate-500">{{ authStore.user?.email }}</p>
              <span class="mt-2 inline-flex rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700">
                {{ authStore.user?.role }}
              </span>
            </div>
          </div>

          <div class="mt-6 space-y-4">
            <div class="rounded-[1.4rem] bg-slate-50 p-4">
              <p class="text-xs uppercase tracking-[0.18em] text-slate-400">Role</p>
              <p class="mt-2 text-base font-semibold text-slate-950">{{ authStore.user?.role }}</p>
            </div>
            <div class="rounded-[1.4rem] bg-slate-50 p-4">
              <p class="text-xs uppercase tracking-[0.18em] text-slate-400">Joined</p>
              <p class="mt-2 text-base font-semibold text-slate-950">{{ formatDate(authStore.user?.createdAt) }}</p>
            </div>
            <div class="rounded-[1.4rem] bg-slate-50 p-4">
              <p class="text-xs uppercase tracking-[0.18em] text-slate-400">Booking access</p>
              <p class="mt-2 text-sm leading-6 text-slate-700">Your bookings stay attached to this account, and itinerary PDFs can be opened or downloaded from the booking details page.</p>
            </div>
          </div>
        </section>

        <section class="rounded-[2rem] border border-white/80 bg-white/92 p-6 shadow-sm">
          <h2 class="text-2xl font-semibold text-slate-950">Edit profile</h2>
          <p class="mt-2 text-sm text-slate-600">Update your name, change your email, or set a new password here.</p>

          <form class="mt-6 space-y-4" @submit.prevent="handleSave">
            <BaseInput v-model="form.name" label="Full name" placeholder="Your name" :error="errors.name" />
            <BaseInput v-model="form.email" label="Email address" type="email" placeholder="you@example.com" :error="errors.email" />
            <BaseInput v-model="form.password" label="New password" type="password" placeholder="Leave blank to keep your current password" :error="errors.password" />
            <BaseInput v-model="form.confirmPassword" label="Confirm password" type="password" placeholder="Repeat the new password" :error="errors.confirmPassword" />

            <div class="flex flex-wrap gap-3 pt-2">
              <BaseButton type="submit" :loading="authStore.isLoading">
                Save changes
              </BaseButton>
            </div>
          </form>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, reactive, watch } from 'vue'
import { useToast } from 'vue-toastification'
import { useAuthStore } from '@/stores/auth'
import { formatDate } from '@/utils/formatters'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseInput from '@/components/common/BaseInput.vue'

const toast = useToast()
const authStore = useAuthStore()

const form = reactive({
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
})
const errors = reactive({
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
})

watch(
  () => authStore.user,
  (user) => {
    form.name = user?.name || ''
    form.email = user?.email || ''
  },
  { immediate: true }
)

const initials = computed(() =>
  (authStore.user?.name || '')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
)

const validate = () => {
  errors.name = ''
  errors.email = ''
  errors.password = ''
  errors.confirmPassword = ''
  let valid = true

  if (!form.name.trim()) {
    errors.name = 'Name is required'
    valid = false
  }
  if (!form.email.trim()) {
    errors.email = 'Email is required'
    valid = false
  }
  if (form.password && form.password.length < 6) {
    errors.password = 'Password must be at least 6 characters'
    valid = false
  }
  if (form.password !== form.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match'
    valid = false
  }

  return valid
}

const handleSave = async () => {
  if (!validate()) return

  try {
    const result = await authStore.updateProfile({
      name: form.name,
      email: form.email,
      password: form.password || undefined,
    })
    form.password = ''
    form.confirmPassword = ''
    toast.success('Profile updated successfully')
  } catch (error) {
    toast.error(error.response?.data?.message || 'Failed to update profile')
  }
}
</script>
