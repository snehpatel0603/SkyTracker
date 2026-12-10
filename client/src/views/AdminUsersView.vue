<template>
  <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <div class="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 class="text-2xl font-bold text-slate-900">User Management</h1>
        <p class="mt-1 text-slate-500">Review registered users and promote trusted staff to admin from the client.</p>
      </div>
      <div class="rounded-2xl bg-slate-100 px-4 py-3 text-sm text-slate-600">
        {{ adminCount }} admin{{ adminCount === 1 ? '' : 's' }} · {{ users.length }} total users
      </div>
    </div>

    <div v-if="isLoading" class="flex justify-center py-20">
      <LoadingSpinner size="lg" />
    </div>

    <DataTable
      v-else
      :columns="columns"
      :data="users"
    >
      <template #cell-name="{ row }">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-full bg-gradient-to-br from-sky-400 to-sky-600 flex items-center justify-center text-white text-sm font-semibold">
            {{ row.name?.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2) }}
          </div>
          <div>
            <p class="font-medium text-slate-900">{{ row.name }}</p>
            <p v-if="authStore.user?.id === row._id || authStore.user?.id === row.id" class="text-xs text-sky-700">Current session</p>
          </div>
        </div>
      </template>

      <template #cell-role="{ row }">
        <BaseBadge :variant="row.role === 'admin' ? 'warning' : 'info'">
          {{ row.role }}
        </BaseBadge>
      </template>

      <template #cell-createdAt="{ row }">
        {{ formatDate(row.createdAt) }}
      </template>

      <template #cell-actions="{ row }">
        <div class="flex items-center gap-3">
          <BaseSelect
            :modelValue="pendingRoles[userKey(row)] ?? row.role"
            :options="roleOptions"
            @update:modelValue="(value) => setPendingRole(row, value)"
          />
          <BaseButton
            size="sm"
            :loading="savingUserId === userKey(row)"
            :disabled="(pendingRoles[userKey(row)] ?? row.role) === row.role"
            @click="saveRole(row)"
          >
            Save
          </BaseButton>
          <BaseButton
            variant="danger"
            size="sm"
            :loading="deletingUserId === userKey(row)"
            :disabled="authStore.user?.id === userKey(row)"
            @click="removeUser(row)"
          >
            Delete
          </BaseButton>
        </div>
      </template>
    </DataTable>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useToast } from 'vue-toastification'
import { useAuthStore } from '@/stores/auth'
import authService from '@/services/authService'
import { formatDate } from '@/utils/formatters'
import DataTable from '@/components/common/DataTable.vue'
import BaseBadge from '@/components/common/BaseBadge.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseSelect from '@/components/common/BaseSelect.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'

const toast = useToast()
const authStore = useAuthStore()

const users = ref([])
const isLoading = ref(false)
const savingUserId = ref('')
const deletingUserId = ref('')
const pendingRoles = ref({})

const columns = [
  { key: 'name', label: 'Name' },
  { key: 'email', label: 'Email' },
  { key: 'role', label: 'Role' },
  { key: 'createdAt', label: 'Joined' },
  { key: 'actions', label: 'Actions' },
]

const roleOptions = [
  { value: 'user', label: 'User' },
  { value: 'admin', label: 'Admin' },
]

const userKey = (row) => row._id || row.id

const adminCount = computed(() => users.value.filter((user) => user.role === 'admin').length)

const setPendingRole = (row, value) => {
  pendingRoles.value = {
    ...pendingRoles.value,
    [userKey(row)]: value,
  }
}

const loadUsers = async () => {
  isLoading.value = true
  try {
    const { data } = await authService.getUsers()
    users.value = data.data
    pendingRoles.value = Object.fromEntries(
      data.data.map((user) => [userKey(user), user.role])
    )
  } catch {
    users.value = []
  } finally {
    isLoading.value = false
  }
}

const saveRole = async (row) => {
  const id = userKey(row)
  savingUserId.value = id

  try {
    const { data } = await authService.updateUserRole(id, pendingRoles.value[id])
    const index = users.value.findIndex((user) => userKey(user) === id)
    if (index !== -1) {
      users.value[index] = { ...users.value[index], ...data.data, _id: id }
    }

    if (authStore.user?.id === id) {
      await authStore.fetchUser()
    }

    toast.success(`Updated ${row.name}'s role`)
  } catch (error) {
    pendingRoles.value[id] = row.role
    toast.error(error.response?.data?.message || 'Failed to update role')
  } finally {
    savingUserId.value = ''
  }
}

const removeUser = async (row) => {
  const id = userKey(row)
  if (!confirm(`Delete ${row.name}? This cannot be undone.`)) return

  deletingUserId.value = id
  try {
    await authService.deleteUser(id)
    users.value = users.value.filter((user) => userKey(user) !== id)
    delete pendingRoles.value[id]
    toast.success(`Deleted ${row.name}`)
  } catch (error) {
    toast.error(error.response?.data?.message || 'Failed to delete user')
  } finally {
    deletingUserId.value = ''
  }
}

onMounted(loadUsers)
</script>
