/**
 * DentisFlow Patients CRUD Controller
 */

// API Configuration
const API_BASE = '/api';

// Fallback Mock Patients (To match the visual A/B letters in the mockup when DB is empty)
const MOCK_PATIENTS = [
    { idPaciente: 1, nombre: "Juliana Mary", apellidoP: "Gonzales", apellidoM: "Avila", telefono: "6671234567", correo: "juliana@mail.com", direccion: "Av. Álvaro Obregón 456, Culiacán", fechaNacimiento: "1995-02-04" },
    { idPaciente: 2, nombre: "Alberto", apellidoP: "Aldama", apellidoM: "Ruiz", telefono: "6678765432", correo: "alberto.aldama@mail.com", direccion: "Colonia Centro 12, Culiacán", fechaNacimiento: "1988-11-12" },
    { idPaciente: 3, nombre: "Andrés", apellidoP: "Alonso", apellidoM: "Castro", telefono: "6673322110", correo: "andres.alonso@mail.com", direccion: "Valle Alto 345, Culiacán", fechaNacimiento: "1992-05-18" },
    { idPaciente: 4, nombre: "Bastián", apellidoP: "Benítez", apellidoM: "Rojas", telefono: "6679900881", correo: "bastian@mail.com", direccion: "Tres Ríos 101, Culiacán", fechaNacimiento: "2000-08-30" },
    { idPaciente: 5, nombre: "Belinda", apellidoP: "Blanco", apellidoM: "Salcedo", telefono: "6674455660", correo: "belinda.blanco@mail.com", direccion: "Lomas del Sol 222, Culiacán", fechaNacimiento: "1994-06-25" },
    { idPaciente: 6, nombre: "Bruno", apellidoP: "Bueno", apellidoM: "Castillo", telefono: "6675544332", correo: "bruno.bueno@mail.com", direccion: "La Primavera 99, Culiacán", fechaNacimiento: "1985-03-14" }
];

// App State
let patients = [];
let selectedPatientId = null;
let searchFilter = "";
let isEditMode = false;
let isCreateMode = false;
let currentAvances = [];
let avanceFotoBase64 = "";

// API GET Wrapper
async function fetchPatients() {
    try {
        const response = await fetch(`${API_BASE}/Paciente`);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        return await response.json();
    } catch (error) {
        console.warn("Failed to fetch patients from API, using local mock fallbacks.", error);
        return null;
    }
}

// API POST Wrapper
async function createPatient(patientData) {
    try {
        const response = await fetch(`${API_BASE}/Paciente`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(patientData)
        });
        return response.ok;
    } catch (error) {
        console.error("API error creating patient:", error);
        return false;
    }
}

// API PUT Wrapper
async function updatePatient(id, patientData) {
    try {
        const response = await fetch(`${API_BASE}/Paciente/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(patientData)
        });
        return response.ok;
    } catch (error) {
        console.error(`API error updating patient ${id}:`, error);
        return false;
    }
}

// API DELETE Wrapper
async function deletePatient(id) {
    try {
        const response = await fetch(`${API_BASE}/Paciente/${id}`, {
            method: 'DELETE'
        });
        return response.ok;
    } catch (error) {
        console.error(`API error deleting patient ${id}:`, error);
        return false;
    }
}

// Avance API Wrappers
async function fetchAvances(idPaciente) {
    try {
        const response = await fetch(`${API_BASE}/Avance/Paciente/${idPaciente}`);
        if (response.ok) return await response.json();
        return [];
    } catch (err) {
        console.error("Error fetching avances:", err);
        return [];
    }
}

async function createAvance(avanceData) {
    try {
        const response = await fetch(`${API_BASE}/Avance`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(avanceData)
        });
        return response.ok;
    } catch (err) {
        console.error("Error creating avance:", err);
        return false;
    }
}

// Format ID Helper (e.g. 2026P01)
function formatPatientCode(id) {
    const paddedId = String(id).padStart(2, '0');
    return `2026P${paddedId}`;
}

// Format Date to YYYY-MM-DD for input fields
function formatDateForInput(dateStr) {
    if (!dateStr) return "";
    return dateStr.split('T')[0];
}

// Format Date to readable string (e.g. 12 Febrero 1995)
function formatBirthdateReadable(dateStr) {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    const months = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    return `${date.getDate()} de ${months[date.getMonth()]} de ${date.getFullYear()}`;
}

// Load database patients or fallbacks
async function loadData() {
    const apiData = await fetchPatients();
    patients = (apiData && apiData.length > 0) ? apiData : MOCK_PATIENTS;
}

// Setup Event Listeners
function setupEventListeners() {
    // Search input typing
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            searchFilter = e.target.value.toLowerCase().trim();
            renderPatientList();
        });
    }

    // "Agregar" Reset Button (top right of pane)
    const btnAgregarReset = document.getElementById('btn-agregar-paciente-reset');
    if (btnAgregarReset) {
        btnAgregarReset.addEventListener('click', () => {
            isCreateMode = true;
            isEditMode = false;
            selectedPatientId = null;
            renderPatientList(); // Remove active selections
            renderDetailPane();
        });
    }

    setupAvanceModalListeners();
}

function setupAvanceModalListeners() {
    const btnClose = document.getElementById('btn-close-avance');
    const btnCancel = document.getElementById('btn-cancel-avance');
    const formAvance = document.getElementById('form-nuevo-avance');
    const fileInput = document.getElementById('avance-foto');
    const printBtn = document.getElementById('btn-print-avance');

    const closeModal = () => document.getElementById('avance-modal').classList.remove('show');

    if(btnClose) btnClose.addEventListener('click', closeModal);
    if(btnCancel) btnCancel.addEventListener('click', closeModal);

    if(fileInput) {
        fileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            const preview = document.getElementById('avance-foto-preview');
            const img = preview.querySelector('img');
            if(file) {
                const reader = new FileReader();
                reader.onload = function(event) {
                    avanceFotoBase64 = event.target.result;
                    img.src = avanceFotoBase64;
                    preview.style.display = 'block';
                };
                reader.readAsDataURL(file);
            } else {
                avanceFotoBase64 = "";
                preview.style.display = 'none';
            }
        });
    }

    if(formAvance) {
        formAvance.addEventListener('submit', async (e) => {
            e.preventDefault();
            const idPaciente = document.getElementById('avance-paciente-id').value;
            const data = {
                idPaciente: parseInt(idPaciente),
                fecha: document.getElementById('avance-fecha').value + "T00:00:00",
                descripcion: document.getElementById('avance-desc').value,
                foto: avanceFotoBase64
            };
            const success = await createAvance(data);
            if(success) {
                // reset form
                formAvance.reset();
                document.getElementById('avance-foto-preview').style.display = 'none';
                avanceFotoBase64 = "";
                // refresh list
                await openAvanceModal(idPaciente);
            } else {
                alert("Error al guardar el avance.");
            }
        });
    }

    if(printBtn) {
        printBtn.addEventListener('click', () => window.print());
    }
}

async function openAvanceModal(idPaciente) {
    const elId = document.getElementById('avance-paciente-id');
    if (!elId) {
        alert("¡Hola! Tu navegador todavía tiene guardada la versión antigua de la página.\n\nPor favor, presiona Ctrl + F5 en tu teclado o cierra esta pestaña y vuelve a abrirla para que se descargue la nueva ventana de avances.");
        return;
    }
    elId.value = idPaciente;
    
    // reset form
    document.getElementById('form-nuevo-avance').reset();
    document.getElementById('avance-foto-preview').style.display = 'none';
    avanceFotoBase64 = "";
    document.getElementById('avance-fecha').value = new Date().toISOString().split('T')[0];

    // fetch data
    currentAvances = await fetchAvances(idPaciente);
    renderAvanceList();
    preparePrintAvanceData(idPaciente);
    
    document.getElementById('avance-modal').classList.add('show');
}

function renderAvanceList() {
    const listEl = document.getElementById('avance-list');
    if(currentAvances.length === 0) {
        listEl.innerHTML = `<p style="color: var(--text-muted); font-style: italic; font-size: 13px;">No hay avances registrados.</p>`;
    } else {
        listEl.innerHTML = currentAvances.map(a => {
            const dateStr = formatDateForInput(a.fecha);
            const imgHtml = a.foto ? `<img src="${a.foto}" style="max-width: 100%; max-height: 200px; border-radius: 4px; margin-top: 10px; display: block;">` : '';
            return `
                <div style="background: #f9f9f9; padding: 15px; border-radius: 8px; border: 1px solid #e0e0e0;">
                    <strong>Fecha:</strong> ${dateStr}
                    <p style="margin: 10px 0 0 0;">${a.descripcion}</p>
                    ${imgHtml}
                </div>
            `;
        }).join('');
    }
}

function preparePrintAvanceData(idPaciente) {
    const patient = patients.find(p => p.idPaciente == idPaciente);
    if(patient) {
        document.getElementById('print-avance-paciente').textContent = `${patient.nombre} ${patient.apellidoP} ${patient.apellidoM}`.toUpperCase();
    }
    
    const d = new Date();
    const formatter = new Intl.DateTimeFormat('es-MX', { month: 'long', day: 'numeric', year: 'numeric' });
    let dateStr = formatter.format(d);
    dateStr = dateStr.charAt(0).toUpperCase() + dateStr.slice(1).replace(' de ', ' ').replace(' de ', ', ');
    document.getElementById('print-avance-fecha-reporte').textContent = dateStr;

    const histEl = document.getElementById('print-avance-historial');
    if(currentAvances.length === 0) {
        histEl.innerHTML = `<p>No hay avances registrados para este paciente.</p>`;
    } else {
        histEl.innerHTML = currentAvances.map((a, idx) => {
            const dateObj = new Date(a.fecha);
            const dateS = formatter.format(dateObj);
            const imgHtml = a.foto ? `<img src="${a.foto}" style="max-width: 300px; max-height: 300px; margin-top: 10px; display: block;">` : '';
            const separator = idx < currentAvances.length - 1 
                ? `<div style="margin: 20px 0; color: #000; font-family: 'JetBrains Mono', monospace; letter-spacing: -1px;">--------------------------------------------------</div>` 
                : '';
            return `
                <div style="margin-bottom: 25px; font-size: 14px;">
                    <strong>Fecha de Evaluación:</strong> ${dateS.charAt(0).toUpperCase() + dateS.slice(1)}<br><br>
                    <p style="margin: 0; white-space: pre-wrap;">${a.descripcion}</p>
                    ${imgHtml}
                    ${separator}
                </div>
            `;
        }).join('');
    }
}

// Render patient list grouped alphabetically
function renderPatientList() {
    const listWrapper = document.getElementById('list-wrapper');
    if (!listWrapper) return;

    // Filter patients based on search input
    const filtered = patients.filter(p => {
        const fullName = `${p.nombre} ${p.apellidoP} ${p.apellidoM}`.toLowerCase();
        return fullName.includes(searchFilter);
    });

    if (filtered.length === 0) {
        listWrapper.innerHTML = `
            <div style="font-size: 13px; color: var(--text-muted); padding: 40px 0; text-align: center; font-family: var(--font-mono);">
                No se encontraron pacientes.
            </div>
        `;
        return;
    }

    // Sort alphabetically by paternal surname (apellidoP)
    filtered.sort((a, b) => {
        const nameA = `${a.apellidoP} ${a.nombre}`.toLowerCase();
        const nameB = `${b.apellidoP} ${b.nombre}`.toLowerCase();
        return nameA.localeCompare(nameB);
    });

    // Group by first letter of paternal surname (apellidoP)
    const groups = {};
    filtered.forEach(p => {
        const letter = (p.apellidoP && p.apellidoP.length > 0) 
            ? p.apellidoP.charAt(0).toUpperCase() 
            : p.nombre.charAt(0).toUpperCase();
            
        if (!groups[letter]) {
            groups[letter] = [];
        }
        groups[letter].push(p);
    });

    // Render grouped layout
    let html = '';
    const sortedLetters = Object.keys(groups).sort();

    sortedLetters.forEach(letter => {
        html += `
            <div class="timeline-group-container">
                <div class="timeline-group-axis">
                    <div class="timeline-letter">${letter}</div>
                    <div class="timeline-group-line"></div>
                </div>
                <div class="timeline-group-cards">
        `;

        groups[letter].forEach(p => {
            const isSelected = p.idPaciente === selectedPatientId;
            const activeClass = isSelected ? 'active' : '';
            const activeStyle = isSelected ? 'style="border: 2px solid var(--color-active-blue); transform: scale(1.02); z-index: 5;"' : '';
            const formattedCode = formatPatientCode(p.idPaciente);

            html += `
                <div class="patient-card ${activeClass}" data-id="${p.idPaciente}" ${activeStyle}>
                    <div class="card-turno">Paciente: ${formattedCode}</div>
                    <div class="card-name">${p.nombre} ${p.apellidoP} ${p.apellidoM}</div>
                </div>
            `;
        });

        html += `
                </div>
            </div>
        `;
    });

    listWrapper.innerHTML = html;

    // Attach click handlers to cards
    const cards = listWrapper.querySelectorAll('.patient-card');
    cards.forEach(card => {
        card.addEventListener('click', () => {
            const id = parseInt(card.getAttribute('data-id'));
            selectedPatientId = id;
            isCreateMode = false;
            isEditMode = false;
            renderPatientList(); // Re-render list to show blue selection border
            renderDetailPane();
        });
    });
}

// Render dynamic state form/view in the right pane
function renderDetailPane() {
    const container = document.getElementById('form-container');
    const paneTitle = document.getElementById('pane-title');
    if (!container) return;

    // Case 1: Create Mode
    if (isCreateMode) {
        paneTitle.textContent = "Nuevo Paciente";
        container.innerHTML = `
            <form class="modal-form" id="patient-crud-form">
                <div class="form-group">
                    <label for="p-nombre">Nombre(s)</label>
                    <input type="text" id="p-nombre" required placeholder="Ej. Juliana Mary">
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="p-apellidoP">Apellido Paterno</label>
                        <input type="text" id="p-apellidoP" required placeholder="Ej. Gonzales">
                    </div>
                    <div class="form-group">
                        <label for="p-apellidoM">Apellido Materno</label>
                        <input type="text" id="p-apellidoM" required placeholder="Ej. Avila">
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="p-telefono">Teléfono</label>
                        <input type="tel" id="p-telefono" required placeholder="Ej. 6671234567">
                    </div>
                    <div class="form-group">
                        <label for="p-correo">Correo Electrónico</label>
                        <input type="email" id="p-correo" required placeholder="Ej. juliana@mail.com">
                    </div>
                </div>
                <div class="form-group">
                    <label for="p-direccion">Dirección</label>
                    <input type="text" id="p-direccion" required placeholder="Ej. Av. Álvaro Obregón 456, Culiacán">
                </div>
                <div class="form-group">
                    <label for="p-nacimiento">Fecha de Nacimiento</label>
                    <input type="date" id="p-nacimiento" required>
                </div>
                <div class="form-actions">
                    <button type="button" class="btn-cancel" id="btn-cancel-action">Cancelar</button>
                    <button type="submit" class="btn-submit">Guardar Paciente</button>
                </div>
            </form>
        `;
        
        setupFormSubmitHandler(null); // Passing null for Create Mode
        return;
    }

    // Fetch details of selected patient if exists
    const patient = patients.find(p => p.idPaciente === selectedPatientId);

    // Case 2: Selected Patient detail view (Read Mode)
    if (patient && !isEditMode) {
        const formattedCode = formatPatientCode(patient.idPaciente);
        paneTitle.textContent = `Paciente: ${formattedCode}`;
        
        container.innerHTML = `
            <div class="patient-profile-sheet">
                <div class="profile-field">
                    <span class="profile-label">Código de Paciente</span>
                    <span class="profile-value">${formattedCode}</span>
                </div>
                <div class="profile-field">
                    <span class="profile-label">Nombre Completo</span>
                    <span class="profile-value">${patient.nombre} ${patient.apellidoP} ${patient.apellidoM}</span>
                </div>
                <div class="profile-field">
                    <span class="profile-label">Teléfono de Contacto</span>
                    <span class="profile-value">${patient.telefono}</span>
                </div>
                <div class="profile-field">
                    <span class="profile-label">Correo Electrónico</span>
                    <span class="profile-value">${patient.correo}</span>
                </div>
                <div class="profile-field">
                    <span class="profile-label">Dirección Habitacional</span>
                    <span class="profile-value">${patient.direccion}</span>
                </div>
                <div class="profile-field">
                    <span class="profile-label">Fecha de Nacimiento</span>
                    <span class="profile-value">${formatBirthdateReadable(patient.fechaNacimiento)}</span>
                </div>
            </div>
            <div class="form-actions" style="justify-content: space-between; margin-top: 5px;">
                <button type="button" class="btn-delete" id="btn-delete-patient">Eliminar Paciente</button>
                <div style="display: flex; gap: 12px;">
                    <button type="button" class="btn-cancel" id="btn-close-view">Cerrar</button>
                    <button type="button" class="btn-submit" id="btn-avance-patient" style="background: #2b784b;">📈 Avance</button>
                    <button type="button" class="btn-submit" id="btn-edit-patient">Editar Datos</button>
                </div>
            </div>
        `;

        // Action: Trigger Avance
        document.getElementById('btn-avance-patient').addEventListener('click', () => {
            openAvanceModal(patient.idPaciente);
        });

        // Action: Trigger Edit Mode
        document.getElementById('btn-edit-patient').addEventListener('click', () => {
            isEditMode = true;
            renderDetailPane();
        });

        // Action: Close/Deselect
        document.getElementById('btn-close-view').addEventListener('click', () => {
            selectedPatientId = null;
            renderPatientList();
            renderDetailPane();
        });

        // Action: Delete Patient
        document.getElementById('btn-delete-patient').addEventListener('click', async () => {
            const confirmDel = confirm(`¿Está seguro de que desea eliminar al paciente ${patient.nombre} ${patient.apellidoP}?`);
            if (confirmDel) {
                const success = await deletePatient(patient.idPaciente);
                if (success) {
                    console.log("Patient deleted on API");
                } else {
                    // Local state delete fallback
                    patients = patients.filter(p => p.idPaciente !== patient.idPaciente);
                }
                selectedPatientId = null;
                await loadData();
                renderPatientList();
                renderDetailPane();
            }
        });
        return;
    }

    // Case 3: Selected Patient Edit Form Mode
    if (patient && isEditMode) {
        paneTitle.textContent = "Editar Paciente";
        container.innerHTML = `
            <form class="modal-form" id="patient-crud-form">
                <div class="form-group">
                    <label for="p-nombre">Nombre(s)</label>
                    <input type="text" id="p-nombre" required value="${patient.nombre}">
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="p-apellidoP">Apellido Paterno</label>
                        <input type="text" id="p-apellidoP" required value="${patient.apellidoP}">
                    </div>
                    <div class="form-group">
                        <label for="p-apellidoM">Apellido Materno</label>
                        <input type="text" id="p-apellidoM" required value="${patient.apellidoM}">
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="p-telefono">Teléfono</label>
                        <input type="tel" id="p-telefono" required value="${patient.telefono}">
                    </div>
                    <div class="form-group">
                        <label for="p-correo">Correo Electrónico</label>
                        <input type="email" id="p-correo" required value="${patient.correo}">
                    </div>
                </div>
                <div class="form-group">
                    <label for="p-direccion">Dirección</label>
                    <input type="text" id="p-direccion" required value="${patient.direccion}">
                </div>
                <div class="form-group">
                    <label for="p-nacimiento">Fecha de Nacimiento</label>
                    <input type="date" id="p-nacimiento" required value="${formatDateForInput(patient.fechaNacimiento)}">
                </div>
                <div class="form-actions">
                    <button type="button" class="btn-cancel" id="btn-cancel-edit">Cancelar</button>
                    <button type="submit" class="btn-submit">Guardar Cambios</button>
                </div>
            </form>
        `;

        // Action: Cancel Edit Mode
        document.getElementById('btn-cancel-edit').addEventListener('click', () => {
            isEditMode = false;
            renderDetailPane();
        });

        setupFormSubmitHandler(patient.idPaciente);
        return;
    }

    // Case 4: Default State (Nothing selected)
    paneTitle.textContent = "Detalles";
    container.innerHTML = `
        <div class="pane-empty-state">
            <svg class="empty-state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
            </svg>
            <p>Selecciona un paciente de la lista de la izquierda para ver su información detallada o pulsa el botón "Agregar" para registrar uno nuevo.</p>
        </div>
    `;
}

// Setup form submission actions (handles both Create and Update)
function setupFormSubmitHandler(id = null) {
    const form = document.getElementById('patient-crud-form');
    if (!form) return;

    // Cancel Button Action for Create Mode
    const btnCancel = document.getElementById('btn-cancel-action');
    if (btnCancel) {
        btnCancel.addEventListener('click', () => {
            isCreateMode = false;
            renderDetailPane();
        });
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const nombre = document.getElementById('p-nombre').value;
        const apellidoP = document.getElementById('p-apellidoP').value;
        const apellidoM = document.getElementById('p-apellidoM').value;
        const telefono = document.getElementById('p-telefono').value;
        const correo = document.getElementById('p-correo').value;
        const direccion = document.getElementById('p-direccion').value;
        const nacimiento = document.getElementById('p-nacimiento').value;

        const patientBody = {
            nombre,
            apellidoP,
            apellidoM,
            telefono,
            direccion,
            correo,
            fechaNacimiento: `${nacimiento}T00:00:00`
        };

        if (id !== null) {
            // Edit Mode (PUT)
            patientBody.idPaciente = id;
            const success = await updatePatient(id, patientBody);
            if (success) {
                console.log(`Patient ${id} updated on API`);
            } else {
                // Local state update fallback
                const index = patients.findIndex(p => p.idPaciente === id);
                if (index !== -1) {
                    patients[index] = { idPaciente: id, ...patientBody };
                }
            }
            isEditMode = false;
        } else {
            // Create Mode (POST)
            const success = await createPatient(patientBody);
            if (success) {
                console.log("Patient created on API");
            } else {
                // Local state create fallback
                const nextId = patients.length > 0 ? Math.max(...patients.map(p => p.idPaciente)) + 1 : 1;
                patients.push({ idPaciente: nextId, ...patientBody });
            }
            // Select the newly created patient
            const latest = patients[patients.length - 1];
            if (latest) {
                selectedPatientId = latest.idPaciente;
            }
            isCreateMode = false;
        }

        await loadData();
        renderPatientList();
        renderDetailPane();
    });
}

// Initializing Controller
async function init() {
    console.log("Initializing Patients Controller...");
    await loadData();
    setupEventListeners();
    renderPatientList();
    renderDetailPane();
}

document.addEventListener('DOMContentLoaded', init);
