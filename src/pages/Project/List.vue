<script setup>
import { onMounted, ref, computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useToastStore } from '@/stores/toast'
import axios from '@/lib/axios'
import { RouterLink } from 'vue-router'

const auth = useAuthStore()
const toast = useToastStore()

const projects = ref([])
const pagination = ref({})
const loading = ref(false)
const error = ref(null)

const canCreateProject = computed(() => {
  return auth.isAdmin || auth.isManager
})
const canEditDeleteProject = computed(() => {
  return auth.isAdmin || auth.isManager
})

async function fetchProjects(page = 1) {
  loading.value = true
  error.value = null

  try {
    const { data } = await axios.get('/projects', {
      params: { page },
    })

    projects.value = data.data
    pagination.value = {
      current_page: data.meta.current_page,
      last_page: data.meta.last_page,
      total: data.meta.total,
    }
  } catch (e) {
    error.value = 'Failed to load projects'
  } finally {
    loading.value = false
  }
}

const deleteProject = async (id) => {
  if (!confirm('Delete this project?')) return

  await axios.delete(`/projects/${id}`)
  toast.success('Deleted successfully')
  projects.value = projects.value.filter(p => p.id !== id)

  pagination.value.total > 0 && pagination.value.total--
}

onMounted(() => {
  fetchProjects()
})
</script>

<template>
  <div class="max-w-6xl mx-auto p-6">
    <!-- Header -->
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-bold">
        Projects
        <span class="text-gray-500" v-if="pagination.total > 0">
          ({{ pagination.total }})
        </span>
      </h1>
      <RouterLink v-if="canCreateProject" to="/projects/create" class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
        Create Project
      </RouterLink>
    </div>
    <!-- Loading -->
    <div v-if="loading" class="text-gray-500">
      Loading projects...
    </div>
    <!-- Error -->
    <div v-if="error" class="text-red-600">
      {{ error }}
    </div>
    <!-- Empty -->
    <div v-if="!loading && projects.length === 0" class="text-gray-500">
      No projects found.
    </div>
    <!-- Projects list -->
    <div v-if="projects.length" class="space-y-4">
      <div v-for="project in projects" :key="project.id" class="p-4 border rounded hover:bg-gray-50">
        <div class="flex justify-between items-center">
          <div>
            <h2 class="text-lg font-semibold">
              {{ project.name }}
            </h2>
            <p class="text-sm text-gray-500">
              Owner: {{ project.owner.name }}
            </p>
            <p class="text-sm text-gray-500">
              Tasks: {{ project.tasks_count }}
            </p>
          </div>
          <div>
            <RouterLink :to="`/projects/${project.id}`" class="mx-3 text-blue-600 hover:underline">
              View
            </RouterLink>
            <RouterLink v-if="canEditDeleteProject" :to="`/projects/${project.id}/edit`" class="mx-3 text-blue-600 hover:underline">
              Edit
            </RouterLink>
            <button v-if="canEditDeleteProject" @click="deleteProject(project.id)" class="bg-red-600 text-white px-3 py-1 rounded">
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
    <!-- Pagination -->
    <div v-if="pagination.last_page > 1" class="flex gap-2 mt-6">
      <button v-for="page in pagination.last_page" :key="page" @click="fetchProjects(page)" class="px-3 py-1 border rounded" :class="{
            'bg-blue-600 text-white': page === pagination.current_page,
            'hover:bg-gray-100': page !== pagination.current_page,
          }">
          {{ page }}
        </button>
    </div>
  </div>
</template>