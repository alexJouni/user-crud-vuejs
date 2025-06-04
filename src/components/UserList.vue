<template>
    <div class="user-list">
        <div class="header">
            <h2>Liste des Utilisateurs</h2>
            <router-link to="/users/create" class="btn btn-primary">
                Ajouter un utilisateur
            </router-link>
        </div>

        <!-- Barre de recherche -->
        <div class="search-box">
            <input
                v-model="searchQuery"
                @input="handleSearch"
                type="text"
                placeholder="Rechercher par nom, prénom ou email..."
                class="search-input"
            >
        </div>

        <!-- Messages -->
        <div v-if="message" :class="['alert', messageType === 'success' ? 'alert-success' : 'alert-error']">
            {{ message }}
        </div>

        <!-- Indicateur de chargement -->
        <div v-if="loading" class="loading">
            Chargement...
        </div>

        <!-- Tableau des utilisateurs -->
        <div v-else-if="users.length > 0" class="table">
            <table>
                <thead>
                <tr>
                    <th>ID</th>
                    <th>Nom</th>
                    <th>Prénom</th>
                    <th>Email</th>
                    <th>Âge</th>
                    <th>Voiture</th>
                    <th>Actions</th>
                </tr>
                </thead>
                <tbody>
                <tr v-for="user in users" :key="user.id">
                    <td>{{ user.id }}</td>
                    <td>{{ user.nom }}</td>
                    <td>{{ user.prenom }}</td>
                    <td>{{ user.email }}</td>
                    <td>{{ user.age || 'N/A' }}</td>
                    <td>
                        <span v-if="user.car && user.car.make && user.car.model">
                          {{ user.car.make }} {{ user.car.model }} ({{ user.car.year }})
                        </span>
                        <span v-else>
                          N/A
                        </span>
                    </td>
                    <td class="actions">
                        <router-link
                            :to="`/users/edit/${user.id}`"
                            class="btn btn-primary btn-sm"
                        >
                            Modifier
                        </router-link>
                        <button
                            @click="confirmDelete(user)"
                            class="btn btn-danger btn-sm"
                        >
                            Supprimer
                        </button>
                    </td>
                </tr>
                </tbody>
            </table>
        </div>

        <!-- Message si aucun utilisateur -->
        <div v-else class="no-users">
            <p>Aucun utilisateur trouvé.</p>
            <router-link to="/users/create" class="btn btn-primary">
                Créer le premier utilisateur
            </router-link>
        </div>

        <!-- Modal de confirmation de suppression -->
        <div v-if="showDeleteModal" class="modal-overlay" @click="cancelDelete">
            <div class="modal" @click.stop>
                <h3>Confirmer la suppression</h3>
                <p>Êtes-vous sûr de vouloir supprimer l'utilisateur <strong>{{ userToDelete.prenom }} {{ userToDelete.nom }}</strong> ?</p>
                <div class="modal-actions">
                    <button @click="cancelDelete" class="btn btn-secondary">Annuler</button>
                    <button @click="deleteUser" class="btn btn-danger">Supprimer</button>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
    import userService from '../services/userService.js';

    export default {
        name: 'UserList',
        data() {
            return {
                users: [],
                loading: false,
                message: '',
                messageType: 'success',
                searchQuery: '',
                showDeleteModal: false,
                userToDelete: null
            };
        },
        async mounted() {
            await this.loadUsers();
        },
        methods: {
            async loadUsers() {
                this.loading = true;
                this.message = '';
                try {
                    this.users = await userService.getAllUsers();
                } catch (error) {
                    this.showMessage('Erreur lors du chargement des utilisateurs: ' + error.message, 'error');
                } finally {
                    this.loading = false;
                }
            },

            async handleSearch() {
                if (this.searchQuery.trim() === '') {
                    await this.loadUsers();
                } else {
                    this.loading = true;
                    try {
                        this.users = await userService.searchUsers(this.searchQuery);
                    } catch (error) {
                        this.showMessage('Erreur lors de la recherche: ' + error.message, 'error');
                    } finally {
                        this.loading = false;
                    }
                }
            },

            confirmDelete(user) {
                this.userToDelete = user;
                this.showDeleteModal = true;
            },

            cancelDelete() {
                this.showDeleteModal = false;
                this.userToDelete = null;
            },

            async deleteUser() {
                if (!this.userToDelete) return;

                try {
                    await userService.deleteUser(this.userToDelete.id);
                    this.showMessage(`Utilisateur ${this.userToDelete.prenom} ${this.userToDelete.nom} supprimé avec succès`, 'success');
                    await this.loadUsers();
                } catch (error) {
                    this.showMessage('Erreur lors de la suppression: ' + error.message, 'error');
                } finally {
                    this.cancelDelete();
                }
            },

            showMessage(text, type = 'success') {
                this.message = text;
                this.messageType = type;
                setTimeout(() => {
                    this.message = '';
                }, 5000);
            }
        }
    };
</script>

<style scoped>
    .user-list {
        max-width: 1000px;
        margin: 0 auto;
    }

    .header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 2rem;
    }

    .header h2 {
        color: #2c3e50;
        margin: 0;
    }

    .search-box {
        margin-bottom: 2rem;
    }

    .search-input {
        width: 100%;
        max-width: 400px;
        padding: 0.75rem;
        border: 1px solid #ddd;
        border-radius: 4px;
        font-size: 1rem;
    }

    .search-input:focus {
        outline: none;
        border-color: #3498db;
        box-shadow: 0 0 0 2px rgba(52, 152, 219, 0.2);
    }

    .loading {
        text-align: center;
        padding: 2rem;
        color: #666;
    }

    .actions {
        display: flex;
        gap: 0.5rem;
    }

    .btn-sm {
        padding: 0.25rem 0.5rem;
        font-size: 0.8rem;
    }

    .no-users {
        text-align: center;
        padding: 3rem;
        background: white;
        border-radius: 8px;
        box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    }

    .no-users p {
        margin-bottom: 1rem;
        color: #666;
    }

    .modal-overlay {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0,0,0,0.5);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 1000;
    }

    .modal {
        background: white;
        padding: 2rem;
        border-radius: 8px;
        box-shadow: 0 4px 20px rgba(0,0,0,0.3);
        max-width: 400px;
        width: 90%;
    }

    .modal h3 {
        margin-top: 0;
        margin-bottom: 1rem;
        color: #2c3e50;
    }

    .modal p {
        margin-bottom: 2rem;
        color: #666;
    }

    .modal-actions {
        display: flex;
        gap: 1rem;
        justify-content: flex-end;
    }
</style>