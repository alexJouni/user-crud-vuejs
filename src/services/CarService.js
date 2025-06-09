import Car from '../models/Car.js';

class CarService {
  constructor() {
    this.storageKey = 'cars';
    this.cars = [];
    this.nextId = 1;
    console.log('[CarService] Constructor: Initializing...');

    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      console.log('[CarService] Constructor: Detected browser environment. Attempting to load from localStorage.');
      this.cars = this._loadFromStorage();
      if (this.cars.length === 0) {
        console.log('[CarService] Constructor: localStorage empty, initializing default cars and saving.');
        this._initializeDefaultCars();
        this._saveToStorage();
      } else {
        console.log(`[CarService] Constructor: Loaded ${this.cars.length} cars from localStorage.`);
        this.nextId = this._calculateNextId();
      }
    } else {
      console.log('[CarService] Constructor: Detected server environment or localStorage not available. Initializing default cars.');
      this._initializeDefaultCars();
    }
    console.log(`[CarService] Constructor: Initialized with ${this.cars.length} cars. Next ID: ${this.nextId}`);
  }

  _initializeDefaultCars() {
    console.log('[CarService] _initializeDefaultCars: Setting up default cars.');
    this.cars = [
      { make: 'Toyata', model: 'Camry', year: 2021, id: 1 },
      { make: 'Honda', model: 'Accord', year: 2022, id: 2 },
      { make: 'Ford', model: 'Mustang', year: 2020, id: 3 },
      { make: 'Tesla', model: 'Model 3', year: 2023, id: 4 }
    ].map(c => {
        const car = new Car(c.make, c.model, c.year);
        car.id = c.id;
        return car;
    });
    this.nextId = this.cars.length > 0 ? Math.max(...this.cars.map(c => c.id)) + 1 : 1;
    console.log('[CarService] _initializeDefaultCars: Default cars initialized.');
  }

  _loadFromStorage() {
    console.log('[CarService] _loadFromStorage: Attempting to load from localStorage.');
    if (typeof localStorage === 'undefined') {
        console.log('[CarService] _loadFromStorage: localStorage is undefined. Returning empty array.');
        return [];
    }
    const storedCars = localStorage.getItem(this.storageKey);
    if (storedCars) {
      console.log('[CarService] _loadFromStorage: Found cars in localStorage.');
      try {
        return JSON.parse(storedCars).map(c => {
          const car = new Car(c.make, c.model, c.year);
          car.id = c.id;
          return car;
        });
      } catch (e) {
        console.error("[CarService] _loadFromStorage: Error parsing cars from localStorage", e);
        return [];
      }
    }
    console.log('[CarService] _loadFromStorage: No cars found in localStorage.');
    return [];
  }

  _saveToStorage() {
    console.log('[CarService] _saveToStorage: Attempting to save to localStorage.');
    if (typeof localStorage === 'undefined') {
        console.log('[CarService] _saveToStorage: localStorage is undefined. Skipping save.');
        return;
    }
    localStorage.setItem(this.storageKey, JSON.stringify(this.cars));
    console.log('[CarService] _saveToStorage: Cars saved to localStorage.');
  }

  _calculateNextId() {
    const nextId = this.cars.length > 0 ? Math.max(0, ...this.cars.map(c => c.id || 0)) + 1 : 1;
    console.log(`[CarService] _calculateNextId: Calculated nextId as ${nextId}`);
    return nextId;
  }

  async getAllCars() {
    return [...this.cars.map(c => ({ ...c }))]; // Return copies
  }

  async getCarById(id) {
    const carId = parseInt(id);
    const car = this.cars.find(c => c.id === carId);
    if (!car) {
      throw new Error('Car not found');
    }
    return { ...car }; // Return a copy
  }

  async createCar(carData) {
    if (!carData.make || !carData.model || !carData.year) {
      throw new Error('Make, model, and year are required for a car.');
    }
    const carYear = parseInt(carData.year);
    if (isNaN(carYear)) {
        throw new Error('Year must be a valid number.');
    }

    const existingCar = this.cars.find(
      c => c.make === carData.make && c.model === carData.model && c.year === carYear
    );
    if (existingCar) {
      return { ...existingCar };
    }

    const newCar = new Car(carData.make, carData.model, carYear);
    newCar.id = this.nextId++; // Assign ID
    this.cars.push(newCar);
    this._saveToStorage();
    return { ...newCar }; // Return a copy
  }

  async updateCar(id, carData) {
    const carId = parseInt(id);
    const index = this.cars.findIndex(c => c.id === carId);

    if (index === -1) {
      throw new Error('Car not found for update.');
    }
    if (!carData.make || !carData.model || !carData.year) {
      throw new Error('Make, model, and year are required for updating a car.');
    }
    const carYear = parseInt(carData.year);
    if (isNaN(carYear)) {
        throw new Error('Year must be a valid number for updating a car.');
    }

    const otherCarExists = this.cars.some(
        c => c.id !== carId &&
             c.make === carData.make &&
             c.model === carData.model &&
             c.year === carYear
    );
    if (otherCarExists) {
        throw new Error('Another car with these details already exists.');
    }

    const updatedCarInstance = new Car(carData.make, carData.model, carYear);
    updatedCarInstance.id = carId;

    this.cars[index] = updatedCarInstance;
    this._saveToStorage();
    return { ...updatedCarInstance };
  }

  async deleteCar(id) {
    const carId = parseInt(id);
    const index = this.cars.findIndex(c => c.id === carId);
    if (index === -1) {
      throw new Error('Car not found for deletion.');
    }
    const deletedUser = this.cars.splice(index, 1)[0]; // Note: variable name inconsistency from original if it was users
    this._saveToStorage();
    return { ...deletedUser };
  }

  async findOrCreateCar(carData) {
    if (!carData || !carData.make || !carData.model || !carData.year) {
        throw new Error('Valid car data (make, model, year) is required.');
    }
    const carYear = parseInt(carData.year);
    if (isNaN(carYear)) {
        throw new Error('Year must be a valid number for findOrCreateCar.');
    }

    const existingCar = this.cars.find(
        c => c.make === carData.make &&
             c.model === carData.model &&
             c.year === carYear
    );
    if (existingCar) {
        return { ...existingCar };
    }
    return this.createCar({ make: carData.make, model: carData.model, year: carYear });
  }
}

export default new CarService();
