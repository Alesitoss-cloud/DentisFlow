/**
 * DentisFlow Dashboard - Pagos
 */

const API_BASE = '/api';

// Fallback Mock Data for TipoPago since we didn't build its full CRUD yet
const TIPOS_PAGO_MOCK = [
    { idTipoPago: 1, descripcion: "Efectivo" },
    { idTipoPago: 2, descripcion: "Tarjeta de Crédito/Débito" },
    { idTipoPago: 3, descripcion: "Transferencia" }
];

let pagos = [];
let consultas = [];
let tiposPago = [];
let citas = [];
let pacientes = [];
let editingPagoId = null;

let searchText = '';
let searchDate = '';

// Sync global selected month
let savedMonth = localStorage.getItem('dentis_month');
let savedYear = localStorage.getItem('dentis_year');
let currentMonthIndex = savedMonth !== null ? parseInt(savedMonth) : new Date().getMonth();
let currentYear = savedYear !== null ? parseInt(savedYear) : new Date().getFullYear();

const months = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

async function fetchFromAPI(endpoint) {
    try {
        const response = await fetch(`${API_BASE}${endpoint}`);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        return await response.json();
    } catch (error) {
        console.warn(`Failed to fetch from ${endpoint}.`, error);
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
    const apiPagos = await fetchFromAPI('/Pago');
    const apiConsultas = await fetchFromAPI('/Consulta');
    const apiCitas = await fetchFromAPI('/Cita');
    const apiPacientes = await fetchFromAPI('/Paciente');
    
    // We try to fetch TipoPago if the user built the API, otherwise fallback to our mock
    const apiTipos = await fetchFromAPI('/TipoPago');

    pagos = (apiPagos && apiPagos.length > 0) ? apiPagos : [];
    consultas = (apiConsultas && apiConsultas.length > 0) ? apiConsultas : [];
    citas = (apiCitas && apiCitas.length > 0) ? apiCitas : [];
    pacientes = (apiPacientes && apiPacientes.length > 0) ? apiPacientes : [];
    tiposPago = (apiTipos && apiTipos.length > 0) ? apiTipos : TIPOS_PAGO_MOCK;
}

function renderPagos() {
    const listEl = document.getElementById('pagos-list');
    if (!listEl) return;
    
    // Update button text
    const monthBtnText = document.getElementById('month-btn-text');
    if (monthBtnText) monthBtnText.textContent = months[currentMonthIndex];

    // Filter by selected month/year AND Search Text/Date
    const filteredPagos = pagos.filter(p => {
        if (!p.fechaPago) return false;
        
        // Match Date
        const d = new Date(p.fechaPago);
        const matchesMonth = (d.getMonth() === currentMonthIndex && d.getFullYear() === currentYear);
        
        const dateStr = p.fechaPago.split('T')[0];
        const matchesSearchDate = searchDate ? (dateStr === searchDate) : true;
        
        // Find Patient Name
        const cons = consultas.find(c => c.idConsulta === p.idConsulta);
        const cita = cons ? citas.find(ct => ct.idCita === cons.idCita) : null;
        const paciente = cita ? pacientes.find(pat => pat.idPaciente === cita.idPaciente) : null;
        const nombrePaciente = paciente ? `${paciente.nombre} ${paciente.apellidoP} ${paciente.apellidoM || ''}`.trim() : 'Desconocido';
        
        p._nombrePaciente = nombrePaciente; // Cache it for render
        p._consDesc = cons ? `Consulta #${cons.idConsulta} (${cons.tratamiento})` : `Consulta Desconocida`;
        
        const matchesSearchText = searchText ? nombrePaciente.toLowerCase().includes(searchText.toLowerCase()) : true;

        return matchesMonth && matchesSearchDate && matchesSearchText;
    });

    if (filteredPagos.length === 0) {
        listEl.innerHTML = `<div style="padding: 20px;">No hay pagos que coincidan.</div>`;
        return;
    }

    // Sort descending by ID
    const sorted = [...filteredPagos].sort((a, b) => b.idPago - a.idPago);

    listEl.innerHTML = sorted.map(p => {
        const dateStr = p.fechaPago ? p.fechaPago.split('T')[0] : 'Sin fecha';
        
        // Find TipoPago details
        const tipo = tiposPago.find(t => t.idTipoPago === p.idTipoPago);
        const tipoDesc = tipo ? tipo.descripcion : 'Desconocido';

        // Badge color based on state
        const badgeClass = p.estadoPago === 'Pagado' ? 'badge-pagado' : 'badge-pendiente';

        return `
            <div class="pago-card">
                <div class="pago-header">
                    <div class="pago-fecha">${dateStr}</div>
                    <div class="pago-monto">$${parseFloat(p.monto).toFixed(2)}</div>
                </div>
                <div class="pago-item">
                    <strong>Paciente:</strong>
                    <span>${p._nombrePaciente}</span>
                </div>
                <div class="pago-item">
                    <strong>Estado:</strong>
                    <span class="${badgeClass}">${p.estadoPago}</span>
                </div>
                <div class="pago-item">
                    <strong>Consulta Asociada:</strong>
                    <span>${p._consDesc}</span>
                </div>
                <div class="pago-item">
                    <strong>Tipo de Pago:</strong>
                    <span>${tipoDesc}</span>
                </div>
                <div class="pago-item">
                    <strong>Referencia:</strong>
                    <span>${p.referencia || 'N/A'}</span>
                </div>
                <div style="display: flex; gap: 10px; margin-top: auto; border-top: 1px dashed var(--border-color); padding-top: 10px;">
                    <button class="btn-edit-pago" data-id="${p.idPago}" style="flex: 1; padding: 6px; background: var(--bg-page); border: 1px solid var(--border-color); cursor: pointer;">Editar</button>
                    <button class="btn-delete-pago" data-id="${p.idPago}" style="flex: 1; padding: 6px; background: #e09b9b; color: #fff; border: none; cursor: pointer;">Eliminar</button>
                </div>
            </div>
        `;
    }).join('');

    // Attach Listeners
    document.querySelectorAll('.btn-edit-pago').forEach(btn => {
        btn.addEventListener('click', (e) => openModalForEdit(parseInt(e.target.getAttribute('data-id'))));
    });
    document.querySelectorAll('.btn-delete-pago').forEach(btn => {
        btn.addEventListener('click', (e) => deletePago(parseInt(e.target.getAttribute('data-id'))));
    });
}

function openModalForEdit(id) {
    editingPagoId = id;
    const pago = pagos.find(p => p.idPago === id);
    if (!pago) return;

    populateDropdowns();
    document.getElementById('pago-consulta').value = pago.idConsulta;
    document.getElementById('pago-fecha').value = pago.fechaPago ? pago.fechaPago.split('T')[0] : '';
    document.getElementById('pago-monto').value = pago.monto;
    document.getElementById('pago-tipo').value = pago.idTipoPago;
    document.getElementById('pago-estado').value = pago.estadoPago;
    document.getElementById('pago-referencia').value = pago.referencia || '';
    
    document.querySelector('#pago-modal h2').textContent = "Editar Pago";
    document.getElementById('pago-modal').classList.add('show');
}

function populateDropdowns() {
    // Populate Consultas
    const selectCons = document.getElementById('pago-consulta');
    selectCons.innerHTML = consultas.map(c => {
        const d = c.fechaConsulta ? c.fechaConsulta.split('T')[0] : '';
        return `<option value="${c.idConsulta}">Consulta #${c.idConsulta} - ${c.tratamiento} (${d})</option>`;
    }).join('');

    // Populate Tipos de Pago
    const selectTipo = document.getElementById('pago-tipo');
    selectTipo.innerHTML = tiposPago.map(t => {
        return `<option value="${t.idTipoPago}">${t.descripcion}</option>`;
    }).join('');
}

async function deletePago(id) {
    if (!confirm("¿Seguro que deseas eliminar este pago?")) return;
    
    try {
        const response = await fetch(`${API_BASE}/Pago/${id}`, { method: 'DELETE' });
        if (response.ok) {
            console.log("Pago deleted");
        } else {
            // Local fallback
            pagos = pagos.filter(p => p.idPago !== id);
        }
    } catch (err) {
        pagos = pagos.filter(p => p.idPago !== id);
    }
    
    await loadData();
    renderPagos();
}

function setupEventListeners() {
    const btnNew = document.getElementById('btn-nuevo-pago');
    const modal = document.getElementById('pago-modal');
    const btnClose = document.getElementById('btn-close-pago-modal');
    const btnCancel = document.getElementById('btn-cancel-pago-form');
    const form = document.getElementById('pago-form');

    if (btnNew) {
        btnNew.addEventListener('click', () => {
            editingPagoId = null;
            document.querySelector('#pago-modal h2').textContent = "Registrar Pago";
            populateDropdowns();
            form.reset();
            document.getElementById('pago-fecha').value = toISODate(new Date());
            modal.classList.add('show');
        });
    }

    const closeModal = () => modal.classList.remove('show');
    if (btnClose) btnClose.addEventListener('click', closeModal);
    if (btnCancel) btnCancel.addEventListener('click', closeModal);

    // Search Listeners
    const inputSearchPaciente = document.getElementById('search-paciente');
    const inputSearchFecha = document.getElementById('search-fecha');

    if (inputSearchPaciente) {
        inputSearchPaciente.addEventListener('input', (e) => {
            searchText = e.target.value;
            renderPagos();
        });
    }

    if (inputSearchFecha) {
        inputSearchFecha.addEventListener('change', (e) => {
            searchDate = e.target.value;
            renderPagos();
        });
    }

    // Month Selector Integration
    const btnSelectMonth = document.getElementById('btn-select-month');
    const monthDropdownMenu = document.getElementById('month-dropdown-menu');
    if (btnSelectMonth && monthDropdownMenu) {
        btnSelectMonth.addEventListener('click', () => {
            monthDropdownMenu.style.display = monthDropdownMenu.style.display === 'none' ? 'block' : 'none';
        });
        
        document.addEventListener('click', (e) => {
            if (!btnSelectMonth.contains(e.target) && !monthDropdownMenu.contains(e.target)) {
                monthDropdownMenu.style.display = 'none';
            }
        });

        document.querySelectorAll('.month-option').forEach(option => {
            option.addEventListener('click', (e) => {
                currentMonthIndex = parseInt(e.target.getAttribute('data-month'));
                localStorage.setItem('dentis_month', currentMonthIndex);
                localStorage.setItem('dentis_year', currentYear);
                
                monthDropdownMenu.style.display = 'none';
                renderPagos();
            });
            
            option.addEventListener('mouseover', () => {
                option.style.backgroundColor = 'var(--color-active-teal)';
                option.style.color = 'white';
            });
            option.addEventListener('mouseout', () => {
                option.style.backgroundColor = 'transparent';
                option.style.color = 'inherit';
            });
        });
    }

    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const pagoData = {
                idConsulta: parseInt(document.getElementById('pago-consulta').value),
                idTipoPago: parseInt(document.getElementById('pago-tipo').value),
                monto: parseFloat(document.getElementById('pago-monto').value),
                fechaPago: `${document.getElementById('pago-fecha').value}T00:00:00`,
                estadoPago: document.getElementById('pago-estado').value,
                referencia: document.getElementById('pago-referencia').value
            };

            if (editingPagoId) {
                pagoData.idPago = editingPagoId;
                try {
                    await fetch(`${API_BASE}/Pago/${editingPagoId}`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(pagoData)
                    });
                } catch (err) {
                    const idx = pagos.findIndex(p => p.idPago === editingPagoId);
                    if (idx > -1) pagos[idx] = pagoData;
                }
            } else {
                const success = await postToAPI('/Pago', pagoData);
                if (!success) {
                    const nextId = pagos.length > 0 ? Math.max(...pagos.map(p => p.idPago)) + 1 : 1;
                    pagos.push({ idPago: nextId, ...pagoData });
                }
            }

            await loadData();
            renderPagos();
            closeModal();
        });
    }
}

async function init() {
    await loadData();
    renderPagos();
    setupEventListeners();
}

document.addEventListener('DOMContentLoaded', init);
