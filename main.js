import App from './App'
import SeeYouUI, { createI18n } from '@/uni_modules/see-u-ui'
import demoMessages from '@/locale-demo'

// #ifndef VUE3
import Vue from 'vue'
import './uni.promisify.adaptor'
Vue.config.productionTip = false
App.mpType = 'app'
const app = new Vue({
  ...App
})
app.$mount()
// #endif

// #ifdef VUE3
import { createSSRApp } from 'vue'
export function createApp() {
  const app = createSSRApp(App)
  // Demo pages use *.demo.* copy; keep it out of production built-ins.
  const i18n = createI18n({ messages: demoMessages })
  app.use(SeeYouUI, { i18n })
  return {
    app
  }
}
// #endif
