<template>
  <div id="app-container"> <!-- Changed from #app -->
    <nav class="navbar">
      <div class="navbar-brand">AppGestion</div> <!-- New Brand Name -->
      <ul class="nav-links">
        <li><router-link to="/users" class="nav-item">Utilisateurs</router-link></li>
        <li><router-link to="/cars" class="nav-item">Voitures</router-link></li>
      </ul>
    </nav>
    <main class="container"> <!-- Renamed from main-content -->
      <router-view />
    </main>
  </div>
</template>

<script>
export default {
  name: 'App'
}
</script>

<style>
/* Basic global styles - merged and adapted */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Arial', sans-serif; /* From new styles */
  margin: 0;
  background-color: #f4f7f6; /* From new styles */
  color: #333; /* From new styles */
}

#app-container { /* Changed from #app */
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.navbar {
  background-color: #34495e; /* Dark blue-grey - From new styles */
  padding: 1rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.navbar-brand {
  font-size: 1.5rem;
  color: #ecf0f1; /* Light grey - From new styles */
  font-weight: bold;
}

.nav-links {
  list-style: none;
  display: flex;
  margin: 0;
  padding: 0;
}

.nav-links li {
  margin-left: 1.5rem; /* From new styles */
}

.nav-item { /* nav-link renamed to nav-item to match new HTML */
  text-decoration: none;
  color: #bdc3c7; /* Lighter grey - From new styles */
  font-size: 1rem;
  padding: 0.5rem 0;
  transition: color 0.3s ease, border-bottom 0.3s ease; /* Added border-bottom transition */
}

.nav-item:hover,
.nav-item.router-link-exact-active { /* Style for active link - From new styles */
  color: #ffffff; /* White */
  border-bottom: 2px solid #3498db; /* Blue accent */
}

.container { /* main-content renamed to container */
  flex-grow: 1;
  padding: 2rem;
  width: 100%;
  max-width: 1200px; /* Max width for content area - From new styles */
  margin: 0 auto; /* Center content */
  box-sizing: border-box;
}

/* General button styles - From new styles, slightly adjusted from original */
.btn {
  padding: 0.6rem 1.2rem; /* From new */
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.95rem; /* From new */
  text-decoration: none;
  text-align: center; /* From new */
  transition: background-color 0.3s, box-shadow 0.3s; /* From new */
  display: inline-block;
}

.btn-primary {
  background-color: #3498db; /* Blue */
  color: white;
}
.btn-primary:hover {
  background-color: #2980b9;
  box-shadow: 0 2px 5px rgba(0,0,0,0.15); /* From new */
}

.btn-secondary {
  background-color: #95a5a6; /* Grey */
  color: white;
}
.btn-secondary:hover {
  background-color: #7f8c8d;
  box-shadow: 0 2px 5px rgba(0,0,0,0.15); /* From new */
}

.btn-danger {
  background-color: #e74c3c; /* Red */
  color: white;
}
.btn-danger:hover {
  background-color: #c0392b;
  box-shadow: 0 2px 5px rgba(0,0,0,0.15); /* From new */
}
.btn-success {
  background-color: #2ecc71; /* Green */
  color: white;
}
.btn-success:hover {
  background-color: #27ae60;
  box-shadow: 0 2px 5px rgba(0,0,0,0.15); /* From new */
}


/* Form styling - existing was minimal, using new more comprehensive styles */
.form { /* Added from user form styles for consistency */
  background: white;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.form-group {
  margin-bottom: 1.5rem; /* From UserForm.vue, slightly more spacing */
}
.form-group label {
  display: block;
  margin-bottom: 0.5rem; /* From UserForm.vue */
  font-weight: 500; /* From UserForm.vue */
}
.form-group input[type="text"],
.form-group input[type="email"],
.form-group input[type="number"],
.form-group select, /* Added select from original App.vue */
.form-group textarea { /* Added textarea from original App.vue */
  width: 100%;
  padding: .75rem; /* From UserForm.vue */
  border: 1px solid #ddd; /* From UserForm.vue */
  border-radius: 4px; /* From UserForm.vue */
  box-sizing: border-box;
  font-size: 1rem; /* From UserForm.vue */
}
.form-group input.error {
  border-color: #e74c3c; /* From new styles */
}
.form-group input:focus, /* Copied from original App.vue for select/textarea */
.form-group select:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #3498db;
  box-shadow: 0 0 0 2px rgba(52, 152, 219, 0.2);
}
.error-message {
  display: block; /* From UserForm.vue */
  color: #e74c3c;
  font-size: .875rem; /* From UserForm.vue */
  margin-top: .25rem; /* From UserForm.vue */
}

/* Table styling from original App.vue, it's good */
.table {
  width: 100%;
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.table table {
  width: 100%;
  border-collapse: collapse;
}

.table th,
.table td {
  padding: 1rem;
  text-align: left;
  border-bottom: 1px solid #eee;
}

.table th {
  background-color: #f8f9fa;
  font-weight: 600;
}

.table tr:hover {
  background-color: #f8f9fa;
}


/* Alert styling - using new definitions */
.alert {
  padding: 0.75rem 1.25rem;
  margin-bottom: 1rem;
  border: 1px solid transparent;
  border-radius: 0.25rem;
}
.alert-success {
  color: #155724;
  background-color: #d4edda;
  border-color: #c3e6cb;
}
.alert-danger, .alert-error { /* .alert-error from UserForm */
  color: #721c24;
  background-color: #f8d7da;
  border-color: #f5c6cb;
}
</style>