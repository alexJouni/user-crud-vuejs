import { createApp } from './main'
import { renderToString } from '@vue/server-renderer'

export async function render(url, context) { // context might be used for passing data
  const { app, router } = createApp(context)

  // Set the router's location
  router.push(url)
  await router.isReady()

  // Render the app to a string
  const html = await renderToString(app)

  // Optionally, you can also return router.currentRoute.value.matched to expose matched components
  // This can be useful for preloading data or other advanced scenarios. For now, just html.
  return html
}
