<script setup>
import { ref, onMounted } from 'vue'
import api from '@/lib/axios'

const users = ref([])
const meta = ref({})
const loading = ref(false)

const fetchUsers = async (page = 1) => {
  loading.value = true
  const { data } = await api.get('/users', {
    params: { page },
  })

  users.value = data.data
  meta.value = data.meta
  loading.value = false
}

onMounted(() => {
  fetchUsers()
})
</script>

<template>
  <div class="p-6">
    <h1 class="text-2xl font-bold mb-4">Users</h1>

    <table class="w-full border">
      <thead class="bg-gray-100">
        <tr>
          <th class="p-2 border">ID</th>
          <th class="p-2 border">Name</th>
          <th class="p-2 border">Email</th>
          <th class="p-2 border">Role</th>
        </tr>
      </thead>

      <tbody>
        <tr v-for="user in users" :key="user.id">
          <td class="border p-2">{{ user.id }}</td>
          <td class="border p-2">{{ user.name }}</td>
          <td class="border p-2">{{ user.email }}</td>
          <td class="border p-2">{{ user.role }}</td>
        </tr>
      </tbody>
    </table>

    <!-- Pagination -->
    <div class="flex gap-2 mt-4">
      <button
        v-for="page in meta.last_page"
        :key="page"
        @click="fetchUsers(page)"
        class="px-3 py-1 border rounded"
        :class="{ 'bg-blue-600 text-white': page === meta.current_page }"
      >
        {{ page }}
      </button>
    </div>
  </div>
</template>