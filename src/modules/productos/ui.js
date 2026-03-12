document.addEventListener('viewLoaded:productos', () => {

    const tbody = document.getElementById('tablaProductos');
    const busquedaProd = document.getElementById('busquedaProducto');
    
    // Modal
    const modalProd = document.getElementById('modalProducto');
    const btnNuevoProd = document.getElementById('btnNuevoProducto');
    const btnCerrarModalProd = document.getElementById('btnCerrarModalProd');
    const btnCancelarModalProd = document.getElementById('btnCancelarModalProd');
    const formProd = document.getElementById('formProducto');
    const prodIdInput = document.getElementById('prodId');
    const groupProdEstado = document.getElementById('groupProdEstado');
    const btnGuardarProd = document.getElementById('btnGuardarProd');
    const formProdMsg = document.getElementById('formProdMsg');

    let currentProductos = [];

    loadProductos();

    async function loadProductos() {
        try {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center"><i class="fa-solid fa-spinner fa-spin"></i> Cargando...</td></tr>';
            const res = await window.api.productos.getAll();
            
            if(res.success) {
                currentProductos = res.data;
                renderTable(currentProductos);
            } else {
                tbody.innerHTML = `<tr><td colspan="5" class="text-center" style="color:var(--color-danger)">${res.message}</td></tr>`;
            }
        } catch(e) {
            console.error(e);
            tbody.innerHTML = `<tr><td colspan="5" class="text-center" style="color:var(--color-danger)">Error cargando productos</td></tr>`;
        }
    }

    function renderTable(data) {
        tbody.innerHTML = '';
        if(data.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center">No hay productos registrados</td></tr>';
            return;
        }

        const formatCurrency = (val) => new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(val);

        data.forEach(p => {
            const tr = document.createElement('tr');
            const badgeClass = p.estado === 'activo' ? 'status-active' : 'status-inactive';
            const stockColor = p.stock <= 5 ? 'color: var(--color-danger); font-weight: bold;' : '';
            
            tr.innerHTML = `
                <td><strong>${p.nombre}</strong></td>
                <td>${formatCurrency(p.precio)}</td>
                <td style="${stockColor}">${p.stock}</td>
                <td><span class="status-badge ${badgeClass}">${p.estado.toUpperCase()}</span></td>
                <td>
                    <div class="action-btns">
                        <button class="btn-icon edit" title="Editar" data-id="${p.id}">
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
    }

    // Modal behavior
    function openModal(id = null) {
        formProdMsg.textContent = '';
        formProd.reset();
        
        if (id) {
            // Edit
            document.getElementById('modalTitleProd').textContent = 'Editar Producto';
            groupProdEstado.style.display = 'block';
            
            const p = currentProductos.find(x => x.id.toString() === id.toString());
            if(p) {
                prodIdInput.value = p.id;
                document.getElementById('prodNombre').value = p.nombre;
                document.getElementById('prodPrecio').value = p.precio;
                document.getElementById('prodStock').value = p.stock;
                document.getElementById('prodEstado').value = p.estado;
            }
        } else {
            // New
            document.getElementById('modalTitleProd').textContent = 'Nuevo Producto';
            groupProdEstado.style.display = 'none'; // Only active by default
            prodIdInput.value = '';
            document.getElementById('prodStock').value = '0';
        }
        
        modalProd.classList.add('active');
    }

    function closeModal() {
        modalProd.classList.remove('active');
    }

    btnNuevoProd.addEventListener('click', () => openModal());
    btnCerrarModalProd.addEventListener('click', closeModal);
    btnCancelarModalProd.addEventListener('click', (e) => { e.preventDefault(); closeModal(); });

    // Save
    btnGuardarProd.addEventListener('click', async (e) => {
        e.preventDefault();

        const id = prodIdInput.value;
        const nombre = document.getElementById('prodNombre').value.trim();
        const precio = document.getElementById('prodPrecio').value;
        const stock = document.getElementById('prodStock').value;
        
        if(!nombre || !precio || !stock) {
            formProdMsg.textContent = 'Complete los campos obligatorios (*)';
            return;
        }

        const data = {
            nombre,
            precio: parseFloat(precio),
            stock: parseInt(stock),
            estado: document.getElementById('prodEstado').value || 'activo'
        };

        const btnOriginalText = btnGuardarProd.innerHTML;
        btnGuardarProd.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Guardando...';
        btnGuardarProd.disabled = true;

        try {
            const res = id ? await window.api.productos.update(id, data) : await window.api.productos.create(data);
            
            if(res.success) {
                closeModal();
                loadProductos();
            } else {
                formProdMsg.textContent = res.message;
            }
        } catch(error) {
            formProdMsg.textContent = 'Error interno del sistema';
            console.error(error);
        } finally {
            btnGuardarProd.innerHTML = btnOriginalText;
            btnGuardarProd.disabled = false;
        }
    });

    // Filtering
    busquedaProd.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        const filtered = currentProductos.filter(p => 
            p.nombre.toLowerCase().includes(term)
        );
        renderTable(filtered);
    });

});
