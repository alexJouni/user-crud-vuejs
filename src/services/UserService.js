// Service pour simuler une API REST
import Car from '../models/Car.js';

class UserService {
    constructor() {
        // Simuler une base de données locale
        if (typeof localStorage !== 'undefined') {
            this.users = JSON.parse(localStorage.getItem('users') || '[]');
            this.nextId = Math.max(...this.users.map(u => u.id), 0) + 1;

            // Données d'exemple si pas d'utilisateurs
            if (this.users.length === 0) {
                this.users = [
                    { id: 1, nom: 'Dupont', prenom: 'Jean', email: 'jean.dupont@example.com', age: 30, car: new Car('Toyota', 'Corolla', 2020) },
                    { id: 2, nom: 'Martin', prenom: 'Marie', email: 'marie.martin@example.com', age: 25, car: new Car('Honda', 'Civic', 2019) },
                    { id: 3, nom: 'Bernard', prenom: 'Pierre', email: 'pierre.bernard@example.com', age: 35, car: null }
                ];
                this.nextId = 4;
                this.saveToStorage();
            }
        } else {
            // Server-side or localStorage not available
            this.users = [ // Provide default data for SSR if needed, or keep empty
                { id: 1, nom: 'Dupont', prenom: 'Jean', email: 'jean.dupont@example.com', age: 30, car: new Car('Toyota', 'Corolla', 2020) },
                { id: 2, nom: 'Martin', prenom: 'Marie', email: 'marie.martin@example.com', age: 25, car: new Car('Honda', 'Civic', 2019) },
                { id: 3, nom: 'Bernard', prenom: 'Pierre', email: 'pierre.bernard@example.com', age: 35, car: null }
            ];
            this.nextId = 4;
        }
    }

    saveToStorage() {
        if (typeof localStorage !== 'undefined') {
            localStorage.setItem('users', JSON.stringify(this.users));
        }
    }

    // Simuler un délai d'API


    // GET /users - Récupérer tous les utilisateurs
    async getAllUsers() {
        //await this.delay();
        return [...this.users];
    }

    // GET /users/:id - Récupérer un utilisateur par ID
    async getUserById(id) {
       // await this.delay();
        const user = this.users.find(u => u.id === parseInt(id));
        if (!user) {
            throw new Error('Utilisateur non trouvé');
        }
        return { ...user };
    }

    // POST /users - Créer un nouvel utilisateur
    async createUser(userData) {
        //await this.delay();

        // Validation
        if (!userData.nom || !userData.prenom || !userData.email) {
            throw new Error('Nom, prénom et email sont requis');
        }

        // Vérifier si l'email existe déjà
        if (this.users.some(u => u.email === userData.email)) {
            throw new Error('Cet email est déjà utilisé');
        }

        const newUser = {
            id: this.nextId++,
            nom: userData.nom,
            prenom: userData.prenom,
            email: userData.email,
            age: userData.age || null,
            car: null
        };

        if (userData.car && userData.car.make && userData.car.model && userData.car.year) {
            newUser.car = new Car(userData.car.make, userData.car.model, userData.car.year);
        }

        this.users.push(newUser);
        this.saveToStorage();
        return { ...newUser };
    }

    // PUT /users/:id - Mettre à jour un utilisateur
    async updateUser(id, userData) {


        const index = this.users.findIndex(u => u.id === parseInt(id));
        if (index === -1) {
            throw new Error('Utilisateur non trouvé');
        }

        // Validation
        if (!userData.nom || !userData.prenom || !userData.email) {
            throw new Error('Nom, prénom et email sont requis');
        }

        // Vérifier si l'email existe déjà (pour un autre utilisateur)
        if (this.users.some(u => u.email === userData.email && u.id !== parseInt(id))) {
            throw new Error('Cet email est déjà utilisé');
        }

        const updatedUser = {
            ...this.users[index],
            nom: userData.nom,
            prenom: userData.prenom,
            email: userData.email,
            age: userData.age || null,
            car: this.users[index].car // Preserve existing car by default
        };

        if (userData.hasOwnProperty('car')) { // Check if 'car' is part of the payload
            if (userData.car && userData.car.make && userData.car.model && userData.car.year) {
                updatedUser.car = new Car(userData.car.make, userData.car.model, userData.car.year);
            } else {
                updatedUser.car = null; // Set to null if car is explicitly provided as null/empty or invalid
            }
        }

        this.users[index] = updatedUser;
        this.saveToStorage();
        return { ...updatedUser };
    }

    // DELETE /users/:id - Supprimer un utilisateur
    async deleteUser(id) {


        const index = this.users.findIndex(u => u.id === parseInt(id));
        if (index === -1) {
            throw new Error('Utilisateur non trouvé');
        }

        const deletedUser = this.users.splice(index, 1)[0];
        this.saveToStorage();
        return { ...deletedUser };
    }

    // Rechercher des utilisateurs
    async searchUsers(query) {


        if (!query) {
            return this.getAllUsers();
        }

        const lowerQuery = query.toLowerCase();
        return this.users.filter(user =>
            user.nom.toLowerCase().includes(lowerQuery) ||
            user.prenom.toLowerCase().includes(lowerQuery) ||
            user.email.toLowerCase().includes(lowerQuery)
        );
    }
}

export default new UserService();