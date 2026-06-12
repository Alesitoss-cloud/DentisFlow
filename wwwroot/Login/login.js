document.addEventListener('DOMContentLoaded', () => {
    // Si ya tiene sesión iniciada, mandarlo al dashboard directamente
    if (localStorage.getItem('token')) {
        window.location.href = '../Principal/index.html';
        return;
    }

    const form = document.getElementById('login-form');
    const errorDiv = document.getElementById('login-error');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        errorDiv.style.display = 'none';

        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        try {
            // Reemplazar con la ruta de tu API si es diferente
            const response = await fetch('/api/Auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ correo: email, password: password })
            });

            if (response.ok) {
                const data = await response.json();
                // Guardar el token y los datos del usuario en localStorage
                localStorage.setItem('token', data.token);
                localStorage.setItem('userName', data.nombre);
                localStorage.setItem('userRole', data.rol);

                // Redirigir al panel principal
                window.location.href = '../Principal/index.html';
            } else {
                const errData = await response.json();
                errorDiv.textContent = errData.message || 'Error al iniciar sesión.';
                errorDiv.style.display = 'block';
            }
        } catch (error) {
            console.error('Error de red:', error);
            errorDiv.textContent = 'Error de conexión con el servidor.';
            errorDiv.style.display = 'block';
        }
    });
});
