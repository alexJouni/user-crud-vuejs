import { createApp } from './main'

const { app, router } = createApp()

// Wait until router is ready before mounting to ensure hydration match
router.isReady().then(() => {
  app.mount('#app')
})

// Log for debugging, can be removed later
console.log('Client entry loaded. App mounted or will mount after router is ready.');
