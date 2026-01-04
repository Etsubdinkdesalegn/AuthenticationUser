<script setup lang="ts">
import { ref } from "vue";
import { useAuthStore } from "../stores/authStore";

const email = ref("");
const password = ref("");
const error = ref("");
const authStore = useAuthStore();

const login = async () => {
    error.value = "";
    try {
        await authStore.login(email.value, password.value);
    } catch (err: any) {
        error.value =
            "Invalid email or password. Please register first if you are new";
    }
};
</script>

<template>
    <div
        class="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div class="bg-white p-10 rounded-2xl shadow-2xl w-full max-w-md">
            <h2 class="text-4xl font-bold text-center mb-8 text-indigo-700">
                Welcome Back
            </h2>

            <form @submit.prevent="login" class="space-y-6">
                <input
                    v-model="email"
                    type="email"
                    placeholder="Email"
                    required
                    class="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:outline-none transition" />
                <input
                    v-model="password"
                    type="password"
                    placeholder="Password"
                    required
                    class="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:outline-none transition" />

                <button
                    type="submit"
                    class="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-indigo-700 transition shadow-lg">
                    Login
                </button>
            </form>

            <p v-if="error" class="text-red-600 text-center mt-6 font-medium">
                {{ error }}
            </p>

            <p class="text-center mt-8 text-gray-600">
                New here?
                <router-link
                    to="/register"
                    class="text-indigo-600 font-bold hover:underline"
                    >Create an account</router-link
                >
            </p>
        </div>
    </div>
</template>

<style scoped>
/* Tailwind classes already in template */
</style>
