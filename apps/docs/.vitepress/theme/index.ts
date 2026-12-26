import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import { createVuetique } from '@vuetique/core'
import '@vuetique/ui/index.css'
import Layout from './Layout.vue'
import { installDemoCompat } from './demo-compat'
import Demo from './components/Demo.vue'
import HomeShowcase from './components/HomeShowcase.vue'
import './styles/custom.css'
import './styles/utilities.css'

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.use(createVuetique())
    installDemoCompat(app)
    app.component('Demo', Demo)
    app.component('HomeShowcase', HomeShowcase)
  }
} satisfies Theme
