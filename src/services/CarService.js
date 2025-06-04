import Car from '../models/Car.js'; // Assuming Car model is from here

class CarService {
  constructor() {
    this.storageKey = 'cars';
    // Ensure that when loading from storage, we correctly handle IDs and nextId
    // The map to new Car instances is good.
    this.cars = this._loadFromStorage();
    this.nextId = this._getNextId();

    // Sample data if localStorage is empty
    if (this.cars.length === 0) {
      this.cars = [
        // Ensure sample data also uses this.nextId++ for consistency
        new Car('Toyota', 'Camry', 2021), // ID will be assigned by createCar or similar logic if we make them go through it
        new Car('Honda', 'Accord', 2022),
        new Car('Ford', 'Mustang', 2020),
        new Car('Tesla', 'Model 3', 2023)
      ];
      // Assign IDs to sample cars and update nextId properly
      let currentId = 1;
      this.cars = this.cars.map(car => new Car(car.make, car.model, car.year)); // Re-init without id first

      // Temporary array to hold cars created via createCar logic for proper ID assignment
      const tempCars = [];
      this.cars.forEach(carData => {
          // Simplified: directly assign ID for sample data for now
          // In a real scenario, might push through a simplified create.
          const newCarWithId = new Car(carData.make, carData.model, carData.year);
          newCarWithId.id = currentId++; // Manually assign ID
          tempCars.push(newCarWithId);
      });
      this.cars = tempCars;
      this.nextId = currentId; // Set nextId to be after the last manually assigned ID
      this._saveToStorage();
    }
  }

  _loadFromStorage() {
    const storedCars = localStorage.getItem(this.storageKey);
    if (storedCars) {
      // When loading, Car in models/Car.js expects (make, model, year) for constructor
      // and id is assigned separately or passed if constructor supported it.
      // The Car class in models/Car.js has constructor(make, model, year)
      // It does not take id. Let's adjust how we instantiate.
      return JSON.parse(storedCars).map(c => {
        const car = new Car(c.make, c.model, c.year);
        car.id = c.id; // Assign id property after construction
        return car;
      });
    }
    return [];
  }

  _saveToStorage() {
    localStorage.setItem(this.storageKey, JSON.stringify(this.cars));
  }

  _getNextId() {
    return this.cars.length > 0 ? Math.max(0, ...this.cars.map(c => c.id || 0)) + 1 : 1;
  }

  // Simulates API delay
  async _delay(ms = 200) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async getAllCars() {
    await this._delay();
    return this.cars.map(c => ({ ...c })); // Return copies
  }

  async getCarById(id) {
    await this._delay();
    const carId = parseInt(id);
    const car = this.cars.find(c => c.id === carId);
    if (!car) {
      throw new Error('Car not found');
    }
    return { ...car }; // Return a copy
  }

  async createCar(carData) {
    await this._delay();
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
      // As per instruction: "if it exists, just return the existing car object"
      return { ...existingCar };
    }

    const newCar = new Car(carData.make, carData.model, carYear);
    newCar.id = this.nextId++; // Assign ID
    this.cars.push(newCar);
    this._saveToStorage();
    return { ...newCar }; // Return a copy
  }

  async updateCar(id, carData) {
    await this._delay();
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

    // Check for duplicates if changing to a car that already exists
    const otherCarExists = this.cars.some(
        c => c.id !== carId &&
             c.make === carData.make &&
             c.model === carData.model &&
             c.year === carYear
    );
    if (otherCarExists) {
        throw new Error('Another car with these details already exists.');
    }

    // Car model constructor is (make, model, year)
    const updatedCarInstance = new Car(carData.make, carData.model, carYear);
    updatedCarInstance.id = carId; // Keep original ID

    this.cars[index] = updatedCarInstance;
    this._saveToStorage();
    return { ...updatedCarInstance }; // Return a copy
  }

  async deleteCar(id) {
    await this._delay();
    const carId = parseInt(id);
    const index = this.cars.findIndex(c => c.id === carId);
    if (index === -1) {
      throw new Error('Car not found for deletion.');
    }
    const deletedCar = this.cars.splice(index, 1)[0];
    this._saveToStorage();
    return { ...deletedCar }; // Return a copy
  }

  async findOrCreateCar(carData) {
    await this._delay(); // Add delay here too for consistency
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
        return { ...existingCar }; // Return a copy
    }
    // Call createCar, which handles ID assignment, saving, and returns a copy
    return this.createCar({ make: carData.make, model: carData.model, year: carYear });
  }
}

export default new CarService();
