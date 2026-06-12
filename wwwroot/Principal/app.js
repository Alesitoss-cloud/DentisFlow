/**
 * DentisFlow Dashboard - API Integration & Interactions
 */

// API Configuration
const API_BASE = 'https://localhost:7125/api';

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
    // Today (Jun 9, 2026) - 6 appointments
    { idCita: 1, idDoctor: 1, idPaciente: 1, fecha: "2026-06-09T00:00:00", hora: "09:00:00", estado: "Programada" },
    { idCita: 2, idDoctor: 1, idPaciente: 1, fecha: "2026-06-09T00:00:00", hora: "10:00:00", estado: "Programada" },
    { idCita: 3, idDoctor: 1, idPaciente: 1, fecha: "2026-06-09T00:00:00", hora: "11:00:00", estado: "Programada" },
    { idCita: 4, idDoctor: 1, idPaciente: 1, fecha: "2026-06-09T00:00:00", hora: "12:00:00", estado: "Programada" },
    { idCita: 5, idDoctor: 1, idPaciente: 1, fecha: "2026-06-09T00:00:00", hora: "14:00:00", estado: "Programada" },
    { idCita: 6, idDoctor: 1, idPaciente: 1, fecha: "2026-06-09T00:00:00", hora: "15:00:00", estado: "Programada" },

    // Other June dates
    { idCita: 7,  idDoctor: 1, idPaciente: 1, fecha: "2026-06-02T00:00:00", hora: "10:00:00", estado: "Confirmada" },
    { idCita: 8,  idDoctor: 1, idPaciente: 1, fecha: "2026-06-05T00:00:00", hora: "11:00:00", estado: "Programada" },
    { idCita: 9,  idDoctor: 1, idPaciente: 1, fecha: "2026-06-12T00:00:00", hora: "09:00:00", estado: "Confirmada" },
    { idCita: 10, idDoctor: 1, idPaciente: 1, fecha: "2026-06-16T00:00:00", hora: "10:00:00", estado: "Programada" },
    { idCita: 11, idDoctor: 1, idPaciente: 1, fecha: "2026-06-23T00:00:00", hora: "15:00:00", estado: "Completada" },
    { idCita: 12, idDoctor: 1, idPaciente: 1, fecha: "2026-06-30T00:00:00", hora: "16:00:00", estado: "Completada" }
];

// App State
let doctors = [];
let patients = [];
let appointments = [];
let consultations = [];
let selectedDate = new Date(2026, 5, 9); // Start on Jun 9, 2026 (today)
let editingAppointmentId = null;
let pacienteSelectInstance = null; // Instance for TomSelect

// Helper: Fetch API with fallback
async function fetchFromAPI(endpoint) {
    try {
        // If running from file:// and trying to hit /api, it will fail.
        if (window.location.protocol === 'file:' && API_BASE.startsWith('/')) {
            console.warn(`Cannot fetch ${endpoint} from file:// protocol using relative URL. Make sure to run a local server or configure full API_BASE url.`);
            return null;
        }
        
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

// Helper: PUT to API
async function updateAppointment(id, data) {
    try {
        const response = await fetch(`${API_BASE}/Cita/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        return response.ok;
    } catch (error) {
        console.error(`Error updating appointment ${id}:`, error);
        return false;
    }
}

// Helper: DELETE on API
async function deleteAppointment(id) {
    try {
        const response = await fetch(`${API_BASE}/Cita/${id}`, {
            method: 'DELETE'
        });
        return response.ok;
    } catch (error) {
        console.error(`Error deleting appointment ${id}:`, error);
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

// Get JS Date for a given absolute cell index (0-based), accounting for starting offset
// year and month are 0-indexed JS month
function getDateForCellIndex(year, month, offset, cellIndex) {
    const day = cellIndex - offset + 1;
    return new Date(year, month, day);
}

// Initialize the Application
async function init() {
    console.log("Initializing DentisFlow Dashboard...");
    await loadData();
    setupEventListeners();
    renderAll();
    startClock(); // Start live clock
}

// Fetch all database records or populate mock states
async function loadData() {
    const apiDoctors = await fetchFromAPI('/Doctor');
    const apiPatients = await fetchFromAPI('/Paciente');
    const apiAppointments = await fetchFromAPI('/Cita');
    const apiConsultations = await fetchFromAPI('/Consulta');

    const apiSucceeded = (apiDoctors && apiDoctors.length > 0) || 
                           (apiPatients && apiPatients.length > 0) || 
                           (apiAppointments && apiAppointments.length > 0);

    if (apiSucceeded) {
        doctors = apiDoctors || [];
        patients = apiPatients || [];
        appointments = apiAppointments || [];
        consultations = apiConsultations || [];
        
        // Use real date today if API succeeded and we haven't selected a custom date
        if (!window.hasSelectedCustomDate) {
            selectedDate = new Date();
        }
    } else {
        doctors = MOCK_DOCTORS;
        patients = MOCK_PATIENTS;
        appointments = MOCK_APPOINTMENTS;
        consultations = MOCK_CONSULTAS;
    }
    
    // Sync UI elements (e.g. Dr. name in header)
    if (doctors.length > 0) {
        const docNameEl = document.querySelector('.welcome-text');
        if (docNameEl) {
            docNameEl.textContent = `Buenos días, Dr. ${doctors[0].nombre || 'Carlos'}.`;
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
            // Check if selectedDate is in the past
            const checkDate = new Date(selectedDate);
            checkDate.setHours(0, 0, 0, 0);

            const isMockData = (doctors === MOCK_DOCTORS);
            const today = isMockData ? new Date(2026, 5, 9) : new Date();
            today.setHours(0, 0, 0, 0);

            if (checkDate < today) {
                alert("No se pueden programar citas en días pasados.");
                return;
            }

            editingAppointmentId = null;
            // Restore modal title
            const modalTitle = document.querySelector('#appointment-modal .modal-header h2');
            if (modalTitle) modalTitle.textContent = "Nueva Cita";
            
            populateFormDropdowns();
            
            if (pacienteSelectInstance) {
                pacienteSelectInstance.clear();
            }
            
            // Default date field to currently selected date
            document.getElementById('form-fecha').value = toISODate(selectedDate);
            document.getElementById('form-hora').value = "09:00";
            document.getElementById('form-estado').value = "Programada";
            appModal.classList.add('show');
        });
    }

    const closeAppModal = () => appModal.classList.remove('show');
    if (btnCloseAppModal) btnCloseAppModal.addEventListener('click', closeAppModal);
    if (btnCancelAppForm) btnCancelAppForm.addEventListener('click', closeAppModal);

    // Date input change validation
    const dateInput = document.getElementById('form-fecha');
    if (dateInput) {
        dateInput.addEventListener('change', () => {
            const val = dateInput.value;
            if (val) {
                const parts = val.split('-');
                const selDate = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
                selDate.setHours(0, 0, 0, 0);
                
                const isMockData = (doctors === MOCK_DOCTORS);
                const today = isMockData ? new Date(2026, 5, 9) : new Date();
                today.setHours(0, 0, 0, 0);
                
                if (selDate < today) {
                    alert("Atención: Has seleccionado una fecha pasada. No podrás guardar esta cita.");
                }
            }
        });
    }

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

            // Validation: Prevent past date appointments
            const parts = fechaVal.split('-');
            const selectedDateVal = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
            selectedDateVal.setHours(0, 0, 0, 0);

            const isMockData = (doctors === MOCK_DOCTORS);
            const todayDate = isMockData ? new Date(2026, 5, 9) : new Date();
            todayDate.setHours(0, 0, 0, 0);

            if (selectedDateVal < todayDate) {
                alert("No se puede registrar una cita en una fecha pasada.");
                return;
            }

            const newApp = {
                idDoctor: doctorId,
                idPaciente: pacienteId,
                fecha: `${fechaVal}T00:00:00`,
                hora: `${horaVal}:00`,
                estado: estadoVal
            };

            if (editingAppointmentId !== null) {
                // Edit Mode
                const success = await updateAppointment(editingAppointmentId, newApp);
                if (success) {
                    console.log("Appointment updated on API");
                } else {
                    const idx = appointments.findIndex(a => a.idCita === editingAppointmentId);
                    if (idx !== -1) {
                        appointments[idx] = { idCita: editingAppointmentId, ...newApp };
                    }
                }
                editingAppointmentId = null;
            } else {
                // Create Mode
                const success = await postToAPI('/Cita', newApp);
                if (success) {
                    console.log("Appointment created successfully on API");
                } else {
                    // If api call fails, push to local state
                    const nextId = appointments.length > 0 ? Math.max(...appointments.map(a => a.idCita)) + 1 : 1;
                    appointments.push({ idCita: nextId, ...newApp });
                }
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
                if (pacienteSelectInstance) {
                    pacienteSelectInstance.setValue(latestPatient.idPaciente);
                } else {
                    document.getElementById('form-paciente').value = latestPatient.idPaciente;
                }
            }
            closePatModal();
        });
    }

    // Month Selector Trigger & Dropdown Menu Logic
    const btnSelectMonth = document.getElementById('btn-select-month');
    const monthDropdownMenu = document.getElementById('month-dropdown-menu');
    if (btnSelectMonth && monthDropdownMenu) {
        btnSelectMonth.addEventListener('click', (e) => {
            e.stopPropagation();
            monthDropdownMenu.classList.toggle('show');
            const chevron = btnSelectMonth.querySelector('.icon-chevron');
            if (chevron) {
                chevron.style.transform = monthDropdownMenu.classList.contains('show') ? 'rotate(180deg)' : 'rotate(0deg)';
            }
        });

        document.addEventListener('click', () => {
            monthDropdownMenu.classList.remove('show');
            const chevron = btnSelectMonth.querySelector('.icon-chevron');
            if (chevron) {
                chevron.style.transform = 'rotate(0deg)';
            }
        });

        const monthOptions = monthDropdownMenu.querySelectorAll('.month-option');
        monthOptions.forEach(opt => {
            opt.addEventListener('click', (e) => {
                const targetMonth = parseInt(opt.getAttribute('data-month'));
                const currentDay = selectedDate.getDate();
                const currentYear = selectedDate.getFullYear();
                
                const maxDays = new Date(currentYear, targetMonth + 1, 0).getDate();
                const safeDay = Math.min(currentDay, maxDays);
                
                selectedDate = new Date(currentYear, targetMonth, safeDay);
                window.hasSelectedCustomDate = true;
                
                renderAll();
            });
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
        if (pacienteSelectInstance) {
            pacienteSelectInstance.destroy();
            pacienteSelectInstance = null;
        }

        patSelect.innerHTML = '<option value="">Buscar paciente...</option>' + patients.map(p => 
            `<option value="${p.idPaciente}">${p.nombre} ${p.apellidoP} ${p.apellidoM || ''}</option>`
        ).join('');

        if (typeof TomSelect !== 'undefined') {
            pacienteSelectInstance = new TomSelect('#form-paciente', {
                create: false,
                sortField: { field: "text", direction: "asc" }
            });
        }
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
    const months = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    const monthName = months[selectedDate.getMonth()];
    const dayStr = String(selectedDate.getDate()).padStart(2, '0');

    // Left display (day number + month)
    const dayNumEl = document.querySelector('.day-num');
    const monthNameEl = document.querySelector('.month-name');
    if (dayNumEl) dayNumEl.textContent = dayStr;
    if (monthNameEl) monthNameEl.textContent = monthName;

    // Sync selected month dropdown text
    const selectedMonthTextEl = document.getElementById('selected-month-text');
    if (selectedMonthTextEl) {
        selectedMonthTextEl.textContent = monthName;
    }

    // Timeline Title: say "Hoy" only if selected date is today
    const isMockData = (doctors === MOCK_DOCTORS);
    const todayDate = isMockData ? new Date(2026, 5, 9) : new Date();
    const todayStr = toISODate(todayDate);
    const selectedStr = toISODate(selectedDate);
    const isToday = todayStr === selectedStr;

    const sectionTitleEl = document.querySelector('.section-title');
    if (sectionTitleEl) {
        sectionTitleEl.textContent = isToday
            ? `Pacientes: Hoy ${dayStr} ${monthName}`
            : `Pacientes: ${dayStr} ${monthName}`;
    }
}

// Live Clock — updates the time display every second
function updateClock() {
    const now = new Date();
    let hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'pm' : 'am';
    hours = hours % 12 || 12; // Convert to 12h format
    const timeStr = `${String(hours).padStart(2, '0')}:${minutes} ${ampm}`;

    const timeEl = document.querySelector('.time-text');
    if (timeEl) timeEl.textContent = timeStr;
}

function startClock() {
    updateClock(); // Run immediately
    setInterval(updateClock, 1000); // Update every second
}

// Render Calendar Grid Dynamically
function renderCalendar() {
    const gridContainer = document.querySelector('.calendar-grid-container');
    if (!gridContainer) return;

    // Force 7-column grid always (overrides any cached CSS)
    gridContainer.style.gridTemplateColumns = 'repeat(7, 1fr)';

    // Use the month/year of selectedDate
    const year = selectedDate.getFullYear();
    const month = selectedDate.getMonth();

    // Days in this month
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // What weekday does the 1st fall on? (0=Sun, 1=Mon ... 6=Sat)
    // We use Mon-Sun layout: Mon=0, Tue=1, ..., Sun=6
    const rawStart = new Date(year, month, 1).getDay(); // JS: 0=Sun
    const startOffset = (rawStart === 0) ? 6 : rawStart - 1; // convert to Mon-based

    // Total cells needed (offset + days in month, rounded up to multiple of 7)
    const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;

    // Header cells (Lun - Dom / Don)
    const headers = ['Lun', 'Mar', 'Mier', 'Jue', 'Vie', 'Sab', 'Don'];
    let html = headers.map(h => `<div class="calendar-header-cell">${h}</div>`).join('');

    for (let i = 0; i < totalCells; i++) {
        // Empty cells before day 1
        if (i < startOffset) {
            html += `<div class="calendar-cell cell-empty"></div>`;
            continue;
        }

        const dayNum = i - startOffset + 1;

        // Empty cells after last day
        if (dayNum > daysInMonth) {
            html += `<div class="calendar-cell cell-empty"></div>`;
            continue;
        }

        const cellDate = new Date(year, month, dayNum);

        // Check for appointments on this date
        const dateApps = appointments.filter(app => datesMatch(app.fecha, cellDate));
        const hasApps = dateApps.length > 0;

        // Style rules
        let cellClass = 'cell-gray';
        let isToday = false;

        // Highlight Today dynamically
        const isMockData = (doctors === MOCK_DOCTORS);
        const todayDate = isMockData ? new Date(2026, 5, 9) : new Date();
        const todayStr = toISODate(todayDate);
        if (toISODate(cellDate) === todayStr) {
            isToday = true;
        }

        // Assign status-based colors
        if (hasApps) {
            const count = dateApps.length;
            if (count < 10) {
                cellClass = 'cell-blue';
            } else if (count >= 10 && count < 30) {
                cellClass = 'cell-yellow';
            } else {
                cellClass = 'cell-red';
            }
        }

        // Check if cell corresponds to currently selected date
        const isSelected = (
            cellDate.getFullYear() === selectedDate.getFullYear() &&
            cellDate.getMonth() === selectedDate.getMonth() &&
            cellDate.getDate() === selectedDate.getDate()
        );
        const selectedClass = isSelected ? 'cell-selected' : '';

        // Render Cell content
        const dataAttrs = `data-year="${cellDate.getFullYear()}" data-month="${cellDate.getMonth()}" data-day="${cellDate.getDate()}"`;

        if (isToday) {
            html += `
                <div class="calendar-cell ${cellClass} cell-highlight-today ${selectedClass}" ${dataAttrs}>
                    <span class="today-bubble">${dayNum}</span>
                </div>
            `;
        } else {
            html += `
                <div class="calendar-cell ${cellClass} ${selectedClass}" ${dataAttrs}>
                    ${dayNum}
                </div>
            `;
        }
    }

    gridContainer.innerHTML = html;

    // Add click events to cells — use local date attributes to avoid UTC timezone shift
    const cells = gridContainer.querySelectorAll('.calendar-cell:not(.cell-empty)');
    cells.forEach(cell => {
        cell.addEventListener('click', () => {
            const y = parseInt(cell.getAttribute('data-year'));
            const m = parseInt(cell.getAttribute('data-month'));
            const d = parseInt(cell.getAttribute('data-day'));
            selectedDate = new Date(y, m, d); // Local date, no UTC shift
            window.hasSelectedCustomDate = true;
            renderAll();
        });
    });
}

// Render right timeline grid based on selected date
function renderTimeline() {
    const timelineGrid = document.querySelector('.timeline-grid');
    if (!timelineGrid) return;

    const selectedStr = toISODate(selectedDate);
    console.log(`[Timeline] Selected date: ${selectedStr}`);

    // Filter appointments for the selected date
    const dayApps = appointments.filter(app => {
        const match = datesMatch(app.fecha, selectedDate);
        return match;
    });

    // Sort appointments by time
    dayApps.sort((a, b) => (a.hora || '').localeCompare(b.hora || ''));

    if (dayApps.length === 0) {
        timelineGrid.innerHTML = `
            <div class="time-cell" style="grid-column: span 2; background: transparent; color: var(--text-muted); font-size: 13px; text-align: center; border: none; z-index: 10;">
                No hay citas para esta fecha.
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

        // Format hour to HH:MM (with fallback if API doesn't return hora correctly)
        const horaStr = app.hora || "00:00:00";
        const timeParts = horaStr.split(':');
        const formattedHour = timeParts.length >= 2 ? `${timeParts[0]}:${timeParts[1]}` : horaStr;

        // Highlight first card by default or based on active index
        const isActive = index === 0 ? 'active' : '';

        let stateClass = '';
        if (app.estado === 'Programada') stateClass = 'state-programada';
        else if (app.estado === 'Confirmada') stateClass = 'state-confirmada';
        else if (app.estado === 'Completada') stateClass = 'state-completada';
        else if (app.estado === 'Cancelada') stateClass = 'state-cancelada';

        html += `
            <div class="time-cell">${formattedHour}</div>
            <div class="patient-card ${isActive}" data-id-cita="${app.idCita}">
                <div class="card-header-row">
                    <span class="card-turno">Turno: ${index + 1}MAT</span>
                    <div class="card-actions">
                        <button class="btn-card-edit" data-id-cita="${app.idCita}">Editar</button>
                        <button class="btn-card-delete" data-id-cita="${app.idCita}">Eliminar</button>
                    </div>
                </div>
                <div class="card-name">${patientName}</div>
                <div class="card-service ${stateClass}">${serviceName}</div>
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

    // Add click event to edit buttons
    const editBtns = timelineGrid.querySelectorAll('.btn-card-edit');
    editBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation(); // Prevent card active toggle
            const idCita = parseInt(btn.getAttribute('data-id-cita'));
            openEditAppointmentModal(idCita);
        });
    });

    // Add click event to delete buttons
    const deleteBtns = timelineGrid.querySelectorAll('.btn-card-delete');
    deleteBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation(); // Prevent card active toggle
            const idCita = parseInt(btn.getAttribute('data-id-cita'));
            handleDeleteAppointment(idCita);
        });
    });
}

// Edit Appointment Flow
function openEditAppointmentModal(idCita) {
    const app = appointments.find(a => a.idCita === idCita);
    if (!app) return;

    editingAppointmentId = idCita;
    populateFormDropdowns();

    // Set form fields
    const docSelect = document.getElementById('form-doctor');
    const patSelect = document.getElementById('form-paciente');
    const dateInput = document.getElementById('form-fecha');
    const timeInput = document.getElementById('form-hora');
    const statusSelect = document.getElementById('form-estado');

    if (docSelect) docSelect.value = app.idDoctor;
    if (pacienteSelectInstance) {
        pacienteSelectInstance.setValue(app.idPaciente);
    } else if (patSelect) {
        patSelect.value = app.idPaciente;
    }
    if (dateInput) dateInput.value = app.fecha.split('T')[0];
    
    if (timeInput) {
        const timeParts = (app.hora || '09:00:00').split(':');
        timeInput.value = timeParts.length >= 2 ? `${timeParts[0]}:${timeParts[1]}` : '09:00';
    }
    if (statusSelect) statusSelect.value = app.estado;

    // Change modal title to "Editar Cita"
    const modalTitle = document.querySelector('#appointment-modal .modal-header h2');
    if (modalTitle) modalTitle.textContent = "Editar Cita";

    const appModal = document.getElementById('appointment-modal');
    if (appModal) appModal.classList.add('show');
}

// Delete Appointment Flow
async function handleDeleteAppointment(idCita) {
    const app = appointments.find(a => a.idCita === idCita);
    if (!app) return;
    
    const patient = patients.find(p => p.idPaciente === app.idPaciente);
    const patientName = patient ? `${patient.nombre} ${patient.apellidoP}` : "este paciente";

    const confirmDel = confirm(`¿Está seguro de que desea eliminar la cita de ${patientName}?`);
    if (confirmDel) {
        const success = await deleteAppointment(idCita);
        if (success) {
            console.log("Appointment deleted on API");
        } else {
            // Local state delete fallback
            appointments = appointments.filter(a => a.idCita !== idCita);
        }
        await loadData();
        renderAll();
    }
}

// Run Initialization on Page Load
document.addEventListener('DOMContentLoaded', init);
