<template>
  <div class="min-h-screen bg-gray-50 flex flex-col">
    <header class="bg-white border-b border-gray-200 h-14 sm:h-16 flex items-center justify-between px-3 sm:px-6 sticky top-0 z-30">
      <div class="flex items-center gap-3 min-w-0">
        <img src="@/assets/logo.png" alt="Logo" class="w-8 h-8 object-contain rounded-lg flex-shrink-0" />
        <div class="min-w-0">
          <p class="font-bold text-sm text-gray-900 leading-tight">CE 66 · Сортировка</p>
          <p class="text-xs text-gray-500 leading-tight">Склад Душанбе</p>
        </div>
      </div>

      <div class="flex items-center gap-2 sm:gap-3">
        <div class="hidden sm:flex items-center gap-2">
          <div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white font-semibold text-sm">
            {{ userInitials }}
          </div>
          <p class="text-sm font-medium text-gray-900 truncate max-w-[160px]">{{ userName }}</p>
        </div>
        <button @click="logout"
          class="px-3 py-2 text-sm text-red-500 hover:bg-red-50 rounded-lg transition-colors flex items-center gap-1.5">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
          </svg>
          <span class="hidden sm:inline">{{ $t('nav.logout') }}</span>
        </button>
      </div>
    </header>

    <main class="flex-1 p-3 sm:p-6">
      <RouterView />
    </main>
  </div>
</template>

<script>
import { useAuthStore } from '@/stores/auth.js'

export default {
  name: 'SortingLayout',

  computed: {
    authStore() {
      return useAuthStore()
    },
    userInitials() {
      const user = this.authStore.user
      if (!user) return 'D'
      return ((user.first_name?.[0] || '') + (user.last_name?.[0] || '')).toUpperCase() || 'D'
    },
    userName() {
      const user = this.authStore.user
      if (!user) return ''
      return `${user.first_name || ''} ${user.last_name || ''}`.trim()
    }
  },

  methods: {
    logout() {
      useAuthStore().logout()
      this.$router.push('/login')
    }
  }
}
</script>
