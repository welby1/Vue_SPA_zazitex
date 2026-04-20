import { createRouter, createWebHistory } from 'vue-router'

import Login from '@/pages/Login.vue'
import Dashboard from '@/pages/Dashboard.vue'
import Register from '@/pages/Register.vue'
import Users from '@/pages/Users.vue'
import ProjectList from '@/pages/Project/List.vue'
import ProjectShow from '@/pages/Project/Show.vue'
import ProjectCreate from '@/pages/Project/Create.vue'
import ProjectEdit from '@/pages/Project/Edit.vue'

import TaskCreate from '@/pages/Tasks/Create.vue'
import TaskShow from '@/pages/Tasks/Show.vue'
import TaskEdit from '@/pages/Tasks/Edit.vue'

import { useAuthStore } from '@/stores/auth'

const routes = [
  { 
    path: '/login',
    name: 'login',
    component: Login,
    meta: { guestOnly: true },
  },
  { 
    path: '/register',
    name: 'register',
    component: Register,
    meta: { guestOnly: true },
  },
  {
    path: '/',
    name: 'dashboard',
    component: Dashboard,
    meta: { requiresAuth: true },
  },
  { 
    path: '/users',
    name: 'users',
    component: Users,
    meta: { requiresAuth: true, roles: ['admin'] },
  },

  {
    path: '/projects',
    component: ProjectList,
    meta: { requiresAuth: true },
  },
  {
    path: '/projects/create',
    component: ProjectCreate,
    meta: { requiresAuth: true },
  },
  {
    path: '/projects/:id/edit',
    component: ProjectEdit,
    meta: { requiresAuth: true, roles: ['admin', 'manager'] },
  },
  {
    path: '/projects/:id',
    component: ProjectShow,
    meta: { requiresAuth: true },
  },

  {
    path: '/projects/:id/tasks/create',
    component: TaskCreate,
    meta: { requiresAuth: true, roles: ['admin', 'manager'] },
  },
  {
    path: '/projects/:id/tasks/:taskId',
    component: TaskShow,
    meta: { requiresAuth: true },
  },
  {
    path: '/projects/:id/tasks/:taskId/edit',
    component: TaskEdit,
    meta: { requiresAuth: true },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach(async (to) => {
  const auth = useAuthStore()
  
  if (auth.isAuthenticated && !auth.user && !auth.loading) await auth.fetchUser()
  if (to.meta.guestOnly && auth.isAuthenticated) return '/'
  if (to.meta.requiresAuth && !auth.isAuthenticated) return '/login'
  if (to.meta.roles && !to.meta.roles.includes(auth.user?.role)) return '/'
})

export default router