<script setup lang="ts">
import { ref } from "vue";
import { useAuthStore } from "../stores/authStore";
import { useRouter } from "vue-router";

const authStore = useAuthStore();
const router = useRouter();

// ALL refs with explicit types — fixes "Property 'value' does not exist" error
const name = ref<string>("");
const email = ref<string>("");
const password = ref<string>("");
const passwordConfirmation = ref<string>("");

const generalError = ref<string>("");
const success = ref<boolean>(false);
const fieldErrors = ref<Record<string, string[]>>({});

const register = async () => {
    generalError.value = "";
    fieldErrors.value = {};

    // Frontend validation
    if (password.value !== passwordConfirmation.value) {
        generalError.value = "Passwords do not match";
        return;
    }

    if (password.value.length < 8) {
        generalError.value = "Password must be at least 8 characters";
        return;
    }

    try {
        await authStore.register(
            name.value,
            email.value,
            password.value,
            passwordConfirmation.value
        );
        success.value = true;
        setTimeout(() => router.push("/login"), 2500);
    } catch (err: any) {
        if (err.response?.status === 422 && err.response?.data?.errors) {
            fieldErrors.value = err.response.data.errors;
            const firstField = Object.keys(fieldErrors.value)[0];
            if (firstField) {
                generalError.value = fieldErrors.value[firstField][0];
            }
        } else {
            generalError.value = "Registration failed. Please try again.";
        }
    }
};
</script>

<template>
    <div
        class="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-teal-100">
        <div class="bg-white p-10 rounded-2xl shadow-2xl w-full max-w-md">
            <h2 class="text-4xl font-bold text-center mb-8 text-green-700">
                Create Account
            </h2>

            <!-- Success Message -->
            <div
                v-if="success"
                class="bg-green-100 border-2 border-green-500 text-green-800 p-6 rounded-xl text-center mb-6">
                <p class="text-xl font-bold">Success! 🎉</p>
                <p>Your account has been created. Redirecting to login...</p>
            </div>

            <!-- Registration Form -->
            <form v-else @submit.prevent="register" class="space-y-5">
                <div>
                    <input
                        v-model="name"
                        type="text"
                        placeholder="Full Name"
                        required
                        class="w-full p-4 border-2 rounded-xl focus:border-green-500 outline-none transition"
                        :class="{ 'border-red-500': fieldErrors.name }" />
                    <p
                        v-if="fieldErrors.name"
                        class="text-red-600 text-sm mt-1">
                        {{ fieldErrors.name[0] }}
                    </p>
                </div>

                <div>
                    <input
                        v-model="email"
                        type="email"
                        placeholder="Email"
                        required
                        class="w-full p-4 border-2 rounded-xl focus:border-green-500 outline-none transition"
                        :class="{ 'border-red-500': fieldErrors.email }" />
                    <p
                        v-if="fieldErrors.email"
                        class="text-red-600 text-sm mt-1">
                        {{ fieldErrors.email[0] }}
                    </p>
                </div>

                <div>
                    <input
                        v-model="password"
                        type="password"
                        placeholder="Password (min 8 chars)"
                        required
                        minlength="8"
                        class="w-full p-4 border-2 rounded-xl focus:border-green-500 outline-none transition"
                        :class="{ 'border-red-500': fieldErrors.password }" />
                    <p
                        v-if="fieldErrors.password"
                        class="text-red-600 text-sm mt-1">
                        {{ fieldErrors.password[0] }}
                    </p>
                </div>

                <div>
                    <input
                        v-model="passwordConfirmation"
                        type="password"
                        placeholder="Confirm Password"
                        required
                        class="w-full p-4 border-2 rounded-xl focus:border-green-500 outline-none transition"
                        :class="{
                            'border-red-500':
                                password !== passwordConfirmation &&
                                passwordConfirmation,
                        }" />
                    <p
                        v-if="
                            password !== passwordConfirmation &&
                            passwordConfirmation
                        "
                        class="text-red-600 text-sm mt-1">
                        Passwords do not match
                    </p>
                </div>

                <button
                    type="submit"
                    :disabled="
                        !name ||
                        !email ||
                        password.length < 8 ||
                        password !== passwordConfirmation
                    "
                    class="w-full bg-green-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition shadow-lg">
                    Create Account
                </button>
            </form>

            <!-- General Error -->
            <p
                v-if="generalError && !success"
                class="text-red-600 text-center mt-6 font-medium bg-red-50 p-4 rounded-xl">
                {{ generalError }}
            </p>

            <p class="text-center mt-8 text-gray-600">
                Already have an account?
                <router-link
                    to="/"
                    class="text-green-600 font-bold hover:underline"
                    >Login here</router-link
                >
            </p>
        </div>
    </div>
</template>
