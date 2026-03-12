document.addEventListener('viewLoaded:clientes', () => {
    
    // Components
    let tbody, busquedaCliente;
    
    // Modal elements
    let modalCliente, btnNuevoCliente, btnCerrarModal, btnCancelarModal, btnGuardarCliente;
    
    // Form elements
    let formCliente, clienteIdInput, formMsg;
    
    // Initialize elements now that the view is loaded into the DOM
    function initElements() {
        tbody = document.getElementById('tablaClientes');
        busquedaCliente = document.getElementById('busquedaCliente');
        
        modalCliente = document.getElementById('modalCliente');
        btnNuevoCliente = document.getElementById('btnNuevoCliente');
        btnCerrarModal = document.getElementById('btnCerrarModal');
        btnCancelarModal = document.getElementById('btnCancelarModal');
        btnGuardarCliente = document.getElementById('btnGuardarCliente');
        
        formCliente = document.getElementById('formCliente');
        clienteIdInput = document.getElementById('clienteId');
        formMsg = document.getElementById('formMsg');
        
        // Bind basic events here now that we have the elements
        btnNuevoCliente.addEventListener('click', () => openModal());
        btnCerrarModal.addEventListener('click', closeModal);
        btnCancelarModal.addEventListener('click', (e) => { e.preventDefault(); closeModal(); });
        
        btnGuardarCliente.addEventListener('click', saveCliente);
        
        busquedaCliente.addEventListener('input', (e) => {
            const term = e.target.value.toLowerCase();
            const filtered = currentClientes.filter(c => 
                c.nombre.toLowerCase().includes(term) || 
                c.cedula.toLowerCase().includes(term)
            );
            renderTable(filtered);
        });
    }
    
    let currentClientes = [];

    initElements();
    loadClientes();

    async function loadClientes() {
        try {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center"><i class="fa-solid fa-spinner fa-spin"></i> Cargando...</td></tr>';
            const res = await window.api.clientes.getAll();
            if(res.success) {
                currentClientes = res.data;
                renderTable(currentClientes);
            } else {
                tbody.innerHTML = `<tr><td colspan="5" class="text-center" style="color:var(--color-danger)">${res.message}</td></tr>`;
            }
        } catch(e) {
            console.error(e);
            tbody.innerHTML = `<tr><td colspan="5" class="text-center" style="color:var(--color-danger)">Error cargando clientes</td></tr>`;
        }
    }

    function renderTable(data) {
        tbody.innerHTML = '';
        if(data.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center">No hay clientes registrados</td></tr>';
            return;
        }

        data.forEach(cliente => {
            const tr = document.createElement('tr');
            
            const badgeClass = cliente.estado === 'activo' ? 'status-active' : 'status-inactive';
            const formatPhone = cliente.telefono ? cliente.telefono : '<span style="color:var(--color-text-muted)">N/A</span>';

            tr.innerHTML = `
                <td><strong>${cliente.nombre}</strong></td>
                <td>${cliente.cedula}</td>
                <td>${formatPhone}</td>
                <td><span class="status-badge ${badgeClass}">${cliente.estado.toUpperCase()}</span></td>
                <td>
                    <div class="action-btns">
                        <button class="btn-icon view" title="Ver Detalles/Membresía" data-id="${cliente.id}">
                            <i class="fa-solid fa-eye"></i>
                        </button>
                        <button class="btn-icon edit" title="Editar" data-id="${cliente.id}">
                            <i class="fa-solid fa-pen"></i>
                        </button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });

        // Bind Action Events
        document.querySelectorAll('.btn-icon.edit').forEach(btn => {
            btn.addEventListener('click', (e) => openModal(e.currentTarget.dataset.id));
        });
        
        // Navigation for details
        document.querySelectorAll('.btn-icon.view').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.dataset.id;
                // Store id in session storage to pass to next view
                sessionStorage.setItem('currentClienteId', id);
                
                // Manually load the details view into content area (bypassing normal nav click to preserve layout)
                const contentArea = document.getElementById('contentArea');
                contentArea.innerHTML = '<div class="loading-state"><i class="fa-solid fa-spinner fa-spin"></i> Cargando Perfil...</div>';
                
                fetch('./modules/clientes/detalle_ui.html')
                    .then(r => r.text())
                    .then(html => {
                        contentArea.innerHTML = html;
                        const event = new CustomEvent(`viewLoaded:clientes_detalle`);
                        document.dispatchEvent(event);
                    });
            });
        });
    }

    // Modal Logic
    function openModal(id = null) {
        formMsg.textContent = '';
        formCliente.reset();
        
        if (id) {
            // Edit Mode
            document.getElementById('modalTitle').textContent = 'Editar Cliente';
            const c = currentClientes.find(x => x.id.toString() === id.toString());
            if(c) {
                clienteIdInput.value = c.id;
                document.getElementById('nombre').value = c.nombre;
                document.getElementById('cedula').value = c.cedula;
                document.getElementById('telefono').value = c.telefono;
                document.getElementById('direccion').value = c.direccion;
                document.getElementById('sexo').value = c.sexo;
                document.getElementById('fecha_nac').value = c.fecha_nacimiento;
                document.getElementById('estado').value = c.estado;
            }
        } else {
            // New Mode
            document.getElementById('modalTitle').textContent = 'Nuevo Cliente';
            clienteIdInput.value = '';
            document.getElementById('estado').value = 'activo';
        }
        
        modalCliente.classList.add('active');
    }

    function closeModal() {
        modalCliente.classList.remove('active');
    }

    // Save Logic Function
    async function saveCliente(e) {
        e.preventDefault();
        
        // Basic Validation
        if(!document.getElementById('nombre').value || !document.getElementById('cedula').value) {
            formMsg.textContent = 'Nombre y Cédula son obligatorios';
            return;
        }

        const data = {
            nombre: document.getElementById('nombre').value,
            cedula: document.getElementById('cedula').value,
            telefono: document.getElementById('telefono').value,
            direccion: document.getElementById('direccion').value,
            sexo: document.getElementById('sexo').value,
            fecha_nacimiento: document.getElementById('fecha_nac').value,
            estado: document.getElementById('estado').value
        };

        const id = clienteIdInput.value;
        const btnOriginalText = btnGuardarCliente.innerHTML;
        btnGuardarCliente.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Guardando...';
        btnGuardarCliente.disabled = true;

        try {
            let res;
            if(id) {
                res = await window.api.clientes.update(id, data);
            } else {
                res = await window.api.clientes.create(data);
            }

            if(res.success) {
                closeModal();
                loadClientes(); // Reload table
            } else {
                formMsg.textContent = res.message;
            }
        } catch(error) {
            formMsg.textContent = 'Ocurrió un error inesperado.';
            console.error(error);
        } finally {
            btnGuardarCliente.innerHTML = btnOriginalText;
            btnGuardarCliente.disabled = false;
        }
    }

});
