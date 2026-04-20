<script setup>
import { computed } from 'vue'
import { onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()

onMounted(() => {
  if (auth.isAuthenticated && !auth.user) {
    auth.fetchUser()
  }
})
</script>

<template>
  <nav class="bg-gray-800 text-white px-6 py-4 flex items-center justify-between">
    <!-- LEFT -->
    <div class="flex items-center gap-4">
      <!-- Auth-only links -->
      <slot v-if="auth.isAuthenticated" name="auth-links" />
    </div>

    <!-- RIGHT -->
    <div class="flex items-center gap-4">
      <!-- Guest -->
      <slot v-if="!auth.isAuthenticated" name="guest"></slot>
      <!-- Auth user -->
      <slot v-else name="auth"></slot>
    </div>
  </nav>
</template>