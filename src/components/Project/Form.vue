<script setup>
import { onMounted, ref, computed, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'
import axios from '@/lib/axios'
import InputError from '@/components/InputError.vue';

const auth = useAuthStore()

const props = defineProps({
    modelValue: {},
    errors: {}
})

const emit = defineEmits(['submit'])

const name = ref('')
const description = ref('')
const ownerId = ref(null)
const managers = ref([])

const showOwnerSelect = computed(() => auth.isAdmin)

const fetchManagers = async () => {
    if (auth.isAdmin) {
        const res = await axios.get('/managers')
        managers.value = res.data
    }
}

watch(
  () => props.modelValue,
  (project) => {
    if (!project) return

    name.value = project.name ?? ''
    description.value = project.description ?? ''
    ownerId.value = project.owner.id ?? null
  },
  { immediate: true }
)

const submit = () => {
  emit('submit', {
    name: name.value,
    description: description.value,
    ...(showOwnerSelect.value && { owner_id: ownerId.value }),
  })
}

onMounted(async () => {
    await fetchManagers()
})
</script>

<template>
    <form @submit.prevent="submit" class="space-y-4">
      <label class="text-sm">* Project name</label>
      <input v-model="name" class="w-full border p-2 rounded" placeholder="Project name" />
      <InputError v-if="errors?.name" :message="errors.name?.[0]" />

      <label class="text-sm">Description</label>
      <textarea v-model="description" class="w-full border p-2 rounded" placeholder="Description" />
      <InputError v-if="errors?.description" :message="errors.description?.[0]" />

      <!-- OWNER SELECT (ADMIN ONLY) -->
      <label class="text-sm">* Owner</label>
      <select v-if="showOwnerSelect" v-model="ownerId" class="w-full border p-2 rounded">
        <option
          v-for="manager in managers"
          :key="manager.id"
          :value="manager.id"
        >
          {{ manager.name }}
        </option>
      </select>
      <InputError v-if="errors?.owner_id" :message="errors.owner_id?.[0]" />

      <button class="bg-blue-600 text-white px-4 py-2 rounded">
        Save
      </button>
    </form>
</template>