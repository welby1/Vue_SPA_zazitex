<script setup>
import { onMounted, ref, computed, watch } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import axios from '@/lib/axios'
import ProjectForm from '@/components/Project/Form.vue'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()

const project = ref(null)
const tasks = ref([])
const users = ref([])
const pagination = ref({})
const loadingTasks = ref(false)
const filters = ref({
  status: '',
  priority: '',
  assignee_id: '',
})

const canCreateTask = computed(() => {
    return auth.isAdmin || auth.isManager
})

const canEditTask = (task) => {
    // admin, manager can edit task
    if (auth.isAdmin || auth.isManager) return true

    // user can edit assigned task
    if (auth.isUser) {
        return task.assignee?.id === auth.user?.id
    }

    return false
}

const canDeleteTask = computed(() => {
    return auth.isAdmin || auth.isManager
})

const deleteTask = async (taskId) => {
    if (!confirm('Delete this task?')) return

    await axios.delete(`/tasks/${taskId}`)
    fetchTasks(pagination.value.current_page)
}

const resetFilters = () => {
  filters.value = {
    status: '',
    priority: '',
    assignee_id: '',
  }
}

const fetchProject = async () => {
    const res = await axios.get(`/projects/${route.params.id}`)
    project.value = res.data.data
}

const fetchTasks = async (page = 1) => {
    loadingTasks.value = true

    const { data } = await axios.get(
        `/projects/${route.params.id}/tasks`,
        { 
            params: {
                page,
                ...filters.value,
            }
        }
    )

    tasks.value = data.data
    pagination.value = data.meta

    loadingTasks.value = false
}

const fetchUsers = async () => {
  const { data } = await axios.get('/assignees')
  users.value = data
}

watch(filters, () => {
  fetchTasks(1) // reset to page 1
}, { deep: true })

onMounted(async () => {
    await fetchProject()
    await fetchTasks()
    await fetchUsers()
})
</script>

<template>
    <!-- PROJECT INFO -->
    <div class="max-w-3xl mx-auto p-6">
        <div v-if="!project">Loading...</div>
        <div v-else>
            <h1 class="text-2xl font-bold mb-8">
                {{ project.name }}
            </h1>
            <p class="text-gray-600 mb-8">
                {{ project.description }}
            </p>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div class="space-y-3">
                    <div>
                        <p class="text-gray-400 text-xs uppercase">Created At</p>
                        <p class="text-gray-800">
                            {{ new Date(project.created_at).toLocaleString() }}
                        </p>
                    </div>
                    <div>
                        <p class="text-gray-400 text-xs uppercase">Tasks</p>
                        <p class="text-gray-800">
                            {{ project.tasks_count }}
                        </p>
                    </div>
                </div>
                <div class="space-y-3">
                    <div>
                        <p class="text-gray-400 text-xs uppercase">Owner Name</p>
                        <p class="text-gray-800">
                            {{ project.owner?.name }}
                        </p>
                    </div>
                    <div>
                        <p class="text-gray-400 text-xs uppercase">Owner Email</p>
                        <p class="text-gray-800">
                            {{ project.owner?.email }}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    </div>
    <!-- PROJECT TASKS -->
    <div class="max-w-3xl mx-auto mt-10">
        <h2 class="text-xl font-semibold mb-4">
            Tasks ({{ pagination.total ?? 0 }})
        </h2>

        <div class="flex flex-wrap gap-4 mb-4">
            <RouterLink
                v-if="canCreateTask"
                :to="`/projects/${route.params.id}/tasks/create`"
                class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
                + New Task
            </RouterLink>
            <!-- Status -->
            <select
                v-model="filters.status"
                class="border rounded p-2 text-sm"
            >
                <option value="">All statuses</option>
                <option value="todo">Todo</option>
                <option value="in_progress">In progress</option>
                <option value="done">Done</option>
            </select>

            <!-- Priority -->
            <select
                v-model="filters.priority"
                class="border rounded p-2 text-sm"
            >
                <option value="">All priorities</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
            </select>

            <!-- Assignee -->
            <select
                v-model="filters.assignee_id"
                class="border rounded p-2 text-sm"
            >
                <option value="">Users</option>
                <option
                    v-for="user in users"
                    :key="user.id"
                    :value="user.id"
                >
                    {{ user.name }}
                </option>
            </select>

            <!-- Reset -->
            <button
                @click="resetFilters"
                class="text-sm text-gray-600 underline"
            >
                Reset
            </button>
        </div>

        <!-- Table -->
        <div class="min-h-[420px] min-w-5xl">
        <table class="min-w-5xl mx-auto my-4 border border-gray-200 rounded text-sm">
            <thead class="bg-gray-100">
            <tr>
                <th class="p-2 text-left">Title</th>
                <th class="p-2 text-left">Status</th>
                <th class="p-2 text-left">Priority</th>
                <th class="p-2 text-left">Assignee</th>
                <th class="p-2 text-right">Actions</th>
            </tr>
            </thead>

            <tbody>
                <tr v-if="loadingTasks">
                    <td colspan="4" class="h-[420px]">
                        <div class="flex items-center justify-center h-full">
                        <div class="h-10 w-10 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600"></div>
                        </div>
                    </td>
                </tr>

                <tr v-else-if="!tasks.length">
                    <td colspan="4" class="h-[420px] text-center text-gray-500 text-lg">
                        No tasks found
                    </td>
                </tr>

                <tr
                    v-else
                    v-for="task in tasks"
                    :key="task.id"
                    class="border-t"
                >
                    <td class="p-2">
                    {{ task.title }}
                    </td>

                    <td class="p-2 capitalize">
                    {{ task.status.replace('_', ' ') }}
                    </td>

                    <td class="p-2 capitalize">
                    {{ task.priority }}
                    </td>

                    <td class="p-2">
                    {{ task.assignee?.name ?? '—' }}
                    </td>

                    <td class="p-2 text-right space-x-3">
                    <RouterLink
                        :to="`/projects/${route.params.id}/tasks/${task.id}`"
                        class="text-blue-600 hover:underline"
                    >
                        View
                    </RouterLink>

                    <RouterLink
                        v-if="canEditTask(task)"
                        :to="`/projects/${route.params.id}/tasks/${task.id}/edit`"
                        class="text-blue-600 hover:underline"
                    >
                        Edit
                    </RouterLink>

                    <button
                        v-if="canDeleteTask"
                        @click="deleteTask(task.id)"
                        class="text-red-600 hover:underline"
                    >
                        Delete
                    </button>
                    </td>
                </tr>
            </tbody>
        </table>
        </div>

        <!-- Pagination -->
        <div
            v-if="pagination.last_page > 1"
            class="flex gap-2 mt-4"
        >
            <button
            v-for="page in pagination.last_page"
            :key="page"
            @click="fetchTasks(page)"
            class="px-3 py-1 border rounded"
            :class="{
                'bg-blue-600 text-white': page === pagination.current_page,
            }"
            >
            {{ page }}
            </button>
        </div>
    </div>
</template>