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

      <!-- Car Selection Dropdown -->
      <div class="form-group">
        <label for="carSelection">Voiture assignée</label>
        <select id="carSelection" v-model="selectedCarId" @change="handleCarSelectionChange" class="form-control">
          <option value="">-- Aucune voiture --</option>
          <option v-for="car in availableCars" :key="car.id" :value="car.id">
            {{ car.make }} {{ car.model }} ({{ car.year }})
          </option>
          <option value="addNew">-- Ajouter une nouvelle voiture --</option>
        </select>
      </div>

      <!-- Conditional fields for adding a new car -->
      <div v-if="selectedCarId === 'addNew'">
        <h3>Détails de la nouvelle voiture</h3>
        <div class="form-group">
          <label for="carMakeNew">Marque de la voiture *</label> <!-- Changed id to avoid conflict if old fields were kept -->
          <input id="carMakeNew" v-model="form.carMake" type="text" :class="{ 'error': errors.carMake }" placeholder="Entrez la marque">
          <span v-if="errors.carMake" class="error-message">{{ errors.carMake }}</span>
        </div>
        <div class="form-group">
          <label for="carModelNew">Modèle de la voiture *</label> <!-- Changed id -->
          <input id="carModelNew" v-model="form.carModel" type="text" :class="{ 'error': errors.carModel }" placeholder="Entrez le modèle">
          <span v-if="errors.carModel" class="error-message">{{ errors.carModel }}</span>
        </div>
        <div class="form-group">
          <label for="carYearNew">Année de la voiture *</label> <!-- Changed id -->
          <input id="carYearNew" v-model.number="form.carYear" type="number" :min="1900" :max="new Date().getFullYear() + 1" :class="{ 'error': errors.carYear }" placeholder="Entrez l'année">
          <span v-if="errors.carYear" class="error-message">{{ errors.carYear }}</span>
        </div>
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
import carService from '../services/carService.js'; // New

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
        age: null,
        carMake: '',
        carModel: '',
        carYear: '' // Using empty string, will use v-model.number for year input
      },
      availableCars: [],   // New: For dropdown
      selectedCarId: '', // New: To track selection. '' could mean no car, 'addNew' for new entry, or car.id
      errors: {
        nom: '',
        prenom: '',
        email: '',
        age: '',
        carMake: '', // Stays for "add new" validation
        carModel: '',// Stays for "add new" validation
        carYear: ''  // Stays for "add new" validation
      },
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
    this.loading = true; // General loading for the form
    const promises = [];
    if (this.isEditing) {
      // loadUser might depend on availableCars, ensure it's loaded first or they are loaded in a way that handles this dependency.
      // For now, pushing them into Promise.all. loadUser will need to be aware availableCars might not be there when it runs if not careful.
      // However, the plan is for loadUser to use availableCars, so loadAvailableCars should ideally complete first.
      // Let's ensure loadAvailableCars is pushed first.
      promises.push(this.loadAvailableCars());
      promises.push(this.loadUser()); // Existing user load
    } else {
      promises.push(this.loadAvailableCars()); // Still load cars for new user form
    }

    try {
      await Promise.all(promises);
    } catch (error) {
      // Error handling can be more specific if needed
      this.showMessage('Erreur lors du chargement initial des données: ' + (error.message || error), 'error');
    } finally {
      this.loading = false;
    }
  },
  methods: {
    async loadAvailableCars() {
      // this.loading = true; // Handled by main mounted loading
      try {
        this.availableCars = await carService.getAllCars();
      } catch (error) {
        console.error('Failed to load available cars:', error);
        this.showMessage('Impossible de charger la liste des voitures disponibles.', 'error');
        // availableCars will remain empty, dropdown won't show them
      } finally {
        // this.loading = false; // Handled by main mounted loading
      }
    },

    handleCarSelectionChange() {
      if (this.selectedCarId !== 'addNew') {
        this.form.carMake = '';
        this.form.carModel = '';
        this.form.carYear = '';
        this.errors.carMake = '';
        this.errors.carModel = '';
        this.errors.carYear = '';
      }
      // If 'addNew' is selected, user will fill the fields.
      // Validation will trigger if they try to submit without filling them.
    },

    async loadUser() {
      // this.loading = true; // Handled by main mounted loading
      this.message = '';
      try {
        const user = await userService.getUserById(this.id);
        this.form = {
          nom: user.nom,
          prenom: user.prenom,
          email: user.email,
          age: user.age
          // carMake, carModel, carYear for the form are handled below based on selectedCarId
        };

        if (user.car) {
          // Ensure user.car.year is a number for comparison if it might be a string
          const userCarYear = typeof user.car.year === 'string' ? parseInt(user.car.year) : user.car.year;

          const matchedCar = this.availableCars.find(
            c => c.make === user.car.make &&
                 c.model === user.car.model &&
                 c.year === userCarYear
          );
          if (matchedCar) {
            this.selectedCarId = matchedCar.id;
            // Clear manual car input fields as we found a match in the list
            this.form.carMake = '';
            this.form.carModel = '';
            this.form.carYear = '';
          } else {
            // If no match, it's a custom car; set to 'addNew' and populate fields
            this.selectedCarId = 'addNew';
            this.form.carMake = user.car.make;
            this.form.carModel = user.car.model;
            this.form.carYear = userCarYear;
          }
        } else {
          this.selectedCarId = ''; // No car assigned
          this.form.carMake = '';
          this.form.carModel = '';
          this.form.carYear = '';
        }
      } catch (error) {
        this.showMessage('Erreur lors du chargement de l\'utilisateur: ' + (error.message || error), 'error');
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

      // Car fields validation
      this.errors.carMake = ''; // Reset car errors
      this.errors.carModel = '';
      this.errors.carYear = '';

      if (this.selectedCarId === 'addNew') {
        // Validate carMake
        if (!this.form.carMake.trim()) {
          this.errors.carMake = 'La marque est requise pour une nouvelle voiture.';
        } else if (this.form.carMake.trim().length < 2) {
          this.errors.carMake = 'La marque doit avoir au moins 2 caractères.';
        }

        // Validate carModel
        if (!this.form.carModel.trim()) {
          this.errors.carModel = 'Le modèle est requis pour une nouvelle voiture.';
        } else if (this.form.carModel.trim().length < 1) { // Assuming model can be 1 char
             this.errors.carModel = 'Le modèle doit avoir au moins 1 caractère.';
        }


        // Validate carYear
        const year = this.form.carYear; // v-model.number should make it a number or null/empty string
        if (year === null || year === '') { // Check for empty or null
          this.errors.carYear = 'L\'année est requise pour une nouvelle voiture.';
        } else {
          const yearNum = Number(year); // Ensure it's a number for isNaN and range checks
          if (isNaN(yearNum)) {
            this.errors.carYear = 'L\'année doit être un nombre valide.';
          } else if (yearNum < 1900 || yearNum > new Date().getFullYear() + 1) {
            this.errors.carYear = `L'année doit être entre 1900 et ${new Date().getFullYear() + 1}.`;
          }
        }
      }
      // No specific validation needed if selecting an existing car or no car.

      return Object.values(this.errors).every(errMsg => !errMsg); // Check if any error message string is present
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
          age: this.form.age || null,
          car: null // Initialize car as null
        };

        // Car assignment logic
        if (this.selectedCarId && this.selectedCarId !== 'addNew' && this.selectedCarId !== '') {
          const carFromList = this.availableCars.find(c => c.id === this.selectedCarId);
          if (carFromList) {
            // Assign a copy of the selected car's details
            userData.car = { make: carFromList.make, model: carFromList.model, year: carFromList.year };
          }
        } else if (this.selectedCarId === 'addNew') {
          // Validation should have ensured these fields are filled and valid if 'addNew' was selected
          if (!this.errors.carMake && !this.errors.carModel && !this.errors.carYear &&
              this.form.carMake.trim() && this.form.carModel.trim() &&
              (this.form.carYear !== '' && this.form.carYear !== null)) {

            const newCarDetails = {
              make: this.form.carMake.trim(),
              model: this.form.carModel.trim(),
              year: Number(this.form.carYear) // Already validated
            };
            userData.car = newCarDetails; // Assign the new car details to the user

            // Ensure this car exists in the central CarService list
            try {
              await carService.findOrCreateCar(newCarDetails);
              // Optionally, refresh availableCars if staying on page, but redirect handles it
              // await this.loadAvailableCars();
            } catch (carServiceError) {
              console.error("Failed to add/update car in CarService:", carServiceError);
              // Decide if this is a fatal error for the user submission.
              // For now, user's car assignment proceeds, but we show a message.
              this.showMessage("Attention: La voiture a été assignée à l'utilisateur, mais une erreur est survenue lors de son ajout à la liste principale des voitures : " + carServiceError.message, 'error');
              // To make it fatal, you could re-throw or set a submission error and return.
            }
          } else {
            // This case should ideally not be reached if validateForm is correct and submitForm is called after it.
            // It means 'addNew' was selected, but fields were invalid/empty, yet validateForm passed.
            // Or, fields are empty but there were no errors (e.g. if user cleared them after validation ran somehow)
             console.warn("SubmitForm: 'addNew' selected but car details are invalid or incomplete without validation errors.");
             userData.car = null; // Default to no car if something went wrong here
          }
        }
        // If selectedCarId is '', userData.car remains null.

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