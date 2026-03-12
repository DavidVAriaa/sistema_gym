document.addEventListener('viewLoaded:clientes_detalle', () => {
    
    // Check if an ID was passed (We'll use a global variable or storage for passing state)
    const clienteIdStr = sessionStorage.getItem('currentClienteId');
    if(!clienteIdStr) {
        // Fallback if accessed directly somehow
        document.querySelector('.nav-item[data-route="clientes"]').click();
        return;
    }
    const currentId = parseInt(clienteIdStr);
    let clienteData = null;

    // Elements
    const btnVolver = document.getElementById('btnVolverClientes');
    const formContacto = document.getElementById('formContactoEmergencia');
    const formMedica = document.getElementById('formInfoMedica');
    const msgExtraSave = document.getElementById('msgExtraSave');

    // Init
    loadClienteInfo();

    async function loadClienteInfo() {
        try {
            const res = await window.api.clientes.getById(currentId);
            if(res.success) {
                clienteData = res.data;
                populateHeader(clienteData);
                
                // Load Extras
                const extRes = await window.api.clientes.getExtras(currentId);
                if(extRes.success) {
                    populateExtras(extRes.data);
                }
            } else {
                alert('Error al cargar datos del cliente');
            }
        } catch(e) {
            console.error(e);
        }
    }

    function populateHeader(data) {
        document.getElementById('detalleNombre').textContent = data.nombre;
        document.getElementById('detalleId').textContent = data.id.toString().padStart(4,'0');
        document.getElementById('detalleCedula').textContent = data.cedula;
        document.getElementById('detalleRegistro').textContent = data.fecha_registro;
        
        const badge = document.getElementById('detalleEstado');
        badge.textContent = data.estado.toUpperCase();
        badge.className = 'status-badge ' + (data.estado === 'activo' ? 'status-active' : 'status-inactive');

        // General Tab Info
        document.getElementById('valTelefono').textContent = data.telefono || 'No registrado';
        document.getElementById('valSexo').textContent = data.sexo || 'No especificado';
        document.getElementById('valNacimiento').textContent = data.fecha_nacimiento || 'No registrada';
        document.getElementById('valDireccion').textContent = data.direccion || 'No registrada';
    }

    function populateExtras(extras) {
        if(extras.contacto) {
            document.getElementById('ce_nombre').value = extras.contacto.nombre || '';
            document.getElementById('ce_telefono').value = extras.contacto.telefono || '';
            document.getElementById('ce_parentesco').value = extras.contacto.parentesco || '';
        }
        
        if(extras.medica) {
            document.getElementById('im_lesiones').value = extras.medica.lesiones || '';
            document.getElementById('im_enfermedades').value = extras.medica.enfermedades || '';
            document.getElementById('im_alergias').value = extras.medica.alergias || '';
            document.getElementById('im_medicamentos').value = extras.medica.medicamentos || '';
            document.getElementById('im_observaciones').value = extras.medica.observaciones || '';
        }
    }

    // Tab Navigation
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
            
            btn.classList.add('active');
            document.getElementById(btn.dataset.tab).classList.add('active');
        });
    });

    // Save Handlers
    formContacto.addEventListener('submit', async (e) => {
        e.preventDefault();
        saveExtrasData();
    });

    formMedica.addEventListener('submit', async (e) => {
        e.preventDefault();
        saveExtrasData();
    });

    async function saveExtrasData() {
        const payload = {
            contacto: {
                nombre: document.getElementById('ce_nombre').value,
                telefono: document.getElementById('ce_telefono').value,
                parentesco: document.getElementById('ce_parentesco').value
            },
            medica: {
                lesiones: document.getElementById('im_lesiones').value,
                enfermedades: document.getElementById('im_enfermedades').value,
                alergias: document.getElementById('im_alergias').value,
                medicamentos: document.getElementById('im_medicamentos').value,
                observaciones: document.getElementById('im_observaciones').value
            }
        };

        try {
            const res = await window.api.clientes.saveExtras(currentId, payload);
            if(res.success) {
                msgExtraSave.textContent = "Datos guardados!";
                setTimeout(() => msgExtraSave.textContent = '', 3000);
            } else {
                alert(res.message);
            }
        } catch(e) {
            console.error(e);
            alert("Error al guardar información adicional");
        }
    }

    // Navigation Out
    btnVolver.addEventListener('click', () => {
        // Find main layout router and click Clientes
        document.querySelector('.nav-item[data-route="clientes"]')?.click();
    });

    document.getElementById('btnIrMembresias').addEventListener('click', () => {
        // Will go to Membresias but pre-selected with this Client ID
        // (Will implement when Membresias module is built)
        alert('Ir a módulo de membresías pre-seleccionando cliente ID: ' + currentId);
    });

});
