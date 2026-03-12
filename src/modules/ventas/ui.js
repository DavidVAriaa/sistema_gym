document.addEventListener('viewLoaded:ventas', () => {

    // Global
    const formatCurrency = (val) => new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(val);
    
    // POS Elements
    const posProducts = document.getElementById('posProducts');
    const posSearch = document.getElementById('posSearch');
    const posCliente = document.getElementById('posCliente');
    const cartItemsDiv = document.getElementById('cartItems');
    const posTotal = document.getElementById('posTotal');
    const btnCobrar = document.getElementById('btnCobrar');
    const btnLimpiarCart = document.getElementById('btnLimpiarCart');
    
    // Historial Elements
    const tablaHistorial = document.getElementById('tablaHistorialVentas');

    // State
    let catalog = [];
    let cart = [];

    // Init
    initView();

    async function initView() {
        await loadCatalog();
        await loadClientes();
        await loadHistorial();
        setupTabs();
    }

    // --- POS LOGIC ---

    async function loadCatalog() {
        try {
            const res = await window.api.productos.getAll();
            if(res.success) {
                catalog = res.data;
                renderCatalog(catalog);
            }
        } catch(e) {
            console.error(e);
            posProducts.innerHTML = '<div style="grid-column: 1/-1; text-align:center; color:red;">Error cargando catálogo</div>';
        }
    }

    async function loadClientes() {
        try {
            const res = await window.api.clientes.getAll();
            if(res.success) {
                res.data.forEach(c => {
                    if (c.estado === 'activo') {
                        posCliente.innerHTML += `<option value="${c.id}">${c.nombre} (${c.cedula})</option>`;
                    }
                });
            }
        } catch(e) {}
    }

    function renderCatalog(items) {
        posProducts.innerHTML = '';
        if(items.length === 0) {
            posProducts.innerHTML = '<div style="grid-column: 1/-1; text-align:center;">No hay productos disponibles</div>';
            return;
        }

        items.forEach(p => {
            const outOfStock = p.stock <= 0;
            const div = document.createElement('div');
            div.className = `product-item ${outOfStock ? 'disabled' : ''}`;
            div.dataset.id = p.id;
            div.dataset.stock = p.stock;
            
            div.innerHTML = `
                <div class="product-name">${p.nombre}</div>
                <div class="product-price">${formatCurrency(p.precio)}</div>
                <div class="product-stock" style="color: ${outOfStock ? 'red' : 'inherit'}">Disp: ${p.stock}</div>
            `;

            if(!outOfStock) {
                div.addEventListener('click', () => addToCart(p));
            }
            posProducts.appendChild(div);
        });
    }

    function addToCart(prod) {
        const existing = cart.find(i => i.id_producto === prod.id);
        
        if (existing) {
            if (existing.cantidad < prod.stock) {
                existing.cantidad++;
                existing.subtotal = existing.cantidad * existing.precio;
            } else {
                // Stock limit visually indicated perhaps (alert omitted for neatness)
            }
        } else {
            cart.push({
                id_producto: prod.id,
                nombre: prod.nombre,
                precio: prod.precio,
                cantidad: 1,
                subtotal: prod.precio,
                maxStock: prod.stock
            });
        }
        renderCart();
    }

    function updateCartItem(id, change) {
        const itemIndex = cart.findIndex(i => i.id_producto === id);
        if (itemIndex > -1) {
            const item = cart[itemIndex];
            const newVal = item.cantidad + change;
            
            if (newVal <= 0) {
                cart.splice(itemIndex, 1);
            } else if (newVal <= item.maxStock) {
                item.cantidad = newVal;
                item.subtotal = item.cantidad * item.precio;
            }
            renderCart();
        }
    }

    function renderCart() {
        cartItemsDiv.innerHTML = '';
        let total = 0;

        if (cart.length === 0) {
            cartItemsDiv.innerHTML = `
                <div style="text-align:center; color: var(--color-text-muted); padding-top: 2rem;">
                    <i class="fa-solid fa-cart-shopping" style="font-size: 2rem; margin-bottom: 1rem; opacity: 0.5;"></i>
                    <p>El carrito está vacío</p>
                </div>`;
            btnCobrar.disabled = true;
            posTotal.textContent = '$0.00';
            return;
        }

        cart.forEach(item => {
            total += item.subtotal;
            const div = document.createElement('div');
            div.className = 'cart-item';
            div.innerHTML = `
                <div class="cart-item-info">
                    <div class="cart-item-title">${item.nombre}</div>
                    <div class="cart-item-controls">
                        <button onclick="updateCartState(${item.id_producto}, -1)"><i class="fa-solid fa-minus" style="font-size:0.6rem;"></i></button>
                        <span style="font-size: 0.875rem; min-width: 20px; text-align:center;">${item.cantidad}</span>
                        <button onclick="updateCartState(${item.id_producto}, 1)"><i class="fa-solid fa-plus" style="font-size:0.6rem;"></i></button>
                        <span style="font-size: 0.75rem; margin-left:10px; color:var(--color-text-muted)">x ${formatCurrency(item.precio)}</span>
                    </div>
                </div>
                <div class="cart-item-price">${formatCurrency(item.subtotal)}</div>
            `;
            cartItemsDiv.appendChild(div);
        });

        posTotal.textContent = formatCurrency(total);
        btnCobrar.disabled = false;
        
        // Expose function to global scope for the inline onclick handlers just for the cart items
        window.updateCartState = updateCartItem; 
    }

    posSearch.addEventListener('input', (e) => {
        const t = e.target.value.toLowerCase();
        const f = catalog.filter(p => p.nombre.toLowerCase().includes(t));
        renderCatalog(f);
    });

    btnLimpiarCart.addEventListener('click', () => {
        cart = [];
        renderCart();
    });

    btnCobrar.addEventListener('click', async () => {
        if(cart.length === 0) return;

        const total = cart.reduce((sum, i) => sum + i.subtotal, 0);
        const data = {
            id_cliente: posCliente.value === "" ? null : parseInt(posCliente.value),
            detalles: cart.map(c => ({
                id_producto: c.id_producto,
                cantidad: c.cantidad,
                precio: c.precio,
                subtotal: c.subtotal
            }))
        };

        const originalHtml = btnCobrar.innerHTML;
        btnCobrar.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Procesando...';
        btnCobrar.disabled = true;

        try {
            const res = await window.api.ventas.create(data);
            if(res.success) {
                cart = [];
                renderCart();
                await loadCatalog(); // Refresh stock
                await loadHistorial(); // Refresh history
                alert('Venta procesada con éxito!');
            } else {
                alert(res.message);
            }
        } catch(e) {
            console.error(e);
            alert('Error procesando venta');
        } finally {
            btnCobrar.innerHTML = originalHtml;
            btnCobrar.disabled = cart.length === 0;
        }
    });

    // --- TABLA HISTORIAL LOGIC ---
    
    async function loadHistorial() {
        try {
            const res = await window.api.ventas.getAll();
            if(res.success) {
                renderHistorial(res.data);
            }
        } catch(e) {
            console.error(e);
        }
    }

    function renderHistorial(data) {
        tablaHistorial.innerHTML = '';
        if(data.length === 0) {
            tablaHistorial.innerHTML = '<tr><td colspan="7" class="text-center">No hay ventas registradas</td></tr>';
            return;
        }

        data.forEach(v => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>#${v.id.toString().padStart(5,'0')}</td>
                <td>${v.fecha}</td>
                <td>${v.cliente_nombre || 'Consumidor Final'}</td>
                <td class="text-center">${v.total_items}</td>
                <td><strong>${formatCurrency(v.total)}</strong></td>
                <td><span class="status-badge status-active">COMPLETADA</span></td>
                <td>
                    <button class="btn-icon view-details" title="Ver Detalles" data-id="${v.id}">
                        <i class="fa-solid fa-eye"></i>
                    </button>
                    <button class="btn-icon" title="Imprimir Recibo" onclick="alert('Recibo: Próximamente')">
                        <i class="fa-solid fa-print"></i>
                    </button>
                </td>
            `;
            tablaHistorial.appendChild(tr);
        });

        document.querySelectorAll('.view-details').forEach(btn => {
            btn.addEventListener('click', (e) => showDetails(e.currentTarget.dataset.id));
        });
    }

    async function showDetails(id) {
        try {
            const res = await window.api.ventas.getDetails(id);
            if(res.success) {
                document.getElementById('mvId').textContent = id.toString().padStart(5,'0');
                const tbody = document.getElementById('mvTablaDetalles');
                tbody.innerHTML = '';
                
                res.data.forEach(d => {
                    tbody.innerHTML += `
                        <tr>
                            <td>${d.producto_nombre}</td>
                            <td>${d.cantidad}</td>
                            <td>${formatCurrency(d.precio_unitario)}</td>
                            <td><strong>${formatCurrency(d.subtotal)}</strong></td>
                        </tr>
                    `;
                });
                
                document.getElementById('modalVentaDetalle').classList.add('active');
            }
        } catch(e) {
            console.error(e);
        }
    }

    // --- TABS ---
    function setupTabs() {
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
                
                btn.classList.add('active');
                document.getElementById(btn.dataset.tab).classList.add('active');
            });
        });
    }
});
