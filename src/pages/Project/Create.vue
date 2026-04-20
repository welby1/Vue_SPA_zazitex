<script setup>
import { useRouter } from 'vue-router'
import { useToastStore } from '@/stores/toast'
import { ref } from 'vue'
import axios from '@/lib/axios'
import ProjectForm from '@/components/Project/Form.vue'

const toast = useToastStore()
const router = useRouter()

const errors = ref({})

const submit = async (data) => {
  errors.value = {}
  try {
    await axios.post('/projects', data)
    toast.success('Created successfully')
    router.push('/projects')
  } catch (e) {
    if (e.response?.status === 422) {
      errors.value = e.response.data.errors
    }
    
    toast.error('Creation failed')
  }
}
</script>

<template>
  <div class="max-w-2xl mx-auto p-6">
    <h1 class="text-2xl font-bold mb-4">Create Project</h1>
    <ProjectForm 
      :errors="errors"
      @submit="submit"
    />
  </div>
</template>