<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import axios from '@/lib/axios'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()

const task = ref(null)
const loading = ref(false)
const error = ref(null)

const canEditTask = computed(() => {
  if (!task.value) return false

  if (auth.isAdmin || auth.isManager) return true

  if (auth.isUser) {
    return task.value.assignee?.id === auth.user?.id
  }

  return false
})

const fetchTask = async () => {
  loading.value = true
  error.value = null

  try {
    const { data } = await axios.get(`/tasks/${route.params.taskId}`)
    task.value = data.data
  } catch (e) {
    if (e.response?.status === 403 || e.response?.status === 404) {
      router.push(`/projects/${route.params.id}`)
    } else {
      error.value = 'Failed to load task'
    }
  } finally {
    loading.value = false
  }
}

onMounted(fetchTask)
</script>

<template>
    <div class="max-w-4xl mx-auto p-6">
        <!-- Loading -->
        <div v-if="loading" class="text-gray-500">
            Loading task...
        </div>
        <!-- Error -->
        <div v-if="error" class="text-red-600">
            {{ error }}
        </div>
        <!-- Task -->
        <div v-if="task" class="space-y-6">
            <!-- Header -->
            <div class="flex justify-between items-start">
                <div>
                    <h1 class="text-2xl font-bold">
                        {{ task.title }}
                    </h1>
                    <p class="text-gray-500 text-sm">
                        Project:
                        <RouterLink :to="`/projects/${task.project.id}`" class="text-blue-600 hover:underline">
                            {{ task.project.name }}
                        </RouterLink>
                    </p>
                </div>
                <RouterLink 
                    v-if="canEditTask"
                    :to="`/projects/${task.project.id}/tasks/${task.id}/edit`"
                    class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                    Edit
                </RouterLink>
            </div>
            <!-- Details grid -->
            <div class="grid grid-cols-2 gap-6">
                <div>
                    <label class="text-sm text-gray-500">Status</label>
                    <div class="font-medium capitalize">
                        {{ task.status ?? '—' }}
                    </div>
                </div>
                <div>
                    <label class="text-sm text-gray-500">Priority</label>
                    <div class="font-medium capitalize">
                        {{ task.priority ?? '—' }}
                    </div>
                </div>
                <div>
                    <label class="text-sm text-gray-500">Assigned to</label>
                    <div class="font-medium">
                        {{ task.assignee?.name ?? 'Unassigned' }}
                    </div>
                </div>
                <div>
                    <label class="text-sm text-gray-500">Due date</label>
                    <div class="font-medium">
                        {{ task.due_date ?? '—' }}
                    </div>
                </div>
                <div>
                    <label class="text-sm text-gray-500">Created at</label>
                    <div class="font-medium">
                        {{ task.created_at }}
                    </div>
                </div>
            </div>
            <!-- Description -->
            <div>
                <label class="text-sm text-gray-500">Description</label>
                <p class="mt-1 text-gray-700 whitespace-pre-line">
                    {{ task.description ?? '—' }}
                </p>
            </div>
            <!-- Back -->
            <div>
                <RouterLink :to="`/projects/${task.project.id}`" class="text-blue-600 hover:underline">
                    ← Back to project
                </RouterLink>
            </div>
        </div>
    </div>
</template>