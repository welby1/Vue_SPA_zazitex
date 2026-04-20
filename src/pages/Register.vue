<script setup>
import InputError from '@/components/InputError.vue';
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()

const name = ref('')
const email = ref('')
const password = ref('')
const passwordConfirmation = ref('')

const loading = ref(false)
const errors = ref({
  email: null,
  password: null,
  password_confirmation: null,
})

const resetErrors = () => {
  errors.value = {
    email: null,
    password: null,
    password_confirmation: null,
  }
}

const submit = async () => {
  resetErrors()

  if (password.value !== passwordConfirmation.value) {
    errors.value.password_confirmation = 'Passwords do not match'
    return
  }

  try {
    loading.value = true

    await auth.register({
      name: name.value,
      email: email.value,
      password: password.value,
      password_confirmation: passwordConfirmation.value,
    })

    router.push('/')
  } catch (e) {
    if (e.response?.status === 422) {
      const backendErrors = e.response.data.errors

      errors.value.email = backendErrors.email?.[0] ?? null
      errors.value.password = backendErrors.password?.[0] ?? null
    }
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center">
    <form @submit.prevent="submit" class="p-6 rounded-xl w-96">
      <h1 class="text-xl font-semibold mb-4">Create an account</h1>

      <input
        v-model="name"
        class="w-full border p-2 rounded mb-2 outline-none"
        placeholder="Name"
        type="text" autofocus required autocomplete="off"
      />

      <input
        v-model="email"
        class="w-full border p-2 rounded mb-2 outline-none"
        placeholder="Email"
        type="email" required autocomplete="nope"
      />
      <InputError v-if="errors.email" :message="errors.email" />

      <input
        v-model="password"
        class="w-full border p-2 rounded mb-2 outline-none"
        placeholder="Password"
        type="password" required
      />
      <InputError v-if="errors.password" :message="errors.password" />

      <input
        v-model="passwordConfirmation"
        class="w-full border p-2 rounded mb-4 outline-none"
        placeholder="Confirm password"
        type="password" required
      />
      <InputError v-if="errors.password_confirmation" :message="errors.password_confirmation" />

      <button
        class="w-full bg-blue-600 text-white py-2 rounded disabled:opacity-50"
        :disabled="loading"
      >
        Register
      </button>
    </form>
  </div>
</template>