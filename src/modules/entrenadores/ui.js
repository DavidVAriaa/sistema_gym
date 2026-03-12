document.addEventListener('viewLoaded:entrenadores', () => {

    const tbody = document.getElementById('tablaEntrenadores');
    const busquedaEnt = document.getElementById('busquedaEntrenador');
    
    // Modal Form
    const modalEnt = document.getElementById('modalEntrenador');
    const btnNuevoEnt = document.getElementById('btnNuevoEntrenador');
    const btnCerrarModalEnt = document.getElementById('btnCerrarModalEnt');
    const btnCancelarModalEnt = document.getElementById('btnCancelarModalEnt');
    const btnEliminarEnt = document.getElementById('btnEliminarEnt');
    const formEnt = document.getElementById('formEntrenador');
    const entIdInput = document.getElementById('entId');
    const groupEntEstado = document.getElementById('groupEntEstado');
    const btnGuardarEnt = document.getElementById('btnGuardarEnt');
    const formEntMsg = document.getElementById('formEntMsg');

    // Modal Pago
    const modalPago = document.getElementById('modalPagoEntrenador');
    const btnGuardarPago = document.getElementById('btnGuardarPago');

    let currentData = [];

    loadEntrenadores();

    async function loadEntrenadores() {
        try {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center"><i class="fa-solid fa-spinner fa-spin"></i> Cargando...</td></tr>';
            const res = await window.api.entrenadores.getAll();
            
            if(res.success) {
                currentData = res.data;
                renderTable(currentData);
            } else {
                tbody.innerHTML = `<tr><td colspan="6" class="text-center" style="color:var(--color-danger)">${res.message}</td></tr>`;
            }
        } catch(e) {
            console.error(e);
            tbody.innerHTML = `<tr><td colspan="6" class="text-center" style="color:var(--color-danger)">Error cargando entrenadores</td></tr>`;
        }
    }

    function renderTable(data) {
        tbody.innerHTML = '';
        if(data.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center">No hay entrenadores registrados</td></tr>';
            return;
        }

        data.forEach(e => {
            const tr = document.createElement('tr');
            const badgeClass = e.estado === 'activo' ? 'status-active' : 'status-inactive';
            
            tr.innerHTML = `
                <td><strong>${e.nombre}</strong></td>
                <td>${e.cedula}</td>
                <td>${e.telefono || '-'}</td>
                <td>${e.porcentaje_pago}%</td>
                <td><span class="status-badge ${badgeClass}">${e.estado.toUpperCase()}</span></td>
                <td>
                    <div class="action-btns">
                        <button class="btn-icon add-payment" title="Registrar Pago" data-id="${e.id}" style="color: var(--color-primary)">
                            <i class="fa-solid fa-money-bill-wave"></i>
                        </button>
                        <button class="btn-icon edit" title="Editar" data-id="${e.id}">
                            <i class="fa-solid fa-pen"></i>
                        </button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });

        // Edit Events
        document.querySelectorAll('.btn-icon.edit').forEach(btn => {
            btn.addEventListener('click', (e) => openModal(e.currentTarget.dataset.id));
        });

        // Payment Events
        document.querySelectorAll('.btn-icon.add-payment').forEach(btn => {
            btn.addEventListener('click', (ev) => openPagoModal(ev.currentTarget.dataset.id));
        });
    }

    // Modal behavior
    function openModal(id = null) {
        formEntMsg.textContent = '';
        formEnt.reset();
        
        if (id) {
            // Edit
            document.getElementById('modalTitleEnt').textContent = 'Editar Entrenador';
            groupEntEstado.style.display = 'block';
            btnEliminarEnt.style.display = 'inline-block';
            
            const e = currentData.find(x => x.id.toString() === id.toString());
            if(e) {
                entIdInput.value = e.id;
                document.getElementById('entNombre').value = e.nombre;
                document.getElementById('entCedula').value = e.cedula;
                document.getElementById('entTelefono').value = e.telefono || '';
                document.getElementById('entPorcentaje').value = e.porcentaje_pago;
                document.getElementById('entEstado').value = e.estado;
            }
        } else {
            // New
            document.getElementById('modalTitleEnt').textContent = 'Nuevo Entrenador';
            groupEntEstado.style.display = 'none';
            btnEliminarEnt.style.display = 'none';
            entIdInput.value = '';
        }
        
        modalEnt.classList.add('active');
    }

    function closeModal() {
        modalEnt.classList.remove('active');
    }

    function openPagoModal(id) {
        const e = currentData.find(x => x.id.toString() === id.toString());
        if(!e) return;

        document.getElementById('pagoMsg').textContent = '';
        document.getElementById('formPago').reset();
        document.getElementById('pagoEntId').value = e.id;
        document.getElementById('lblPagoNombre').textContent = e.nombre;
        document.getElementById('lblPagoPorcentaje').textContent = `${e.porcentaje_pago}%`;
        
        modalPago.classList.add('active');
    }

    btnNuevoEnt.addEventListener('click', () => openModal());
    btnCerrarModalEnt.addEventListener('click', closeModal);
    btnCancelarModalEnt.addEventListener('click', (e) => { e.preventDefault(); closeModal(); });

    // Save Trainer
    btnGuardarEnt.addEventListener('click', async (e) => {
        e.preventDefault();

        const id = entIdInput.value;
        const nombre = document.getElementById('entNombre').value.trim();
        const cedula = document.getElementById('entCedula').value.trim();
        const telefono = document.getElementById('entTelefono').value.trim();
        const porcentaje = document.getElementById('entPorcentaje').value;
        
        if(!nombre || !cedula || !porcentaje) {
            formEntMsg.textContent = 'Complete los campos obligatorios (*)';
            return;
        }

        const data = {
            nombre,
            cedula,
            telefono,
            porcentaje_pago: parseFloat(porcentaje),
            estado: document.getElementById('entEstado').value || 'activo'
        };

        const original = btnGuardarEnt.innerHTML;
        btnGuardarEnt.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Guardando...';
        btnGuardarEnt.disabled = true;

        try {
            const res = id ? await window.api.entrenadores.update(id, data) : await window.api.entrenadores.create(data);
            
            if(res.success) {
                closeModal();
                loadEntrenadores();
            } else {
                formEntMsg.textContent = res.message;
            }
        } catch(error) {
            formEntMsg.textContent = 'Error interno del sistema';
            console.error(error);
        } finally {
            btnGuardarEnt.innerHTML = original;
            btnGuardarEnt.disabled = false;
        }
    });

    // Delete Trainer
    btnEliminarEnt.addEventListener('click', async (e) => {
        e.preventDefault();
        const id = entIdInput.value;
        if(!id) return;

        if(confirm('¿Está seguro de inhabilitar a este entrenador?')) {
            try {
                const res = await window.api.entrenadores.delete(id);
                if(res.success) {
                    closeModal();
                    loadEntrenadores();
                } else {
                    formEntMsg.textContent = res.message;
                }
            } catch(error) {
                console.error(error);
            }
        }
    });

    // Search
    busquedaEnt.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        const filtered = currentData.filter(d => 
            d.nombre.toLowerCase().includes(term) ||
            d.cedula.toLowerCase().includes(term)
        );
        renderTable(filtered);
    });

    // Save Payment
    btnGuardarPago.addEventListener('click', async (e) => {
        e.preventDefault();
        const id = document.getElementById('pagoEntId').value;
        const monto = parseFloat(document.getElementById('pagoMonto').value);
        const desc = document.getElementById('pagoDesc').value.trim();
        const msg = document.getElementById('pagoMsg');

        if(!monto || monto <= 0) {
            msg.textContent = 'Ingrese un monto válido mayor a 0.';
            return;
        }

        const data = {
            id_entrenador: parseInt(id),
            monto: monto,
            descripcion: desc
        };

        const original = btnGuardarPago.innerHTML;
        btnGuardarPago.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Procesando...';
        btnGuardarPago.disabled = true;

        try {
            const res = await window.api.entrenadores.registerPayment(data);
            if(res.success) {
                modalPago.classList.remove('active');
                alert('Pago descontado del cuadre diario y guardado exitosamente.');
                // Optionally visually indicate on the row, or we can leave it.
            } else {
                msg.textContent = res.message;
            }
        } catch(error) {
            console.error(error);
            msg.textContent = 'Error interno del sistema';
        } finally {
            btnGuardarPago.innerHTML = original;
            btnGuardarPago.disabled = false;
        }
    });

});
