document.addEventListener('viewLoaded:membresias', () => {
    
    // UI Elements
    const tbody = document.getElementById('tablaMembresias');
    const busquedaMembresia = document.getElementById('busquedaMembresia');
    const filtroEstado = document.getElementById('filtroEstado');
    
    // Summaries
    const sumActivas = document.getElementById('sumActivas');
    const sumPorVencer = document.getElementById('sumPorVencer');
    const sumVencidas = document.getElementById('sumVencidas');
    
    // Modal
    const modalMem = document.getElementById('modalMembresia');
    const btnNuevaMem = document.getElementById('btnNuevaMembresia');
    const btnCerrarModalMem = document.getElementById('btnCerrarModalMem');
    const btnCancelarModalMem = document.getElementById('btnCancelarModalMem');
    const formMem = document.getElementById('formMembresia');
    const memClienteSelect = document.getElementById('memClienteSelect');
    const btnGuardarMem = document.getElementById('btnGuardarMembresia');
    const formMemMsg = document.getElementById('formMemMsg');

    let currentMembresias = [];

    // Navigation fallback
    const btnIrAClientesMem = document.getElementById('btnIrAClientesMem');
    if (btnIrAClientesMem) {
        btnIrAClientesMem.addEventListener('click', () => {
            document.querySelector('.nav-item[data-route="clientes"]').click();
        });
    }

    // init procedures
    runStatusCheck().then(() => {
        loadMembresias();
        loadClientesDropdown();
    });

    async function runStatusCheck() {
        if(window.api && window.api.membresias) {
            await window.api.membresias.checkStatus();
        }
    }

    async function loadMembresias() {
        try {
            tbody.innerHTML = '<tr><td colspan="7" class="text-center"><i class="fa-solid fa-spinner fa-spin"></i> Cargando...</td></tr>';
            const filtro = filtroEstado.value; // 'todas', 'activas', 'vencidas'
            const res = await window.api.membresias.getAll(filtro);
            
            if(res.success) {
                currentMembresias = res.data;
                renderTable(currentMembresias);
                updateSummaries(currentMembresias);
            } else {
                tbody.innerHTML = `<tr><td colspan="7" class="text-center" style="color:var(--color-danger)">Error: ${res.message}</td></tr>`;
            }
        } catch(e) {
            console.error(e);
            tbody.innerHTML = `<tr><td colspan="7" class="text-center" style="color:var(--color-danger)">Error cargando membresías</td></tr>`;
        }
    }

    async function loadClientesDropdown() {
        try {
            const res = await window.api.clientes.getAll();
            if(res.success) {
                memClienteSelect.innerHTML = '<option value="" disabled selected>Seleccione o busque un cliente...</option>';
                res.data.forEach(c => {
                    if (c.estado === 'activo') { // Only active clients can have memberships created directly
                        memClienteSelect.innerHTML += `<option value="${c.id}">${c.nombre} (${c.cedula})</option>`;
                    }
                });
            }
        } catch(e) {
            console.error('Error loading clients for dropdown', e);
        }
    }

    function renderTable(data) {
        tbody.innerHTML = '';
        if(data.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="text-center">No hay registros</td></tr>';
            return;
        }

        const formatCurrency = (val) => new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(val);

        data.forEach(m => {
            const tr = document.createElement('tr');
            const badgeClass = m.estado === 'activa' ? 'status-active' : 'status-inactive';
            
            tr.innerHTML = `
                <td><strong>${m.cliente_nombre}</strong></td>
                <td>${m.cliente_cedula}</td>
                <td style="text-transform: capitalize;">${m.tipo}</td>
                <td>${m.fecha_inicio}</td>
                <td><strong>${m.fecha_fin}</strong></td>
                <td><span class="status-badge ${badgeClass}">${m.estado.toUpperCase()}</span></td>
                <td>
                    <button class="btn-icon view-client" title="Ver Perfil" data-cid="${m.id_cliente}">
                        <i class="fa-solid fa-user"></i>
                    </button>
                    <!-- In the future, we can add a receipt printer button here -->
                </td>
            `;
            tbody.appendChild(tr);
        });

        // Event for viewing client
        document.querySelectorAll('.view-client').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const cid = e.currentTarget.dataset.cid;
                sessionStorage.setItem('currentClienteId', cid);
                
                // Transition to client profile
                const contentArea = document.getElementById('contentArea');
                contentArea.innerHTML = '<div class="loading-state"><i class="fa-solid fa-spinner fa-spin"></i> Cargando Perfil...</div>';
                fetch('./modules/clientes/detalle_ui.html')
                    .then(r => r.text())
                    .then(html => {
                        contentArea.innerHTML = html;
                        document.dispatchEvent(new CustomEvent('viewLoaded:clientes_detalle'));
                        // Select the client nav visually
                        document.querySelectorAll('.nav-item').forEach(nv => nv.classList.remove('active'));
                        document.querySelector('.nav-item[data-route="clientes"]').classList.add('active');
                    });
            });
        });
    }

    function updateSummaries(data) {
        // Since getMembresias is filtered if the user selected a filter, 
        // We'll calculate summaries from the array if filter is 'todas', 
        // otherwise they are partially accurate.
        // For a true dashboard we'd typically query the DB directly, but doing it array-based is fine for now
        let activas = 0;
        let vencidas = 0;
        let porVencer = 0;

        const today = new Date();
        const in5Days = new Date();
        in5Days.setDate(today.getDate() + 5);

        data.forEach(m => {
            if(m.estado === 'activa') activas++;
            if(m.estado === 'vencida') vencidas++;

            if(m.estado === 'activa') {
                const fin = new Date(m.fecha_fin);
                // IF between today and 5 days
                if(fin >= today && fin <= in5Days) {
                    porVencer++;
                }
            }
        });

        if (filtroEstado.value === 'todas') {
            sumActivas.textContent = activas;
            sumVencidas.textContent = vencidas;
            sumPorVencer.textContent = porVencer;
        } else {
            // Keep previous values visually or fetch explicitly via a separate model method.
            // For MVP, we will only update stats when "Todas" is selected to avoid confusion.
            if(filtroEstado.value === 'activas') sumActivas.textContent = activas;
            if(filtroEstado.value === 'vencidas') sumVencidas.textContent = vencidas;
        }
    }

    // Modal Logic
    function openModal() {
        formMemMsg.textContent = '';
        formMem.reset();
        modalMem.classList.add('active');
    }
    
    function closeModal() {
        modalMem.classList.remove('active');
    }

    btnNuevaMem.addEventListener('click', openModal);
    btnCerrarModalMem.addEventListener('click', closeModal);
    btnCancelarModalMem.addEventListener('click', (e) => { e.preventDefault(); closeModal(); });

    // Save
    btnGuardarMem.addEventListener('click', async (e) => {
        e.preventDefault();

        const id_cliente = memClienteSelect.value;
        const tipo = document.getElementById('memTipo').value;
        const precio = document.getElementById('memPrecio').value;

        if(!id_cliente || !tipo || !precio) {
            formMemMsg.textContent = 'Complete todos los campos requeridos (*)';
            return;
        }

        const data = {
            id_cliente: parseInt(id_cliente),
            tipo: tipo,
            precio: parseFloat(precio)
        };

        const btnOriginalText = btnGuardarMem.innerHTML;
        btnGuardarMem.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Registrando...';
        btnGuardarMem.disabled = true;

        try {
            const res = await window.api.membresias.create(data);
            if(res.success) {
                closeModal();
                loadMembresias();
                
                // Show notification or alert
                // alert('Membresía registrada exitosamente');
                
            } else {
                formMemMsg.textContent = res.message;
            }
        } catch(error) {
            formMemMsg.textContent = 'Error interno del sistema';
            console.error(error);
        } finally {
            btnGuardarMem.innerHTML = btnOriginalText;
            btnGuardarMem.disabled = false;
        }
    });

    // Filtering
    filtroEstado.addEventListener('change', loadMembresias);

    busquedaMembresia.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        const filtered = currentMembresias.filter(m => 
            m.cliente_nombre.toLowerCase().includes(term) || 
            m.cliente_cedula.toLowerCase().includes(term)
        );
        renderTable(filtered);
    });

});
