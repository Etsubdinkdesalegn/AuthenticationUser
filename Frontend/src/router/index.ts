import { createRouter, createWebHistory } from "vue-router";
import LoginView from "../components/LoginView.vue";
import RegisterView from "../components/RegisterView.vue";
import HomeView from "../components/HomeView.vue";
import DashboardView from "../components/DashboardView.vue";

const router = createRouter({
    history: createWebHistory(),
    routes: [
        {
            path: "/",
            name: "home",
            component: HomeView,
        },
        {
            path: "/login",
            name: "login",
            component: LoginView,
        },
        {
            path: "/register",
            name: "register",
            component: RegisterView,
        },
        {
            path: "/dashboard",
            name: "dashboard",
            component: DashboardView,
            meta: { requiresAuth: true },
        },
    ],
});

// Navigation guard: Check auth before routes
router.beforeEach((to, from, next) => {
    const isAuthenticated = !!localStorage.getItem("token"); // Custom check: if token exists
    if (to.meta.requiresAuth && !isAuthenticated) {
        next({ name: "login" });
    } else {
        next();
    }
});

export default router;
