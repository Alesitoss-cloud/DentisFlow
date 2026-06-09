/**
 * DentisFlow Dashboard - API Integration & Interactions
 */

// API Configuration
const API_BASE = '/api';

// Fallback Mock Data (In case backend is not running/empty)
const MOCK_DOCTORS = [
    { idDoctor: 1, nombre: "Maria", apellidoP: "", apellidoM: "", correo: "maria@dentisflow.com", telefono: "6671234567" }
];

const MOCK_PATIENTS = [
    { idPaciente: 1, nombre: "Juliana Mary", apellidoP: "Gonzales", apellidoM: "Avila", telefono: "6679876543", correo: "juliana@mail.com", direccion: "Culiacán, Sin.", fechaNacimiento: "1995-04-12" }
];

const MOCK_CONSULTAS = [
    { idConsulta: 1, idCita: 1, fechaConsulta: "2026-02-04T09:00:00", motivo: "Limpieza", diagnostico: "Sano", tratamiento: "Limpieza Dental", totalConsulta: 500 }
];

const MOCK_APPOINTMENTS = [
    // Today (Feb 4, 2026) - 6 appointments matching original mockup
    { idCita: 1, idDoctor: 1, idPaciente: 1, fecha: "2026-02-04T00:00:00", hora: "09:00:00", estado: "Programada" },
    { idCita: 2, idDoctor: 1, idPaciente: 1, fecha: "2026-02-04T00:00:00", hora: "09:00:00", estado: "Programada" },
    { idCita: 3, idDoctor: 1, idPaciente: 1, fecha: "2026-02-04T00:00:00", hora: "09:00:00", estado: "Programada" },
    { idCita: 4, idDoctor: 1, idPaciente: 1, fecha: "2026-02-04T00:00:00", hora: "09:00:00", estado: "Programada" },
    { idCita: 5, idDoctor: 1, idPaciente: 1, fecha: "2026-02-04T00:00:00", hora: "09:00:00", estado: "Programada" },
    { idCita: 6, idDoctor: 1, idPaciente: 1, fecha: "2026-02-04T00:00:00", hora: "09:00:00", estado: "Programada" },
    
    // Future mock dates from calendar coloring
    { idCita: 7, idDoctor: 1, idPaciente: 1, fecha: "2026-02-09T00:00:00", hora: "10:00:00", estado: "Programada" },
    { idCita: 8, idDoctor: 1, idPaciente: 1, fecha: "2026-02-10T00:00:00", hora: "11:00:00", estado: "Confirmada" },
    { idCita: 9, idDoctor: 1, idPaciente: 1, fecha: "2026-02-12T00:00:00", hora: "12:00:00", estado: "Programada" },
    { idCita: 10, idDoctor: 1, idPaciente: 1, fecha: "2026-02-21T00:00:00", hora: "09:00:00", estado: "Confirmada" },
    { idCita: 11, idDoctor: 1, idPaciente: 1, fecha: "2026-02-28T00:00:00", hora: "15:00:00", estado: "Completada" },
    { idCita: 12, idDoctor: 1, idPaciente: 1, fecha: "2026-03-01T00:00:00", hora: "16:00:00", estado: "Completada" } // Feb 29 (day 29 rolls to Mar 1)
];

// App State
let doctors = [];
let patients = [];
let appointments = [];
let consultations = [];
let selectedDate = new Date(2026, 1, 4); // Start on Feb 4, 2026

// Helper: Fetch API with fallback
async function fetchFromAPI(endpoint) {
    try {
        const response = await fetch(`${API_BASE}${endpoint}`);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        return await response.json();
    } catch (error) {
        console.warn(`Failed to fetch from ${endpoint}, using mock fallback.`, error);
        return null;
    }
}

// Helper: Post to API
async function postToAPI(endpoint, data) {
    try {
        const response = await fetch(`${API_BASE}${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        return response.ok;
    } catch (error) {
        console.error(`Error posting to ${endpoint}:`, error);
        return false;
    }
}

// Convert JS Date to YYYY-MM-DD
function toISODate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

// Compare C# serialized Date with JS Date
function datesMatch(apiDateStr, jsDate) {
    if (!apiDateStr) return false;
    const apiDate = apiDateStr.split('T')[0];
    const jsDateStr = toISODate(jsDate);
    return apiDate === jsDateStr;
}

// Get JS Date object mapping for 8-column layout cells
function getDateForCell(row, col) {
    const day = row * 8 + col + 1;
    // Year 2026, Month 1 (February)
    return new Date(2026, 1, day);
}

// Initialize the Application
async function init() {
    console.log("Initializing DentisFlow Dashboard...");
    await loadData();
    setupEventListeners();
    renderAll();
}

// Fetch all database records or populate mock states
async function loadData() {
    const apiDoctors = await fetchFromAPI('/Doctor');
    const apiPatients = await fetchFromAPI('/Paciente');
    const apiAppointments = await fetchFromAPI('/Cita');
    const apiConsultations = await fetchFromAPI('/Consulta');

    // Load API data if available, otherwise fall back to mock data
    doctors = (apiDoctors && apiDoctors.length > 0) ? apiDoctors : MOCK_DOCTORS;
    patients = (apiPatients && apiPatients.length > 0) ? apiPatients : MOCK_PATIENTS;
    appointments = (apiAppointments && apiAppointments.length > 0) ? apiAppointments : MOCK_APPOINTMENTS;
    consultations = (apiConsultations && apiConsultations.length > 0) ? apiConsultations : MOCK_CONSULTAS;
    
    // Sync UI elements (e.g. Dr. name in header)
    if (doctors.length > 0) {
        const docNameEl = document.querySelector('.welcome-text');
        if (docNameEl) {
            docNameEl.textContent = `Buenos días, Dr. ${doctors[0].nombre}.`;
        }
    }
}

// Setup Event Handlers
function setupEventListeners() {
    // Show Appointment Modal
    const btnNewApp = document.getElementById('btn-nueva-cita');
    const appModal = document.getElementById('appointment-modal');
    const btnCloseAppModal = document.getElementById('btn-close-modal');
    const btnCancelAppForm = document.getElementById('btn-cancel-form');

    if (btnNewApp) {
        btnNewApp.addEventListener('click', () => {
            populateFormDropdowns();
            // Default date field to currently selected date
            document.getElementById('form-fecha').value = toISODate(selectedDate);
            document.getElementById('form-hora').value = "09:00";
            appModal.classList.add('show');
        });
    }

    const closeAppModal = () => appModal.classList.remove('show');
    if (btnCloseAppModal) btnCloseAppModal.addEventListener('click', closeAppModal);
    if (btnCancelAppForm) btnCancelAppForm.addEventListener('click', closeAppModal);

    // Show Patient Modal from Cita Modal
    const btnAddPatient = document.getElementById('btn-add-paciente');
    const patModal = document.getElementById('patient-modal');
    const btnClosePatModal = document.getElementById('btn-close-patient-modal');
    const btnCancelPatForm = document.getElementById('btn-cancel-patient-form');

    if (btnAddPatient) {
        btnAddPatient.addEventListener('click', () => {
            patModal.classList.add('show');
        });
    }

    const closePatModal = () => patModal.classList.remove('show');
    if (btnClosePatModal) btnClosePatModal.addEventListener('click', closePatModal);
    if (btnCancelPatForm) btnCancelPatForm.addEventListener('click', closePatModal);

    // Save Appointment Form
    const appForm = document.getElementById('appointment-form');
    if (appForm) {
        appForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const doctorId = parseInt(document.getElementById('form-doctor').value);
            const pacienteId = parseInt(document.getElementById('form-paciente').value);
            const fechaVal = document.getElementById('form-fecha').value;
            const horaVal = document.getElementById('form-hora').value;
            const estadoVal = document.getElementById('form-estado').value;

            const newApp = {
                idDoctor: doctorId,
                idPaciente: pacienteId,
                fecha: `${fechaVal}T00:00:00`,
                hora: `${horaVal}:00`,
                estado: estadoVal
            };

            const success = await postToAPI('/Cita', newApp);
            if (success) {
                console.log("Appointment created successfully on API");
            } else {
                // If api call fails, push to local state
                const nextId = appointments.length > 0 ? Math.max(...appointments.map(a => a.idCita)) + 1 : 1;
                appointments.push({ idCita: nextId, ...newApp });
            }
            
            // Reload and Render
            await loadData();
            renderAll();
            closeAppModal();
        });
    }

    // Save Patient Form
    const patForm = document.getElementById('patient-form');
    if (patForm) {
        patForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const nombre = document.getElementById('pat-nombre').value;
            const apellidoP = document.getElementById('pat-apellidoP').value;
            const apellidoM = document.getElementById('pat-apellidoM').value;
            const telefono = document.getElementById('pat-telefono').value;
            const correo = document.getElementById('pat-correo').value;
            const direccion = document.getElementById('pat-direccion').value;
            const nacimiento = document.getElementById('pat-nacimiento').value;

            const newPat = {
                nombre,
                apellidoP,
                apellidoM,
                telefono,
                direccion,
                correo,
                fechaNacimiento: `${nacimiento}T00:00:00`
            };

            const success = await postToAPI('/Paciente', newPat);
            if (success) {
                console.log("Patient created successfully on API");
            } else {
                const nextId = patients.length > 0 ? Math.max(...patients.map(p => p.idPaciente)) + 1 : 1;
                patients.push({ idPaciente: nextId, ...newPat });
            }

            await loadData();
            populateFormDropdowns();
            // Automatically select the newly registered patient
            const latestPatient = patients[patients.length - 1];
            if (latestPatient) {
                document.getElementById('form-paciente').value = latestPatient.idPaciente;
            }
            closePatModal();
        });
    }

    // Month Selector Trigger
    const btnSelectMonth = document.getElementById('btn-select-month');
    if (btnSelectMonth) {
        btnSelectMonth.addEventListener('click', () => {
            alert("El calendario está filtrado en Febrero 2026.");
        });
    }
}

// Populate modal select elements with doctors and patients
function populateFormDropdowns() {
    const docSelect = document.getElementById('form-doctor');
    const patSelect = document.getElementById('form-paciente');

    if (docSelect) {
        docSelect.innerHTML = doctors.map(d => 
            `<option value="${d.idDoctor}">Dr. ${d.nombre} ${d.apellidoP}</option>`
        ).join('');
    }

    if (patSelect) {
        patSelect.innerHTML = patients.map(p => 
            `<option value="${p.idPaciente}">${p.nombre} ${p.apellidoP} ${p.apellidoM}</option>`
        ).join('');
    }
}

// Main Render Function
function renderAll() {
    renderCalendar();
    renderTimeline();
    updateDateDisplay();
}

// Update Header Date Labels
function updateDateDisplay() {
    // Format Month
    const months = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    const monthName = months[selectedDate.getMonth()];
    const dayStr = String(selectedDate.getDate()).padStart(2, '0');
    
    // Left display
    const dayNumEl = document.querySelector('.day-num');
    const monthNameEl = document.querySelector('.month-name');
    if (dayNumEl) dayNumEl.textContent = dayStr;
    if (monthNameEl) monthNameEl.textContent = monthName;

    // Timeline Title display
    const sectionTitleEl = document.querySelector('.section-title');
    if (sectionTitleEl) {
        sectionTitleEl.textContent = `Pacientes: Hoy ${dayStr} ${monthName}`;
    }
}

// Render Calendar Grid Dynamically
function renderCalendar() {
    const gridContainer = document.querySelector('.calendar-grid-container');
    if (!gridContainer) return;

    // Header cells (Lun - Dom)
    const headers = ['Lun', 'Mar', 'Mier', 'Jue', 'Vie', 'Jue', 'Sab', 'Dom'];
    let html = headers.map(h => `<div class="calendar-header-cell">${h}</div>`).join('');

    // Generate cells for 4 rows x 8 columns (32 total cells)
    for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 8; col++) {
            const cellIndex = row * 8 + col;
            
            // Limit to 30 days like mock (Feb 29 and Feb 30 roll to March in code, but we display empty cells on the last two indices)
            if (cellIndex >= 30) {
                html += `<div class="calendar-cell cell-empty"></div>`;
                continue;
            }

            const cellDate = getDateForCell(row, col);
            const dayNum = cellDate.getDate();
            
            // Check for appointments on this date
            const dateApps = appointments.filter(app => datesMatch(app.fecha, cellDate));
            const hasApps = dateApps.length > 0;
            
            // Style rules matching mockup
            let cellClass = 'cell-gray';
            let isToday = false;

            // Highlight Today (Feb 4, 2026 in design)
            if (datesMatch("2026-02-04T00:00:00", cellDate)) {
                isToday = true;
            }

            // Assign status-based colors
            if (hasApps && !isToday) {
                const completed = dateApps.some(a => a.estado === 'Completada');
                const confirmed = dateApps.some(a => a.estado === 'Confirmada');
                
                if (completed) {
                    cellClass = 'cell-pink';
                } else if (confirmed) {
                    cellClass = 'cell-teal';
                } else {
                    cellClass = 'cell-muted-teal'; // Default Programada
                }
            }

            // Check if cell corresponds to currently selected date
            const isSelected = datesMatch(toISODate(selectedDate), cellDate);
            const selectedStyle = isSelected ? 'style="border: 2px solid var(--color-active-blue); transform: scale(1.04); z-index: 5;"' : '';

            // Render Cell content
            if (isToday) {
                html += `
                    <div class="calendar-cell ${cellClass} cell-highlight-today" data-date="${cellDate.toISOString()}" ${selectedStyle}>
                        <span class="today-bubble">${dayNum}</span>
                    </div>
                `;
            } else {
                html += `
                    <div class="calendar-cell ${cellClass}" data-date="${cellDate.toISOString()}" ${selectedStyle}>
                        ${dayNum}
                    </div>
                `;
            }
        }
    }

    gridContainer.innerHTML = html;

    // Add click events to cells
    const cells = gridContainer.querySelectorAll('.calendar-cell:not(.cell-empty)');
    cells.forEach(cell => {
        cell.addEventListener('click', () => {
            const dateStr = cell.getAttribute('data-date');
            selectedDate = new Date(dateStr);
            renderAll();
        });
    });
}

// Render right timeline grid based on selected date
function renderTimeline() {
    const timelineGrid = document.querySelector('.timeline-grid');
    if (!timelineGrid) return;

    // Filter appointments for the selected date
    const dayApps = appointments.filter(app => datesMatch(app.fecha, selectedDate));
    
    // Sort appointments by time
    dayApps.sort((a, b) => a.hora.localeCompare(b.hora));

    if (dayApps.length === 0) {
        timelineGrid.innerHTML = `
            <div class="time-cell" style="grid-column: span 2; background: transparent; color: var(--text-muted); font-size: 13px;">
                No hay citas programadas para esta fecha.
            </div>
        `;
        return;
    }

    let html = '';
    dayApps.forEach((app, index) => {
        // Find patient name
        const patient = patients.find(p => p.idPaciente === app.idPaciente);
        const patientName = patient 
            ? `${patient.nombre} ${patient.apellidoP} ${patient.apellidoM}`.trim()
            : "Paciente Desconocido";

        // Find service from consultations table
        const consulta = consultations.find(c => c.idCita === app.idCita);
        const serviceName = consulta ? consulta.tratamiento : `Consulta (${app.estado})`;

        // Format hour to HH:MM
        const timeParts = app.hora.split(':');
        const formattedHour = `${timeParts[0]}:${timeParts[1]}`;

        // Highlight first card by default or based on active index
        const isActive = index === 0 ? 'active' : '';

        html += `
            <div class="time-cell">${formattedHour}</div>
            <div class="patient-card ${isActive}" data-id-cita="${app.idCita}">
                <div class="card-turno">Turno: ${index + 1}MAT</div>
                <div class="card-name">${patientName}</div>
                <div class="card-service">${serviceName}</div>
            </div>
        `;
    });

    timelineGrid.innerHTML = html;

    // Add click toggles to make patient cards active
    const cards = timelineGrid.querySelectorAll('.patient-card');
    cards.forEach(card => {
        card.addEventListener('click', () => {
            cards.forEach(c => c.classList.remove('active'));
            card.classList.add('active');
        });
    });
}

// Run Initialization on Page Load
document.addEventListener('DOMContentLoaded', init);
