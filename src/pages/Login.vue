<script setup>
import InputError from '@/components/InputError.vue';
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

const email = ref('')
const password = ref('')
const loading = ref(false)
const error = ref(null)

const submit = async () => {
  try {
    loading.value = true
    await auth.login({
      email: email.value,
      password: password.value,
    })

    router.push('/')
  } catch (e) {
    error.value = 'Invalid credentials'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center">
    <form @submit.prevent="submit" class="p-6 rounded-xl w-96">
      <h1 class="text-xl font-semibold mb-4">Log in to your account</h1>

      <input
        v-model="email"
        class="w-full border p-2 rounded mb-2 outline-none"
        placeholder="Email"
        type="email" autofocus required autocomplete="off"
      />

      <input
        v-model="password"
        type="password"
        class="w-full border p-2 rounded mb-2 outline-none"
        placeholder="Password" required
      />

      <InputError :message="error" class="mt-4" />

      <button class="mt-4 w-full bg-blue-600 text-white py-2 rounded">Login</button>
    </form>
  </div>
</template>