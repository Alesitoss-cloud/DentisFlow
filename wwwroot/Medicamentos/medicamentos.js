/**
 * DentisFlow Dashboard - Medicamentos
 */

const API_BASE = '/api';

let medicamentos = [];
let editingMedicamentoId = null;
let searchText = '';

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

async function loadData() {
    const apiMedicamentos = await fetchFromAPI('/Medicamento');
    medicamentos = (apiMedicamentos && apiMedicamentos.length > 0) ? apiMedicamentos : [];
}

function renderMedicamentos() {
    const listEl = document.getElementById('medicamentos-list');
    if (!listEl) return;

    // Filter by Search Text
    const filteredMeds = medicamentos.filter(m => {
        const nombreMatch = m.nombre ? m.nombre.toLowerCase().includes(searchText.toLowerCase()) : false;
        const descMatch = m.descripcion ? m.descripcion.toLowerCase().includes(searchText.toLowerCase()) : false;
        return nombreMatch || descMatch;
    });

    if (filteredMeds.length === 0) {
        listEl.innerHTML = `<div style="padding: 20px;">No hay medicamentos en el catálogo que coincidan.</div>`;
        return;
    }

    // Sort alphabetically by name
    const sorted = [...filteredMeds].sort((a, b) => (a.nombre || '').localeCompare(b.nombre || ''));

    listEl.innerHTML = sorted.map(m => {
        return `
            <div class="pago-card">
                <div class="pago-header">
                    <div class="pago-fecha" style="font-size: 1.1em; color: var(--color-active-teal);">${m.nombre}</div>
                </div>
                <div class="pago-item" style="margin-bottom: 8px;">
                    <span style="font-size: 0.9em; color: var(--text-muted);">${m.descripcion || 'Sin descripción'}</span>
                </div>
                <div class="pago-item">
                    <strong>Presentación:</strong>
                    <span>${m.unidad || 'N/A'}</span>
                </div>
                <div class="pago-item">
                    <strong>Costo Aproximado:</strong>
                    <span style="font-weight: bold; color: #2b784b;">$${parseFloat(m.costo).toFixed(2)}</span>
                </div>
                <div style="display: flex; gap: 10px; margin-top: auto; border-top: 1px dashed var(--border-color); padding-top: 10px;">
                    <button class="btn-edit-med" data-id="${m.idMedicamentos}" style="flex: 1; padding: 6px; background: var(--bg-page); border: 1px solid var(--border-color); cursor: pointer;">Editar</button>
                    <button class="btn-delete-med" data-id="${m.idMedicamentos}" style="flex: 1; padding: 6px; background: #e09b9b; color: #fff; border: none; cursor: pointer;">Eliminar</button>
                </div>
            </div>
        `;
    }).join('');

    // Attach Listeners
    document.querySelectorAll('.btn-edit-med').forEach(btn => {
        btn.addEventListener('click', (e) => openModalForEdit(parseInt(e.target.getAttribute('data-id'))));
    });
    document.querySelectorAll('.btn-delete-med').forEach(btn => {
        btn.addEventListener('click', (e) => deleteMedicamento(parseInt(e.target.getAttribute('data-id'))));
    });
}

function openModalForEdit(id) {
    editingMedicamentoId = id;
    const med = medicamentos.find(m => m.idMedicamentos === id);
    if (!med) return;

    document.getElementById('med-nombre').value = med.nombre || '';
    document.getElementById('med-descripcion').value = med.descripcion || '';
    document.getElementById('med-unidad').value = med.unidad || '';
    document.getElementById('med-costo').value = med.costo;
    
    document.querySelector('#medicamento-modal h2').textContent = "Editar Medicamento";
    document.getElementById('medicamento-modal').classList.add('show');
}

async function deleteMedicamento(id) {
    if (!confirm("¿Seguro que deseas eliminar este medicamento del catálogo?")) return;
    
    try {
        const response = await fetch(`${API_BASE}/Medicamento/${id}`, { method: 'DELETE' });
        if (response.ok) {
            console.log("Medicamento deleted");
        } else {
            medicamentos = medicamentos.filter(m => m.idMedicamentos !== id);
        }
    } catch (err) {
        medicamentos = medicamentos.filter(m => m.idMedicamentos !== id);
    }
    
    await loadData();
    renderMedicamentos();
}

function setupEventListeners() {
    const btnNew = document.getElementById('btn-nuevo-medicamento');
    const modal = document.getElementById('medicamento-modal');
    const btnClose = document.getElementById('btn-close-medicamento-modal');
    const btnCancel = document.getElementById('btn-cancel-medicamento-form');
    const form = document.getElementById('medicamento-form');

    if (btnNew) {
        btnNew.addEventListener('click', () => {
            editingMedicamentoId = null;
            document.querySelector('#medicamento-modal h2').textContent = "Registrar Medicamento";
            form.reset();
            modal.classList.add('show');
        });
    }

    const closeModal = () => modal.classList.remove('show');
    if (btnClose) btnClose.addEventListener('click', closeModal);
    if (btnCancel) btnCancel.addEventListener('click', closeModal);

    // Search Listeners
    const inputSearchMed = document.getElementById('search-medicamento');

    if (inputSearchMed) {
        inputSearchMed.addEventListener('input', (e) => {
            searchText = e.target.value;
            renderMedicamentos();
        });
    }

    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const medData = {
                nombre: document.getElementById('med-nombre').value,
                descripcion: document.getElementById('med-descripcion').value,
                unidad: document.getElementById('med-unidad').value,
                costo: parseFloat(document.getElementById('med-costo').value),
                estado: "Activo"
            };

            if (editingMedicamentoId) {
                medData.idMedicamentos = editingMedicamentoId;
                try {
                    await fetch(`${API_BASE}/Medicamento/${editingMedicamentoId}`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(medData)
                    });
                } catch (err) {
                    const idx = medicamentos.findIndex(m => m.idMedicamentos === editingMedicamentoId);
                    if (idx > -1) medicamentos[idx] = medData;
                }
            } else {
                const success = await postToAPI('/Medicamento', medData);
                if (!success) {
                    const nextId = medicamentos.length > 0 ? Math.max(...medicamentos.map(m => m.idMedicamentos)) + 1 : 1;
                    medicamentos.push({ idMedicamentos: nextId, ...medData });
                }
            }

            await loadData();
            renderMedicamentos();
            closeModal();
        });
    }
}

async function init() {
    await loadData();
    renderMedicamentos();
    setupEventListeners();
}

document.addEventListener('DOMContentLoaded', init);
