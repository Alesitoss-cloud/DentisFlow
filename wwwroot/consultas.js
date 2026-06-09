/**
 * DentisFlow Dashboard - Consultas
 */

const API_BASE = '/api';

// Fallback Mock Data
const MOCK_CONSULTAS = [
    { idConsulta: 1, idCita: 1, fechaConsulta: "2026-06-09T09:00:00", motivo: "Limpieza rutinaria", diagnostico: "Sano, leve sarro", tratamiento: "Limpieza Dental Completa", totalConsulta: 500 },
    { idConsulta: 2, idCita: 2, fechaConsulta: "2026-06-09T10:00:00", motivo: "Dolor muela", diagnostico: "Caries grado 2", tratamiento: "Empaste de resina", totalConsulta: 850 }
];

let consultas = [];
let citas = [];
let pacientes = [];
let editingConsultaId = null; // Track if we are editing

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

function toISODate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

async function loadData() {
    const apiConsultas = await fetchFromAPI('/Consulta');
    const apiCitas = await fetchFromAPI('/Cita');
    const apiPacientes = await fetchFromAPI('/Paciente');

    consultas = (apiConsultas && apiConsultas.length > 0) ? apiConsultas : MOCK_CONSULTAS;
    citas = (apiCitas && apiCitas.length > 0) ? apiCitas : [];
    pacientes = (apiPacientes && apiPacientes.length > 0) ? apiPacientes : [];
}

function renderConsultas() {
    const listEl = document.getElementById('consultas-list');
    if (!listEl) return;

    if (consultas.length === 0) {
        listEl.innerHTML = `<div style="padding: 20px;">No hay consultas registradas.</div>`;
        return;
    }

    // Sort descending by ID or Date
    const sorted = [...consultas].sort((a, b) => b.idConsulta - a.idConsulta);

    listEl.innerHTML = sorted.map(c => {
        const dateStr = c.fechaConsulta ? c.fechaConsulta.split('T')[0] : 'Sin fecha';
        
        return `
            <div class="consulta-card">
                <div class="consulta-header">
                    <div class="consulta-fecha">${dateStr}</div>
                    <div class="consulta-total">$${parseFloat(c.totalConsulta).toFixed(2)}</div>
                </div>
                <div class="consulta-item">
                    <strong>Motivo:</strong>
                    <span>${c.motivo || 'N/A'}</span>
                </div>
                <div class="consulta-item">
                    <strong>Diagnóstico:</strong>
                    <span>${c.diagnostico || 'N/A'}</span>
                </div>
                <div class="consulta-item">
                    <strong>Tratamiento:</strong>
                    <span>${c.tratamiento || 'N/A'}</span>
                </div>
                <div class="consulta-item" style="margin-top: auto; border-top: 1px dashed var(--border-color); padding-top: 5px;">
                    <strong>ID Cita Asociada:</strong>
                    <span>#${c.idCita}</span>
                </div>
                <div style="display: flex; gap: 10px; margin-top: 10px;">
                    <button class="btn-edit-consulta" data-id="${c.idConsulta}" style="flex: 1; padding: 6px; background: var(--bg-page); border: 1px solid var(--border-color); cursor: pointer;">Editar</button>
                    <button class="btn-delete-consulta" data-id="${c.idConsulta}" style="flex: 1; padding: 6px; background: #e09b9b; color: #fff; border: none; cursor: pointer;">Eliminar</button>
                </div>
            </div>
        `;
    }).join('');

    // Attach Edit and Delete listeners
    document.querySelectorAll('.btn-edit-consulta').forEach(btn => {
        btn.addEventListener('click', (e) => openModalForEdit(parseInt(e.target.getAttribute('data-id'))));
    });
    document.querySelectorAll('.btn-delete-consulta').forEach(btn => {
        btn.addEventListener('click', (e) => deleteConsulta(parseInt(e.target.getAttribute('data-id'))));
    });
}

// Function to handle opening the modal for Editing vs Creating
function openModalForEdit(id) {
    editingConsultaId = id;
    const cons = consultas.find(c => c.idConsulta === id);
    if (!cons) return;

    populateCitasDropdown();
    document.getElementById('cons-cita').value = cons.idCita;
    document.getElementById('cons-fecha').value = cons.fechaConsulta ? cons.fechaConsulta.split('T')[0] : '';
    document.getElementById('cons-motivo').value = cons.motivo || '';
    document.getElementById('cons-diagnostico').value = cons.diagnostico || '';
    document.getElementById('cons-tratamiento').value = cons.tratamiento || '';
    document.getElementById('cons-total').value = cons.totalConsulta || '';
    
    document.querySelector('#consulta-modal h2').textContent = "Editar Consulta";
    document.getElementById('consulta-modal').classList.add('show');
}

function populateCitasDropdown() {
    const selectCita = document.getElementById('cons-cita');
    selectCita.innerHTML = citas.map(c => {
        const f = c.fecha ? c.fecha.split('T')[0] : '';
        const pat = pacientes.find(p => p.idPaciente === c.idPaciente);
        const name = pat ? `${pat.nombre} ${pat.apellidoP}` : 'Paciente Desconocido';
        return `<option value="${c.idCita}">Cita #${c.idCita} - ${name} - ${f} (${c.estado})</option>`;
    }).join('');
}

async function deleteConsulta(id) {
    if (!confirm("¿Seguro que deseas eliminar esta consulta?")) return;
    
    try {
        const response = await fetch(`${API_BASE}/Consulta/${id}`, { method: 'DELETE' });
        if (response.ok) {
            console.log("Consulta deleted");
        } else {
            consultas = consultas.filter(c => c.idConsulta !== id);
        }
    } catch (err) {
        consultas = consultas.filter(c => c.idConsulta !== id);
    }
    
    await loadData();
    renderConsultas();
}

function setupEventListeners() {
    const btnNew = document.getElementById('btn-nueva-consulta');
    const modal = document.getElementById('consulta-modal');
    const btnClose = document.getElementById('btn-close-consulta-modal');
    const btnCancel = document.getElementById('btn-cancel-consulta-form');
    const form = document.getElementById('consulta-form');

    if (btnNew) {
        btnNew.addEventListener('click', () => {
            editingConsultaId = null;
            document.querySelector('#consulta-modal h2').textContent = "Registrar Consulta";
            populateCitasDropdown();
            document.getElementById('consulta-form').reset();
            document.getElementById('cons-fecha').value = toISODate(new Date());
            modal.classList.add('show');
        });
    }

    const closeModal = () => modal.classList.remove('show');
    if (btnClose) btnClose.addEventListener('click', closeModal);
    if (btnCancel) btnCancel.addEventListener('click', closeModal);

    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const consultaData = {
                idCita: parseInt(document.getElementById('cons-cita').value),
                fechaConsulta: `${document.getElementById('cons-fecha').value}T00:00:00`,
                motivo: document.getElementById('cons-motivo').value,
                diagnostico: document.getElementById('cons-diagnostico').value,
                tratamiento: document.getElementById('cons-tratamiento').value,
                totalConsulta: parseFloat(document.getElementById('cons-total').value)
            };

            if (editingConsultaId) {
                // Update existing
                consultaData.idConsulta = editingConsultaId;
                try {
                    await fetch(`${API_BASE}/Consulta/${editingConsultaId}`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(consultaData)
                    });
                } catch (err) {
                    const idx = consultas.findIndex(c => c.idConsulta === editingConsultaId);
                    if (idx > -1) consultas[idx] = consultaData;
                }
            } else {
                // Create new
                const success = await postToAPI('/Consulta', consultaData);
                if (!success) {
                    const nextId = consultas.length > 0 ? Math.max(...consultas.map(c => c.idConsulta)) + 1 : 1;
                    consultas.push({ idConsulta: nextId, ...consultaData });
                }
            }

            await loadData();
            renderConsultas();
            closeModal();
        });
    }
}

async function init() {
    await loadData();
    renderConsultas();
    setupEventListeners();
}

document.addEventListener('DOMContentLoaded', init);
