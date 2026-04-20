<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useToastStore } from '@/stores/toast'
import axios from '@/lib/axios'
import TaskForm from '@/components/Task/Form.vue'

const toast = useToastStore()
const auth = useAuthStore()
const route = useRoute()
const router = useRouter()

const task = ref(null)
const errors = ref({})

const isUserEditMode = computed(() => auth.isUser)

const canEditTask = computed(() => {
    if (!task.value) return false

    if (auth.isAdmin || auth.isManager) return true

    if(auth.isUser) {
        return task.value.assignee?.id === auth.user?.id
    }

    return false
})

const fetchTask = async () => {
    try {
        const { data } = await axios.get(`/tasks/${route.params.taskId}`)

        task.value = data.data

        if (!canEditTask.value) {
            router.replace(`/projects/${route.params.id}/tasks/${route.params.taskId}`)
        }
    } catch (e) {
        router.replace(`/projects/${route.params.id}`)
    }
}

const submit = async (payload) => {
  errors.value = {}

  try {
    if (isUserEditMode.value){
        await axios.patch(`/tasks/${route.params.taskId}/status`, {
            status: payload.status
        })
    } else {
         await axios.put(`/tasks/${route.params.taskId}`, payload)
    }
    
    toast.success('Updated successfully')
    router.push(`/projects/${route.params.id}/tasks/${route.params.taskId}`)
  } catch (e) {
    if (e.response?.status === 422) {
      errors.value = e.response.data.errors
    }

    toast.error('Update failed')
  }
}

onMounted(async () => {
  await fetchTask()
})
</script>

<template>
  <div class="max-w-xl mx-auto p-6">
    <h1 v-if="task" class="text-2xl font-bold mb-6">Edit Task</h1>

    <TaskForm
        v-if="task"
        :model-value="task"
        :errors="errors"
        @submit="submit"
    />
  </div>
</template>