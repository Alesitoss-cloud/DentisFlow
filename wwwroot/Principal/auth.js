// Archivo de validación de sesión
(function() {
    const token = localStorage.getItem('token');
    
    // Si no hay token en el localStorage, redirigir al login
    if (!token) {
        // Redirigimos asumiendo que este script se llama desde una subcarpeta (ej. /Pacientes, /Principal)
        // por lo que ../Login/login.html nos llevará al login.
        window.location.href = '../Login/login.html';
    }
})();

// Función global para cerrar sesión
window.logout = function() {
    console.log("Cerrando sesión...");
    localStorage.removeItem('token');
    localStorage.removeItem('userName');
    localStorage.removeItem('userRole');
    window.location.href = '../Login/login.html';
}

// Configurar la interfaz según el rol
document.addEventListener('DOMContentLoaded', () => {
    const userRole = localStorage.getItem('userRole');
    if (userRole === 'Admin') {
        const adminElements = document.querySelectorAll('.admin-only');
        adminElements.forEach(el => el.style.display = 'flex');
    }

    const btnSalir = document.getElementById('menu-salir');
    if (btnSalir) {
        btnSalir.addEventListener('click', (e) => {
            e.preventDefault();
            logout();
        });
    }

    // Configurar Fetch globalmente para inyectar el token en las peticiones si lo deseas en el futuro
    // (Por ahora no es estrictamente necesario si el backend no usa el [Authorize] en todos lados, pero es buena práctica)
});
