<script setup>
import { useAuthStore } from '@/stores/auth'
import { onMounted } from 'vue'
import Navbar from '@/components/Navbar.vue'
import LogoutButton from '@/components/LogoutButton.vue'
import Toast from '@/components/Toast.vue'

const auth = useAuthStore()

onMounted(() => {
  if (auth.isAuthenticated && !auth.user) {
    auth.fetchUser()
  }
})
</script>

<template>
  <Navbar>
    <template #auth-links>
      <RouterLink to="/" class="hover:underline">
        Dashboard
      </RouterLink>
      <RouterLink to="/users" v-if="auth.isAdmin" class="hover:underline">
        Users
      </RouterLink>
      <RouterLink to="/projects" class="hover:underline">
        Projects
      </RouterLink>
    </template>

    <template #guest>
      <RouterLink to="/login" class="hover:underline">
        Login
      </RouterLink>
      <RouterLink to="/register" class="hover:underline">
        Register
      </RouterLink>
    </template>

    <template #auth>
      <span class="text-sm text-gray-300">
        {{ $pinia.state.value.auth.user?.name }}
      </span>
      <LogoutButton />
    </template>
  </Navbar>

  <router-view />
  <Toast />
</template>

<style scoped></style>
