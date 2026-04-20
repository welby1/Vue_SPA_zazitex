<script setup>
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from '@/lib/axios'
import ProjectForm from '@/components/Project/Form.vue'
import { useAuthStore } from '@/stores/auth'
import { useToastStore } from '@/stores/toast'

const auth = useAuthStore()
const toast = useToastStore()
const route = useRoute()
const router = useRouter()

const project = ref(null)
const loading = ref(false)
const errors = ref({})

const fetchProject = async () => {
    const res = await axios.get(`/projects/${route.params.id}`)
    project.value = res.data.data
}

const updateProject = async (data) => {
    errors.value = {}

    try {
        await axios.put(`/projects/${route.params.id}`, data)
        toast.success('Updated successfully')
        router.push('/projects')
    } catch (e) {
        if (e.response?.status === 422) {
            errors.value = e.response.data.errors
        }

        toast.error('Update failed')
    }
}

onMounted(async () => {
    await fetchProject()
})
</script>

<template>
    <div class="max-w-3xl mx-auto p-6">
        <div v-if="!project">Loading...</div>
        <div v-else>
            <!-- EDIT FORM -->
            <h2 class="text-lg font-semibold mb-2">Edit Project</h2>
            <ProjectForm 
                :model-value="project"
                :errors="errors"
                @submit="updateProject" 
            />
        </div>
    </div>
</template>