<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useAuthStore, User } from "../stores/authStore";

const authStore = useAuthStore();
const loading = ref(true);
const error = ref("");

const form = ref({ name: "", email: "", password: "" });
const editingUser = ref<User | null>(null);

const loadUsers = async () => {
    loading.value = true;
    error.value = "";
    try {
        await authStore.fetchUsers();
    } catch (err) {
        error.value = "Failed to load users. Please refresh.";
        console.error(err);
    } finally {
        loading.value = false;
    }
};

onMounted(loadUsers);

const editUser = (user: User) => {
    editingUser.value = user;
    form.value = { name: user.name, email: user.email, password: "" };
};

const cancelEdit = () => {
    editingUser.value = null;
    form.value = { name: "", email: "", password: "" };
};

const submit = async () => {
    try {
        if (editingUser.value) {
            await authStore.updateUser(editingUser.value.id, form.value);
        } else {
            if (!form.value.password) {
                alert("Password is required for new users");
                return;
            }
            await authStore.createUser(
                form.value.name,
                form.value.email,
                form.value.password
            );
            form.value = { name: "", email: "", password: "" };
        }
        cancelEdit();
    } catch (err) {
        alert("Operation failed. Check console.");
        console.error(err);
    }
};
</script>

<template>
    <div class="min-h-screen bg-gray-50 p-8">
        <div class="max-w-6xl mx-auto">
            <div class="flex justify-between items-center mb-10">
                <h1 class="text-4xl font-bold text-gray-800">User Dashboard</h1>
                <button
                    @click="authStore.logout"
                    class="bg-red-600 text-white px-8 py-3 rounded-xl hover:bg-red-700 font-semibold transition">
                    Logout
                </button>
            </div>

            <!-- Loading / Error -->
            <div v-if="loading" class="text-center py-10 text-xl text-gray-600">
                Loading users...
            </div>
            <div
                v-if="error"
                class="bg-red-100 border border-red-500 text-red-700 p-4 rounded-xl mb-6">
                {{ error }}
            </div>

            <!-- Form -->
            <div class="bg-white p-8 rounded-2xl shadow-lg mb-10">
                <h2 class="text-2xl font-bold mb-6">
                    {{ editingUser ? "Edit User" : "Add New User" }}
                </h2>
                <form
                    @submit.prevent="submit"
                    class="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <input
                        v-model="form.name"
                        placeholder="Name"
                        required
                        class="p-4 border rounded-xl" />
                    <input
                        v-model="form.email"
                        type="email"
                        placeholder="Email"
                        required
                        class="p-4 border rounded-xl" />
                    <input
                        v-model="form.password"
                        type="password"
                        :placeholder="
                            editingUser
                                ? 'New Password (optional)'
                                : 'Password (required)'
                        "
                        :required="!editingUser"
                        class="p-4 border rounded-xl" />
                    <div class="flex gap-3">
                        <button
                            type="submit"
                            class="bg-blue-600 text-white px-6 py-4 rounded-xl hover:bg-blue-700 font-semibold">
                            {{ editingUser ? "Update" : "Create" }}
                        </button>
                        <button
                            v-if="editingUser"
                            type="button"
                            @click="cancelEdit"
                            class="bg-gray-500 text-white px-6 py-4 rounded-xl hover:bg-gray-600">
                            Cancel
                        </button>
                    </div>
                </form>
            </div>

            <!-- Users Table -->
            <div class="bg-white rounded-2xl shadow-lg overflow-hidden">
                <table class="w-full">
                    <thead class="bg-gray-100">
                        <tr>
                            <th class="p-6 text-left font-bold">ID</th>
                            <th class="p-6 text-left font-bold">Name</th>
                            <th class="p-6 text-left font-bold">Email</th>
                            <th class="p-6 text-left font-bold">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr
                            v-for="user in authStore.users"
                            :key="user.id"
                            class="border-t hover:bg-gray-50 transition">
                            <td class="p-6">{{ user.id }}</td>
                            <td class="p-6">{{ user.name }}</td>
                            <td class="p-6">{{ user.email }}</td>
                            <td class="p-6">
                                <button
                                    @click="editUser(user)"
                                    class="bg-yellow-500 text-white px-5 py-2 rounded-lg mr-3 hover:bg-yellow-600 transition">
                                    Edit
                                </button>
                                <button
                                    @click="authStore.deleteUser(user.id)"
                                    class="bg-red-600 text-white px-5 py-2 rounded-lg hover:bg-red-700 transition">
                                    Delete
                                </button>
                            </td>
                        </tr>
                    </tbody>
                </table>
                <p
                    v-if="!loading && authStore.users.length === 0"
                    class="p-10 text-center text-gray-500">
                    No users found. Create one above!
                </p>
            </div>
        </div>
    </div>
</template>
