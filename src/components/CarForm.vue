<template>
  <div class="car-form-container">
    <div class="form-header">
      <h2>{{ isEditing ? 'Modifier la voiture' : 'Ajouter une voiture' }}</h2>
      <router-link to="/cars" class="btn btn-secondary">
        Retour à la liste des voitures
      </router-link>
    </div>

    <div v-if="loading" class="loading">Chargement des données...</div>
    <div v-if="message" :class="['alert', messageType === 'success' ? 'alert-success' : 'alert-danger']">
      {{ message }}
    </div>

    <form v-if="!loading" @submit.prevent="submitForm" class="form">
      <div class="form-group">
        <label for="make">Marque *</label>
        <input id="make" v-model="form.make" type="text" :class="{ 'error': errors.make }" placeholder="Entrez la marque">
        <span v-if="errors.make" class="error-message">{{ errors.make }}</span>
      </div>

      <div class="form-group">
        <label for="model">Modèle *</label>
        <input id="model" v-model="form.model" type="text" :class="{ 'error': errors.model }" placeholder="Entrez le modèle">
        <span v-if="errors.model" class="error-message">{{ errors.model }}</span>
      </div>

      <div class="form-group">
        <label for="year">Année *</label>
        <input id="year" v-model.number="form.year" type="number" :min="1900" :max="new Date().getFullYear() + 1" :class="{ 'error': errors.year }" placeholder="Entrez l'année">
        <span v-if="errors.year" class="error-message">{{ errors.year }}</span>
      </div>

      <div class="form-actions">
        <router-link to="/cars" class="btn btn-secondary">Annuler</router-link>
        <button type="submit" class="btn btn-success" :disabled="submitting">
          {{ submitting ? 'Enregistrement...' : (isEditing ? 'Mettre à jour' : 'Créer') }}
        </button>
      </div>
      <div class="form-info"><small>* Champs obligatoires</small></div>
    </form>
  </div>
</template>

<script>
import carService from '../services/CarService';

export default {
  name: 'CarForm',
  props: {
    id: {
      type: String,
      default: null,
    },
  },
  data() {
    return {
      form: {
        make: '',
        model: '',
        year: null,
      },
      errors: {},
      loading: false,
      submitting: false,
      message: '',
      messageType: 'success',
    };
  },
  computed: {
    isEditing() {
      return !!this.id;
    },
  },
  async created() {
    if (this.isEditing) {
      await this.loadCar();
    }
  },
  methods: {
    async loadCar() {
      this.loading = true;
      this.message = '';
      try {
        const car = await carService.getCarById(this.id);
        this.form.make = car.make;
        this.form.model = car.model;
        this.form.year = car.year;
      } catch (error) {
        this.showMessage('Erreur chargement voiture: ' + (error.message || error), 'danger');
        setTimeout(() => this.$router.push('/cars'), 2000);
      } finally {
        this.loading = false;
      }
    },
    validateForm() {
      this.errors = {};
      if (!this.form.make.trim()) this.errors.make = 'La marque est requise.';
      else if (this.form.make.trim().length < 2) this.errors.make = 'La marque doit avoir au moins 2 caractères.';

      if (!this.form.model.trim()) this.errors.model = 'Le modèle est requis.';
      else if (this.form.model.trim().length < 1) this.errors.model = 'Le modèle doit avoir au moins 1 caractère.'; // Model can be 1 char e.g. "X"

      const year = this.form.year;
      if (year === null || year === '') this.errors.year = 'L\'année est requise.';
      else if (isNaN(parseInt(year))) this.errors.year = 'L\'année doit être un nombre.';
      else if (parseInt(year) < 1900 || parseInt(year) > new Date().getFullYear() + 1) {
        this.errors.year = `L'année doit être entre 1900 et ${new Date().getFullYear() + 1}.`;
      }

      return Object.keys(this.errors).length === 0;
    },
    async submitForm() {
      if (!this.validateForm()) {
        this.showMessage('Veuillez corriger les erreurs.', 'danger');
        return;
      }
      this.submitting = true;
      this.message = '';
      const carData = {
        make: this.form.make.trim(),
        model: this.form.model.trim(),
        year: parseInt(this.form.year),
      };

      try {
        if (this.isEditing) {
          await carService.updateCar(this.id, carData);
          this.showMessage('Voiture mise à jour avec succès!', 'success');
        } else {
          await carService.createCar(carData);
          this.showMessage('Voiture créée avec succès!', 'success');
        }
        setTimeout(() => this.$router.push('/cars'), 1500);
      } catch (error) {
        this.showMessage('Erreur: ' + (error.message || error), 'danger');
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
    },
  },
};
</script>

<style scoped>
.car-form-container { max-width: 600px; margin: auto; padding: 1rem; }
.form-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
.loading { text-align: center; padding: 2rem; color: #666; }
.form-group { margin-bottom: 1.5rem; }
.form-group label { display: block; margin-bottom: 0.5rem; font-weight: 500; }
.form-group input { width: 100%; padding: 0.75rem; border: 1px solid #ddd; border-radius: 4px; font-size: 1rem; }
.form-group input:focus { outline: none; border-color: #3498db; box-shadow: 0 0 0 2px rgba(52,152,219,0.2); }
.form-group input.error { border-color: #e74c3c; }
.error-message { display: block; color: #e74c3c; font-size: 0.875rem; margin-top: 0.25rem; }
.form-actions { display: flex; gap: 1rem; justify-content: flex-end; margin-top: 2rem; }
.form-info { margin-top: 1rem; text-align: center; color: #666; }
.alert { padding: 1rem; margin-bottom: 1rem; border-radius: 4px; }
.alert-success { background-color: #d4edda; color: #155724; }
.alert-danger { background-color: #f8d7da; color: #721c24; }
button:disabled { opacity: 0.7; cursor: not-allowed; }
</style>
