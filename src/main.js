import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import UserList from './components/UserList.vue'
import UserForm from './components/UserForm.vue'

const routes = [
    { path: '/', redirect: '/users' },
    { path: '/users', component: UserList },
    { path: '/users/create', component: UserForm },
    { path: '/users/edit/:id', component: UserForm, props: true }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

createApp(App)
    .use(router)
    .mount('#app')
