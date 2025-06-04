<template>
  <div class="car-list-container">
    <div class="header">
      <h2>Liste des Voitures Disponibles</h2>
      <router-link to="/cars/new" class="btn btn-primary">
        Ajouter une voiture
      </router-link>
    </div>

    <div v-if="loading" class="loading">Chargement...</div>
    <div v-if="message" :class="['alert', messageType === 'success' ? 'alert-success' : 'alert-danger']">
      {{ message }}
    </div>

    <table v-if="!loading && cars.length > 0" class="table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Marque</th>
          <th>Modèle</th>
          <th>Année</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="car in cars" :key="car.id">
          <td>{{ car.id }}</td>
          <td>{{ car.make }}</td>
          <td>{{ car.model }}</td>
          <td>{{ car.year }}</td>
          <td class="actions">
            <router-link :to="`/cars/edit/${car.id}`" class="btn btn-primary btn-sm">
              Modifier
            </router-link>
            <button @click="confirmDelete(car)" class="btn btn-danger btn-sm">
              Supprimer
            </button>
          </td>
        </tr>
      </tbody>
    </table>
    <div v-if="!loading && cars.length === 0 && !message" class="no-cars">
      <p>Aucune voiture disponible. <router-link to="/cars/new">Ajoutez-en une!</router-link></p>
    </div>

    <!-- Modal de confirmation de suppression -->
    <div v-if="showDeleteModal" class="modal-overlay" @click="cancelDelete">
      <div class="modal" @click.stop>
        <h3>Confirmer la suppression</h3>
        <p>Êtes-vous sûr de vouloir supprimer la voiture <strong>{{ carToDelete.make }} {{ carToDelete.model }} ({{ carToDelete.year }})</strong>?</p>
        <div class="modal-actions">
          <button @click="cancelDelete" class="btn btn-secondary">Annuler</button>
          <button @click="deleteCar" class="btn btn-danger" :disabled="deleting">
            {{ deleting ? 'Suppression...' : 'Supprimer' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import carService from '../services/carService';

export default {
  name: 'CarList',
  data() {
    return {
      cars: [],
      loading: false,
      deleting: false,
      message: '',
      messageType: 'success',
      showDeleteModal: false,
      carToDelete: null,
    };
  },
  async created() {
    await this.loadCars();
  },
  methods: {
    async loadCars() {
      this.loading = true;
      this.message = '';
      try {
        this.cars = await carService.getAllCars();
      } catch (error) {
        this.showMessage('Erreur lors du chargement des voitures: ' + (error.message || error), 'danger');
      } finally {
        this.loading = false;
      }
    },
    confirmDelete(car) {
      this.carToDelete = car;
      this.showDeleteModal = true;
    },
    cancelDelete() {
      this.showDeleteModal = false;
      this.carToDelete = null;
    },
    async deleteCar() {
      if (!this.carToDelete) return;
      this.deleting = true;
      this.message = '';
      try {
        await carService.deleteCar(this.carToDelete.id);
        this.showMessage(`Voiture ${this.carToDelete.make} ${this.carToDelete.model} supprimée avec succès.`, 'success');
        this.carToDelete = null;
        this.showDeleteModal = false;
        await this.loadCars();
      } catch (error) {
        this.showMessage('Erreur lors de la suppression: ' + (error.message || error), 'danger');
      } finally {
        this.deleting = false;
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
.car-list-container { max-width: 800px; margin: auto; padding: 1rem; }
.header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
.loading, .no-cars { text-align: center; padding: 2rem; color: #666; }
.table { width: 100%; border-collapse: collapse; }
.table th, .table td { border: 1px solid #ddd; padding: 0.75rem; text-align: left; }
.table th { background-color: #f7f7f7; }
.actions { display: flex; gap: 0.5rem; }
.btn-sm { padding: 0.25rem 0.5rem; font-size: 0.8rem; }
.alert { padding: 1rem; margin-bottom: 1rem; border-radius: 4px; }
.alert-success { background-color: #d4edda; color: #155724; }
.alert-danger { background-color: #f8d7da; color: #721c24; }
.modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.6); display: flex; justify-content: center; align-items: center; z-index: 1000; }
.modal { background: white; padding: 2rem; border-radius: 8px; box-shadow: 0 5px 15px rgba(0,0,0,0.3); max-width: 450px; width: 90%; }
.modal h3 { margin-top: 0; margin-bottom: 1rem; }
.modal p { margin-bottom: 1.5rem; }
.modal-actions { display: flex; justify-content: flex-end; gap: 1rem; }
button:disabled { opacity: 0.7; cursor: not-allowed; }
</style>
