<script setup>
import { ref, watch, computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import axios from '@/lib/axios'
import InputError from '@/components/InputError.vue';

const auth = useAuthStore()

const props = defineProps({
  modelValue: {}, // task for edit (optional)
  errors: {},
})

const emit = defineEmits(['submit'])

const isUserEditMode = computed(() => auth.isUser)

const title = ref('')
const description = ref('')
const status = ref('todo')
const priority = ref('medium')
const dueDate = ref('')
const assignedTo = ref(null)

const users = ref([])

const fetchUsers = async () => {
  if (isUserEditMode.value) return

  const { data } = await axios.get('/assignees')
  users.value = data
}

// sync edit mode
watch(
  () => props.modelValue,
  (task) => {
    if (!task) return

    title.value = task.title ?? ''
    description.value = task.description ?? ''
    status.value = task.status ?? 'todo'
    priority.value = task.priority ?? 'medium'
    dueDate.value = task.due_date ?? ''
    assignedTo.value = task.assignee?.id ?? null
  },
  { immediate: true }
)

const submit = () => {
  emit('submit', {
    title: title.value,
    description: description.value,
    status: status.value,
    priority: priority.value,
    due_date: dueDate.value,
    assigned_to: assignedTo.value,
  })
}

onMounted(fetchUsers)
</script>

<template>
    <form @submit.prevent="submit" class="space-y-4">

        <template v-if="isUserEditMode">
            <!-- STATUS -->
            <div>
                <label class="text-sm">Status</label>
                <select v-model="status" class="w-full border p-2 rounded">
                    <option value="todo">Todo</option>
                    <option value="in_progress">In Progress</option>
                    <option value="done">Done</option>
            </select>
            </div>
        </template>

        <template v-else>
            <!-- TITLE -->
            <div>
                <label class="text-sm">* Title</label>
                <input v-model="title" class="w-full border p-2 rounded" />
                <InputError v-if="errors?.title" :message="errors.title?.[0]" />
            </div>
            <!-- DESCRIPTION -->
            <div>
                <label class="text-sm">Description</label>
                <textarea v-model="description" class="w-full border p-2 rounded" />
            </div>
            <!-- STATUS -->
            <div>
                <label class="text-sm">Status</label>
                <select v-model="status" class="w-full border p-2 rounded">
                    <option value="todo">Todo</option>
                    <option value="in_progress">In Progress</option>
                    <option value="done">Done</option>
            </select>
            </div>
            <!-- PRIORITY -->
            <div>
                <label class="text-sm">Priority</label>
                <select v-model="priority" class="w-full border p-2 rounded">
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
            </select>
            </div>
            <!-- DUE DATE -->
            <div>
                <label class="text-sm">Due Date</label>
                <input type="date" v-model="dueDate" class="w-full border p-2 rounded" />
            </div>
            <!-- ASSIGNED TO -->
            <div>
                <label class="text-sm">Assign To</label>
                <select v-model="assignedTo" class="w-full border p-2 rounded">
                    <option :value="null">—</option>
                    <option v-for="u in users" :key="u.id" :value="u.id">
                        {{ u.name }}
                    </option>
            </select>
            </div>
        </template>

        <!-- ACTIONS -->
        <button class="bg-blue-600 text-white px-4 py-2 rounded">
          Save
        </button>
    </form>
</template>