document.addEventListener('DOMContentLoaded', () => {
    // Check if user is admin. If not, maybe redirect or hide the form
    const userRole = localStorage.getItem('userRole');
    if (userRole !== 'Admin') {
        alert("No tienes permiso para ver esta página.");
        window.location.href = 'index.html';
        return;
    }

    document.getElementById('fecha_registro').value = new Date().toISOString().split('T')[0];

    const form = document.getElementById('frm-dentista');
    const msgDiv = document.getElementById('mensaje-registro');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Get values
        const data = {
            nombre: document.getElementById('nombre').value.trim(),
            apellido: document.getElementById('apellido').value.trim(),
            especialidad: parseInt(document.getElementById('especialidad').value),
            licencia: document.getElementById('licencia').value.trim(),
            password: document.getElementById('password').value,
            telefono: document.getElementById('telefono').value.trim(),
            correo: document.getElementById('correo').value.trim()
        };

        // Basic validation
        if (!data.nombre || !data.apellido || !data.especialidad || !data.password || !data.correo) {
            msgDiv.style.color = '#C0392B';
            msgDiv.innerText = "Por favor completa todos los campos requeridos (*).";
            return;
        }

        try {
            msgDiv.style.color = '#6A757D';
            msgDiv.innerText = "Registrando...";

            const response = await fetch('/api/Auth/registerDoctor', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                    // If you added JWT Auth, you might need to add:
                    // 'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (response.ok) {
                msgDiv.style.color = '#27ae60';
                msgDiv.innerText = "Dentista registrado con éxito. Redirigiendo...";
                setTimeout(() => {
                    // Redirect to dashboard or login
                    window.location.href = 'index.html';
                }, 2000);
            } else {
                msgDiv.style.color = '#C0392B';
                msgDiv.innerText = result.message || "Error al registrar dentista.";
            }
        } catch (error) {
            console.error(error);
            msgDiv.style.color = '#C0392B';
            msgDiv.innerText = "Error de conexión con el servidor.";
        }
    });
});
