// middleware/admin.ts
export default defineNuxtRouteMiddleware((to, from) => {
  if (to.path.startsWith('/admin')) {
    const { loggedIn, user } = useUserSession()

    if (!loggedIn.value || user.value?.isAdmin == false) {
      return navigateTo('/')
    }
  }
})
