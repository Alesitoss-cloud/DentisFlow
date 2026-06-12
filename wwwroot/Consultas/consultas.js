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
let pagos = [];
let tiposPago = [];
let medicamentosCatalogo = [];
let currentRecetaMeds = []; // Array of medications to be added to current Receta
let editingConsultaId = null; // Track if we are editing
let editingRecetaId = null; // Track if we are editing an existing Receta

const TIPOS_PAGO_MOCK = [
    { idTipoPago: 1, descripcion: "Efectivo" },
    { idTipoPago: 2, descripcion: "Tarjeta de Crédito/Débito" },
    { idTipoPago: 3, descripcion: "Transferencia" }
];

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
    const apiPagos = await fetchFromAPI('/Pago');
    const apiTipos = await fetchFromAPI('/TipoPago');
    const apiMed = await fetchFromAPI('/Medicamento');

    consultas = (apiConsultas && apiConsultas.length > 0) ? apiConsultas : MOCK_CONSULTAS;
    citas = (apiCitas && apiCitas.length > 0) ? apiCitas : [];
    pacientes = (apiPacientes && apiPacientes.length > 0) ? apiPacientes : [];
    pagos = (apiPagos && apiPagos.length > 0) ? apiPagos : [];
    tiposPago = (apiTipos && apiTipos.length > 0) ? apiTipos : TIPOS_PAGO_MOCK;
    medicamentosCatalogo = (apiMed && apiMed.length > 0) ? apiMed : [];
}

function renderConsultas() {
    const listEl = document.getElementById('consultas-list');
    if (!listEl) return;
    
    // Update button text
    const monthBtnText = document.getElementById('month-btn-text');
    if (monthBtnText) monthBtnText.textContent = months[currentMonthIndex];

    // Filter by selected month/year AND Search Text/Date
    const filteredConsultas = consultas.filter(c => {
        if (!c.fechaConsulta) return false;
        
        // Match Date
        const d = new Date(c.fechaConsulta);
        const matchesMonth = (d.getMonth() === currentMonthIndex && d.getFullYear() === currentYear);
        
        const dateStr = c.fechaConsulta.split('T')[0];
        const matchesSearchDate = searchDate ? (dateStr === searchDate) : true;
        
        // Find Patient Name
        const cita = citas.find(ct => ct.idCita === c.idCita);
        const paciente = cita ? pacientes.find(p => p.idPaciente === cita.idPaciente) : null;
        const nombrePaciente = paciente ? `${paciente.nombre} ${paciente.apellidoP} ${paciente.apellidoM || ''}`.trim() : 'Desconocido';
        
        c._nombrePaciente = nombrePaciente; // Cache it for render
        
        const matchesSearchText = searchText ? nombrePaciente.toLowerCase().includes(searchText.toLowerCase()) : true;

        return matchesMonth && matchesSearchDate && matchesSearchText;
    });

    if (filteredConsultas.length === 0) {
        listEl.innerHTML = `<div style="padding: 20px;">No hay consultas que coincidan.</div>`;
        return;
    }

    // Sort descending by ID or Date
    const sorted = [...filteredConsultas].sort((a, b) => b.idConsulta - a.idConsulta);

    listEl.innerHTML = sorted.map(c => {
        const dateStr = c.fechaConsulta ? c.fechaConsulta.split('T')[0] : 'Sin fecha';
        
        // Check Payment Status
        const pagoAsociado = pagos.find(p => p.idConsulta === c.idConsulta && p.estadoPago === 'Pagado');
        const isPaid = !!pagoAsociado;
        const badgeHTML = isPaid 
            ? `<span style="background: #d1f2de; color: #1d6e3e; padding: 2px 6px; border-radius: 4px; font-size: 0.8em; font-weight: bold; margin-left: auto;">PAGADO</span>` 
            : `<span style="background: #fce8cc; color: #b56c00; padding: 2px 6px; border-radius: 4px; font-size: 0.8em; font-weight: bold; margin-left: auto;">PENDIENTE</span>`;

        const btnPagarHTML = isPaid 
            ? '' 
            : `<button class="btn-pagar-consulta" data-id="${c.idConsulta}" style="flex: 1; padding: 6px; background: var(--color-active-cyan); color: white; border: none; cursor: pointer; font-weight: bold;">Pagar</button>`;

        return `
            <div class="consulta-card">
                <div class="consulta-header" style="align-items: center;">
                    <div class="consulta-fecha">${dateStr}</div>
                    ${badgeHTML}
                </div>
                <div style="font-size: 1.1em; font-weight: bold; margin-bottom: 10px; color: var(--color-active-cyan);">
                    $${parseFloat(c.totalConsulta).toFixed(2)}
                </div>
                <div class="consulta-item">
                    <strong>Paciente:</strong>
                    <span>${c._nombrePaciente}</span>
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
                <div style="display: flex; gap: 10px; margin-top: auto; border-top: 1px dashed var(--border-color); padding-top: 10px;">
                    ${btnPagarHTML}
                    <button class="btn-receta-consulta" data-id="${c.idConsulta}" style="flex: 1; padding: 6px; background: #e9f0ee; color: var(--text-color); border: 1px solid var(--border-color); cursor: pointer; font-weight: bold;">💊 Receta</button>
                    <button class="btn-edit-consulta" data-id="${c.idConsulta}" style="flex: 1; padding: 6px; background: var(--bg-page); border: 1px solid var(--border-color); cursor: pointer;">Editar</button>
                    <button class="btn-delete-consulta" data-id="${c.idConsulta}" style="flex: 1; padding: 6px; background: #e09b9b; color: #fff; border: none; cursor: pointer;">Eliminar</button>
                </div>
            </div>
        `;
    }).join('');

    // Attach Edit, Delete and Pagar listeners
    document.querySelectorAll('.btn-edit-consulta').forEach(btn => {
        btn.addEventListener('click', (e) => openModalForEdit(parseInt(e.currentTarget.getAttribute('data-id'))));
    });
    document.querySelectorAll('.btn-delete-consulta').forEach(btn => {
        btn.addEventListener('click', (e) => deleteConsulta(parseInt(e.currentTarget.getAttribute('data-id'))));
    });
    document.querySelectorAll('.btn-pagar-consulta').forEach(btn => {
        btn.addEventListener('click', (e) => openQuickPagoModal(parseInt(e.currentTarget.getAttribute('data-id'))));
    });
    document.querySelectorAll('.btn-receta-consulta').forEach(btn => {
        btn.addEventListener('click', (e) => openRecetaModal(parseInt(e.currentTarget.getAttribute('data-id'))));
    });
}

function openQuickPagoModal(idConsulta) {
    const cons = consultas.find(c => c.idConsulta === idConsulta);
    if (!cons) return;
    
    document.getElementById('quick-pago-consulta-id').value = cons.idConsulta;
    document.getElementById('quick-pago-desc').value = `Consulta #${cons.idConsulta} - ${cons._nombrePaciente} (${cons.tratamiento})`;
    document.getElementById('quick-pago-monto').value = cons.totalConsulta;
    
    const selectTipo = document.getElementById('quick-pago-tipo');
    selectTipo.innerHTML = tiposPago.map(t => `<option value="${t.idTipoPago}">${t.descripcion}</option>`).join('');
    
    document.getElementById('quick-pago-modal').classList.add('show');
}

// Instance for TomSelect
let citaSelectInstance = null;

// Function to handle opening the modal for Editing vs Creating
function openModalForEdit(id) {
    editingConsultaId = id;
    const cons = consultas.find(c => c.idConsulta === id);
    if (!cons) return;

    populateCitasDropdown();
    
    if (citaSelectInstance) {
        citaSelectInstance.setValue(cons.idCita);
    } else {
        document.getElementById('cons-cita').value = cons.idCita;
    }
    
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
    
    if (citaSelectInstance) {
        citaSelectInstance.destroy();
        citaSelectInstance = null;
    }
    
    // It's helpful to add a blank option for placeholder
    const optionsHTML = '<option value="">Buscar cita por paciente...</option>' + citas.map(c => {
        const f = c.fecha ? c.fecha.split('T')[0] : '';
        const pat = pacientes.find(p => p.idPaciente === c.idPaciente);
        const name = pat ? `${pat.nombre} ${pat.apellidoP}` : 'Paciente Desconocido';
        return `<option value="${c.idCita}">Cita #${c.idCita} - ${name} - ${f} (${c.estado})</option>`;
    }).join('');
    
    selectCita.innerHTML = optionsHTML;
    
    if (typeof TomSelect !== 'undefined') {
        citaSelectInstance = new TomSelect('#cons-cita', {
            create: false,
            sortField: { field: "text", direction: "asc" }
        });
    }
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

    // Search Listeners
    const inputSearchPaciente = document.getElementById('search-paciente');
    const inputSearchFecha = document.getElementById('search-fecha');

    if (inputSearchPaciente) {
        inputSearchPaciente.addEventListener('input', (e) => {
            searchText = e.target.value;
            renderConsultas();
        });
    }

    if (inputSearchFecha) {
        inputSearchFecha.addEventListener('change', (e) => {
            searchDate = e.target.value;
            renderConsultas();
        });
    }

    // Quick Pago Listeners
    const quickModal = document.getElementById('quick-pago-modal');
    const quickBtnClose = document.getElementById('btn-close-quick-pago-modal');
    const quickBtnCancel = document.getElementById('btn-cancel-quick-pago-form');
    const quickForm = document.getElementById('quick-pago-form');

    const closeQuickModal = () => quickModal.classList.remove('show');
    if (quickBtnClose) quickBtnClose.addEventListener('click', closeQuickModal);
    if (quickBtnCancel) quickBtnCancel.addEventListener('click', closeQuickModal);

    if (quickForm) {
        quickForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const pagoData = {
                idConsulta: parseInt(document.getElementById('quick-pago-consulta-id').value),
                idTipoPago: parseInt(document.getElementById('quick-pago-tipo').value),
                monto: parseFloat(document.getElementById('quick-pago-monto').value),
                fechaPago: toISODate(new Date()) + 'T00:00:00',
                estadoPago: 'Pagado',
                referencia: 'Pago en Consultas'
            };
            
            const success = await postToAPI('/Pago', pagoData);
            if (!success) {
                // local fallback
                const nextId = pagos.length > 0 ? Math.max(...pagos.map(p => p.idPago)) + 1 : 1;
                pagos.push({ idPago: nextId, ...pagoData });
            }
            
            await loadData();
            renderConsultas();
            closeQuickModal();
            alert("Pago registrado correctamente");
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
                renderConsultas();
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

    // --- RECETA LOGIC ---
    const recetaModal = document.getElementById('receta-modal');
    const btnCloseReceta = document.getElementById('btn-close-receta-modal');
    const btnCancelReceta = document.getElementById('btn-cancel-receta-modal');
    const btnSaveReceta = document.getElementById('btn-save-receta');
    const btnPrintReceta = document.getElementById('btn-print-receta');
    const btnAddMed = document.getElementById('btn-add-medicamento-list');

    const closeRecetaModal = () => recetaModal.classList.remove('show');
    if(btnCloseReceta) btnCloseReceta.addEventListener('click', closeRecetaModal);
    if(btnCancelReceta) btnCancelReceta.addEventListener('click', closeRecetaModal);

    if(btnAddMed) {
        btnAddMed.addEventListener('click', () => {
            const medSelect = document.getElementById('receta-medicamento-select');
            const medId = medSelect.value;
            if(!medId) { alert("Por favor selecciona un medicamento."); return; }
            
            const med = medicamentosCatalogo.find(m => m.idMedicamentos == medId);
            
            
            currentRecetaMeds.push({
                idMedicamento: med.idMedicamentos,
                nombre: med.nombre,
                dosis: document.getElementById('receta-dosis').value,
                frecuencia: document.getElementById('receta-frecuencia').value,
                duracion: document.getElementById('receta-duracion').value,
                indicaciones: document.getElementById('receta-indicaciones').value
            });
            
            // Clear inputs
            medSelect.value = "";
            document.getElementById('receta-dosis').value = "";
            document.getElementById('receta-frecuencia').value = "";
            document.getElementById('receta-duracion').value = "";
            document.getElementById('receta-indicaciones').value = "";
            
            renderRecetaMedsList();
            document.getElementById('btn-save-receta').style.display = 'block';
            document.getElementById('btn-print-receta').style.display = 'none';
        });
    }

    const obsInput = document.getElementById('receta-observaciones');
    if (obsInput) {
        obsInput.addEventListener('input', (e) => {
            document.getElementById('print-observaciones').textContent = e.target.value;
            document.getElementById('btn-save-receta').style.display = 'block';
            document.getElementById('btn-print-receta').style.display = 'none';
        });
    }

    if(btnSaveReceta) {
        btnSaveReceta.addEventListener('click', async () => {
            const consId = document.getElementById('receta-consulta-id').value;
            const obs = document.getElementById('receta-observaciones').value;
            
            // If completely empty, delete/cancel
            if (currentRecetaMeds.length === 0 && obs.trim() === "") {
                if (editingRecetaId) {
                    if (confirm("La receta está vacía. ¿Deseas eliminarla por completo?")) {
                        try {
                            const response = await fetch(`${API_BASE}/Receta/${editingRecetaId}`, { method: 'DELETE' });
                            if (response.ok) {
                                alert("Receta eliminada correctamente.");
                                closeRecetaModal();
                                await loadData();
                                renderConsultas();
                                return;
                            }
                        } catch (e) {
                            console.error("Error al eliminar receta vacía:", e);
                        }
                    } else {
                        return;
                    }
                } else {
                    alert("La receta está vacía, no se puede guardar.");
                    return;
                }
            }
            
            try {
                let idReceta = editingRecetaId;
                
                if (idReceta) {
                    // Update existing Receta
                    await fetch(`${API_BASE}/Receta/${idReceta}`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            idReceta: idReceta,
                            idConsulta: parseInt(consId),
                            fechaReceta: toISODate(new Date()) + "T00:00:00",
                            observaciones: obs
                        })
                    });
                    
                    // Delete existing RecetaMedicamentos to replace them
                    const existingMeds = await fetchFromAPI(`/RecetaMedicamento/Receta/${idReceta}`);
                    if (existingMeds && existingMeds.length > 0) {
                        for (const em of existingMeds) {
                            await fetch(`${API_BASE}/RecetaMedicamento/${em.idRecetaMedicamento}`, { method: 'DELETE' });
                        }
                    }
                } else {
                    // Create new Receta
                    const response = await fetch(`${API_BASE}/Receta`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            idConsulta: parseInt(consId),
                            fechaReceta: toISODate(new Date()) + "T00:00:00",
                            observaciones: obs
                        })
                    });
                    if (response.ok) {
                        const resData = await response.json();
                        idReceta = resData.idReceta;
                        editingRecetaId = idReceta; // Save for later edits
                    } else {
                        throw new Error("Failed to create Receta");
                    }
                }
                
                // Add all Meds in current list
                for (const m of currentRecetaMeds) {
                    await fetch(`${API_BASE}/RecetaMedicamento`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            idReceta: idReceta,
                            idMedicamento: m.idMedicamento,
                            dosis: m.dosis,
                            frecuencia: m.frecuencia,
                            duracion: m.duracion,
                            indicaciones: m.indicaciones
                        })
                    });
                }
                
                alert("Receta guardada exitosamente.");
                btnSaveReceta.style.display = 'none';
                btnPrintReceta.style.display = 'block';
                document.getElementById('btn-delete-receta').style.display = 'block'; // Show delete since it exists now
                
            } catch(e) {
                console.error("Error guardando receta:", e);
                alert("Error al guardar la receta. Revisa la conexión con el servidor.");
            }
        });
    }
    
    if(btnPrintReceta) {
        btnPrintReceta.addEventListener('click', () => {
            window.print();
        });
    }
    
    const btnDeleteReceta = document.getElementById('btn-delete-receta');
    if (btnDeleteReceta) {
        btnDeleteReceta.addEventListener('click', async () => {
            if (!editingRecetaId) return;
            if (confirm("¿Seguro que deseas eliminar esta receta?")) {
                try {
                    const response = await fetch(`${API_BASE}/Receta/${editingRecetaId}`, {
                        method: 'DELETE'
                    });
                    if (response.ok) {
                        alert("Receta eliminada correctamente.");
                        closeRecetaModal();
                        await loadData();
                        renderConsultas();
                    } else {
                        alert("No se pudo eliminar la receta.");
                    }
                } catch (err) {
                    console.error("Error al eliminar la receta:", err);
                    alert("Error de conexión al eliminar la receta.");
                }
            }
        });
    }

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

async function openRecetaModal(idConsulta) {
    currentRecetaMeds = []; // Reset meds
    editingRecetaId = null;
    document.getElementById('receta-consulta-id').value = idConsulta;
    document.getElementById('receta-observaciones').value = "";
    
    // Check if there is an existing prescription to load it?
    const existingRecetas = await fetchFromAPI(`/Receta/Consulta/${idConsulta}`);
    let existingReceta = null;
    if (existingRecetas && existingRecetas.length > 0) {
        existingReceta = existingRecetas[0]; // Just take the first one
        editingRecetaId = existingReceta.idReceta;
        document.getElementById('receta-observaciones').value = existingReceta.observaciones || "";
        
        // Load meds
        const existingMeds = await fetchFromAPI(`/RecetaMedicamento/Receta/${existingReceta.idReceta}`);
        if(existingMeds && existingMeds.length > 0) {
            currentRecetaMeds = existingMeds.map(em => {
                const medCat = medicamentosCatalogo.find(m => m.idMedicamentos == em.idMedicamento);
                return {
                    idMedicamento: em.idMedicamento,
                    nombre: medCat ? medCat.nombre : 'Desconocido',
                    dosis: em.dosis,
                    frecuencia: em.frecuencia,
                    duracion: em.duracion,
                    indicaciones: em.indicaciones
                };
            });
        }
        document.getElementById('btn-save-receta').style.display = 'none'; // Already saved
        document.getElementById('btn-print-receta').style.display = 'block';
        document.getElementById('btn-delete-receta').style.display = 'block';
    } else {
        document.getElementById('btn-save-receta').style.display = 'block';
        document.getElementById('btn-print-receta').style.display = 'none';
        document.getElementById('btn-delete-receta').style.display = 'none';
    }

    // Populate Catalog Select
    const medSelect = document.getElementById('receta-medicamento-select');
    medSelect.innerHTML = `<option value="">-- Selecciona un medicamento --</option>` + 
        medicamentosCatalogo.map(m => `<option value="${m.idMedicamentos}">${m.nombre} (${m.unidad || '-'})</option>`).join('');

    renderRecetaMedsList();
    preparePrintData(idConsulta);
    
    document.getElementById('receta-modal').classList.add('show');
}

function renderRecetaMedsList() {
    const listEl = document.getElementById('receta-medicamentos-list');
    
    if(currentRecetaMeds.length === 0) {
        listEl.innerHTML = `<p style="color: var(--text-muted); font-style: italic; margin: 0; font-size: 13px;" id="receta-empty-msg">No se han agregado medicamentos.</p>`;
    } else {
        listEl.innerHTML = currentRecetaMeds.map((m, index) => {
            return `<div style="background: #f9f9f9; padding: 8px; margin-bottom: 5px; border: 1px solid #ddd; font-size: 13px; position: relative;">
                <strong>${m.nombre}</strong><br>
                Tomar ${m.dosis || '-'} cada ${m.frecuencia || '-'} por ${m.duracion || '-'}. <br>
                <em>${m.indicaciones || ''}</em>
                <button type="button" onclick="removeRecetaMed(${index})" style="position: absolute; right: 5px; top: 5px; color: red; background: none; border: none; cursor: pointer;">&times;</button>
            </div>`;
        }).join('');
    }
    
    // Live update print data if it's already open
    updatePrintMedicamentos();
}

// Global function so it can be called from onclick string
window.removeRecetaMed = function(index) {
    currentRecetaMeds.splice(index, 1);
    renderRecetaMedsList();
    // Hide print button because state changed, must save again
    document.getElementById('btn-save-receta').style.display = 'block';
    document.getElementById('btn-print-receta').style.display = 'none';
}

function preparePrintData(idConsulta) {
    const c = consultas.find(x => x.idConsulta === idConsulta);
    if(c) {
        const d = new Date();
        const formatter = new Intl.DateTimeFormat('es-MX', { month: 'long', day: 'numeric', year: 'numeric' });
        // Format like "Junio 11, 2026"
        let dateStr = formatter.format(d);
        dateStr = dateStr.charAt(0).toUpperCase() + dateStr.slice(1).replace(' de ', ' ').replace(' de ', ', ');
        document.getElementById('print-fecha').textContent = dateStr;
        
        // Find Paciente
        const cita = citas.find(ct => ct.idCita === c.idCita);
        const paciente = cita ? pacientes.find(pat => pat.idPaciente === cita.idPaciente) : null;
        document.getElementById('print-paciente').textContent = paciente ? `${paciente.nombre} ${paciente.apellidoP} ${paciente.apellidoM || ''}`.toUpperCase() : 'DESCONOCIDO';
        document.getElementById('print-tratamiento').textContent = c.tratamiento ? c.tratamiento.toUpperCase() : '';
    }
    
    // update the print-observaciones with the initial value
    document.getElementById('print-observaciones').textContent = document.getElementById('receta-observaciones').value;
    updatePrintMedicamentos();
}

function updatePrintMedicamentos() {
    const listEl = document.getElementById('print-medicamentos');
    if(!listEl) return;
    
    listEl.innerHTML = currentRecetaMeds.map(m => {
        return `<div style="margin-bottom: 25px;">
            <p style="margin: 0; font-size: 16px;"><strong>${m.nombre}</strong></p>
            <p style="margin: 3px 0 0 0;">Tomar ${m.dosis || '-'} cada ${m.frecuencia || '-'} por ${m.duracion || '-'}.</p>
            <p style="margin: 3px 0 0 0; font-style: italic;">${m.indicaciones || ''}</p>
        </div>`;
    }).join('');
}

async function init() {
    await loadData();
    renderConsultas();
    setupEventListeners();
}

document.addEventListener('DOMContentLoaded', init);

