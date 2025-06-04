<template>
  <div class="user-form-container">
    <div class="form-header">
      <h2>{{ isEditing ? 'Modifier l\'utilisateur' : 'Ajouter un utilisateur' }}</h2>
      <router-link to="/users" class="btn btn-secondary">
        Retour à la liste
      </router-link>
    </div>

    <!-- Messages -->
    <div v-if="message" :class="['alert', messageType === 'success' ? 'alert-success' : 'alert-error']">
      {{ message }}
    </div>

    <!-- Indicateur de chargement -->
    <div v-if="loading" class="loading">
      {{ isEditing ? 'Chargement des données...' : 'Enregistrement...' }}
    </div>

    <!-- Formulaire -->
    <form v-else @submit.prevent="submitForm" class="form">
      <div class="form-group">
        <label for="nom">Nom *</label>
        <input
            id="nom"
            v-model="form.nom"
            type="text"
            :class="{ 'error': errors.nom }"
            placeholder="Entrez le nom"
        >
        <span v-if="errors.nom" class="error-message">{{ errors.nom }}</span>
      </div>

      <div class="form-group">
        <label for="prenom">Prénom *</label>
        <input
            id="prenom"
            v-model="form.prenom"
            type="text"
            :class="{ 'error': errors.prenom }"
            placeholder="Entrez le prénom"
        >
        <span v-if="errors.prenom" class="error-message">{{ errors.prenom }}</span>
      </div>

      <div class="form-group">
        <label for="email">Email *</label>
        <input
            id="email"
            v-model="form.email"
            type="email"
            :class="{ 'error': errors.email }"
            placeholder="Entrez l'adresse email"
        >
        <span v-if="errors.email" class="error-message">{{ errors.email }}</span>
      </div>

      <div class="form-group">
        <label for="age">Âge</label>
        <input
            id="age"
            v-model.number="form.age"
            type="number"
            min="1"
            max="120"
            :class="{ 'error': errors.age }"
            placeholder="Entrez l'âge (optionnel)"
        >
        <span v-if="errors.age" class="error-message">{{ errors.age }}</span>
      </div>

      <div class="form-actions">
        <router-link to="/users" class="btn btn-secondary">
          Annuler
        </router-link>
        <button type="submit" class="btn btn-success" :disabled="submitting">
          {{ submitting ? 'Enregistrement...' : (isEditing ? 'Mettre à jour' : 'Créer') }}
        </button>
      </div>
    </form>

    <!-- Informations de validation -->
    <div class="form-info">
      <small>* Champs obligatoires</small>
    </div>
  </div>
</template>

<script>
import userService from '../services/userService.js';

export default {
  name: 'UserForm',
  props: {
    id: {
      type: String,
      default: null
    }
  },
  data() {
    return {
      form: {
        nom: '',
        prenom: '',
        email: '',
        age: null
      },
      errors: {},
      loading: false,
      submitting: false,
      message: '',
      messageType: 'success'
    };
  },
  computed: {
    isEditing() {
      return !!this.id;
    }
  },
  async mounted() {
    if (this.isEditing) {
      await this.loadUser();
    }
  },
  methods: {
    async loadUser() {
      this.loading = true;
      this.message = '';
      try {
        const user = await userService.getUserById(this.id);
        this.form = {
          nom: user.nom,
          prenom: user.prenom,
          email: user.email,
          age: user.age
        };
      } catch (error) {
        this.showMessage('Erreur lors du chargement de l\'utilisateur: ' + error.message, 'error');
        // Rediriger vers la liste en cas d'erreur
        setTimeout(() => {
          this.$router.push('/users');
        }, 2000);
      } finally {
        this.loading = false;
      }
    },

    validateForm() {
      this.errors = {};

      // Validation du nom
      if (!this.form.nom.trim()) {
        this.errors.nom = 'Le nom est requis';
      } else if (this.form.nom.trim().length < 2) {
        this.errors.nom = 'Le nom doit contenir au moins 2 caractères';
      }

      // Validation du prénom
      if (!this.form.prenom.trim()) {
        this.errors.prenom = 'Le prénom est requis';
      } else if (this.form.prenom.trim().length < 2) {
        this.errors.prenom = 'Le prénom doit contenir au moins 2 caractères';
      }

      // Validation de l'email
      if (!this.form.email.trim()) {
        this.errors.email = 'L\'email est requis';
      } else if (!this.isValidEmail(this.form.email)) {
        this.errors.email = 'L\'email n\'est pas valide';
      }

      // Validation de l'âge
      if (this.form.age !== null && this.form.age !== '') {
        if (this.form.age < 1 || this.form.age > 120) {
          this.errors.age = 'L\'âge doit être entre 1 et 120 ans';
        }
      }

      return Object.keys(this.errors).length === 0;
    },

    isValidEmail(email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return emailRegex.test(email);
    },

    async submitForm() {
      if (!this.validateForm()) {
        this.showMessage('Veuillez corriger les erreurs dans le formulaire', 'error');
        return;
      }

      this.submitting = true;
      this.message = '';

      try {
        const userData = {
          nom: this.form.nom.trim(),
          prenom: this.form.prenom.trim(),
          email: this.form.email.trim(),
          age: this.form.age || null
        };

        if (this.isEditing) {
          await userService.updateUser(this.id, userData);
          this.showMessage('Utilisateur mis à jour avec succès!', 'success');
        } else {
          await userService.createUser(userData);
          this.showMessage('Utilisateur créé avec succès!', 'success');
        }

        // Rediriger vers la liste après un court délai
        setTimeout(() => {
          this.$router.push('/users');
        }, 1500);

      } catch (error) {
        this.showMessage('Erreur: ' + error.message, 'error');
      } finally {
        this.submitting = false;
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
.user-form-container {
  max-width: 600px;
  margin: 0 auto;
}

.form-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.form-header h2 {
  color: #2c3e50;
  margin: 0;
}

.loading {
  text-align: center;
  padding: 2rem;
  color: #666;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #2c3e50;
}

.form-group input {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
  transition: border-color 0.3s, box-shadow 0.3s;
}

.form-group input:focus {
  outline: none;
  border-color: #3498db;
  box-shadow: 0 0 0 2px rgba(52, 152, 219, 0.2);
}

.form-group input.error {
  border-color: #e74c3c;
}

.form-group input.error:focus {
  box-shadow: 0 0 0 2px rgba(231, 76, 60, 0.2);
}

.error-message {
  display: block;
  color: #e74c3c;
  font-size: 0.875rem;
  margin-top: 0.25rem;
}

.form-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 2rem;
}

.form-actions .btn {
  min-width: 120px;
}

.form-info {
  margin-top: 1rem;
  text-align: center;
}

.form-info small {
  color: #666;
}

button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>