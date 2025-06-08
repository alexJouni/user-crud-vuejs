import { createApp as createVueApp, h } from 'vue'
import { createRouter, createWebHistory, createMemoryHistory } from 'vue-router'
import App from './App.vue'
import UserList from './components/UserList.vue'
import UserForm from './components/UserForm.vue'
import CarList from './components/CarList.vue' // New import
import CarForm from './components/CarForm.vue' // New import

export function createApp(context) {
    const routes = [
        { path: '/', redirect: '/users' },
        { path: '/users', component: UserList },
        { path: '/users/create', component: UserForm },
        { path: '/users/edit/:id', component: UserForm, props: true },
        // New Car Routes
        { path: '/cars', component: CarList },
        { path: '/cars/new', component: CarForm },
        { path: '/cars/edit/:id', component: CarForm, props: true }
    ]

    const router = createRouter({
        history: import.meta.env.SSR ? createMemoryHistory() : createWebHistory(),
        routes
    })

    const app = createVueApp({ render: () => h(App) })
    app.use(router)

    return { app, router }
}
