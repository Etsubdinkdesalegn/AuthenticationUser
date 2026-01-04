import { defineStore } from "pinia";
import { ref } from "vue";
import api from "../services/api";
import { useRouter } from "vue-router";

export interface User {
    id: number;
    name: string;
    email: string;
}

export const useAuthStore = defineStore("auth", () => {
    const router = useRouter();

    const token = ref<string | null>(null);
    const currentUser = ref<User | null>(null);
    const users = ref<User[]>([]);
    const isAuthenticated = ref(false);

    const init = () => {
        const stored = localStorage.getItem("token");
        if (stored) {
            token.value = stored;
            isAuthenticated.value = true;
        }
    };

    const login = async (email: string, password: string) => {
        const res = await api.post("/login", { email, password });
        token.value = res.data.access_token;
        currentUser.value = res.data.user;
        isAuthenticated.value = true;
        localStorage.setItem("token", token.value!);
        await router.push("/dashboard");
    };

    const register = async (
        name: string,
        email: string,
        password: string,
        password_confirmation: string
    ) => {
        await api.post("/register", {
            name,
            email,
            password,
            password_confirmation,
        });
        await router.push("/login");
    };

    const logout = async () => {
        try {
            await api.post("/logout");
        } catch {}
        token.value = null;
        currentUser.value = null;
        isAuthenticated.value = false;
        users.value = [];
        localStorage.removeItem("token");
        await router.push("/");
    };

    const fetchUsers = async () => {
        const res = await api.get("/user");
        users.value = res.data;
    };

    const createUser = async (
        name: string,
        email: string,
        password: string
    ) => {
        await api.post("/register", {
            name,
            email,
            password,
            password_confirmation: password,
        });
        await fetchUsers();
    };

    const updateUser = async (
        id: number,
        data: Partial<User> & { password?: string }
    ) => {
        const payload: any = { ...data };
        if (data.password) {
            payload.password = data.password;
            payload.password_confirmation = data.password;
        }
        await api.put(`/user/${id}`, payload);
        await fetchUsers();
    };

    const deleteUser = async (id: number) => {
        await api.delete(`/user/${id}`);
        await fetchUsers();
    };

    return {
        token,
        currentUser,
        users,
        isAuthenticated,
        init,
        login,
        register,
        logout,
        fetchUsers,
        createUser,
        updateUser,
        deleteUser,
    };
});
