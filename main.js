import App from './App'
import SeeYouUI from '@/uni_modules/see-u-ui'
import { createDemoI18n } from '@/locale-demo/runtime'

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
  const i18n = createDemoI18n(app)
  // #ifdef H5
  // easycom keeps each demo's components in the route that uses them.
  app.use(i18n)
  // #endif
  // #ifndef H5
  app.use(SeeYouUI, { i18n })
  // #endif
  return {
    app
  }
}
// #endif
