<script setup>
import { useRoute, useRouter } from 'vue-router'
import { ref } from 'vue'
import api from '@/lib/axios'
import { useToastStore } from '@/stores/toast'
import TaskForm from '@/components/Task/Form.vue'

const toast = useToastStore()
const route = useRoute()
const router = useRouter()

const errors = ref({})

const submit = async (data) => {
    errors.value = {}
    try {
      await api.post(`/projects/${route.params.id}/tasks`, data)
      toast.success('Created successfully')
      router.push(`/projects/${route.params.id}`)
    } catch (e) {
      if (e.response?.status === 422) {
        errors.value = e.response.data.errors
      }

      toast.error('Creation failed')
    }
}
</script>

<template>
    <div class="max-w-xl mx-auto p-6">
        <h1 class="text-2xl font-bold mb-6">Create Task</h1>
        
        <TaskForm 
          :errors="errors"
          @submit="submit"
        />
    </div>
</template>