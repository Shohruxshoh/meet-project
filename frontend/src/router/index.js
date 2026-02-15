import { createRouter, createWebHistory } from 'vue-router'

const routes = [
    {
        path: '/',
        name: 'Join',
        component: () => import('@/views/JoinView.vue'),
    },
    {
        path: '/room/:roomId',
        name: 'Room',
        component: () => import('@/views/RoomView.vue'),
        props: true,
    },
]

const router = createRouter({
    history: createWebHistory(),
    routes,
})

export default router
