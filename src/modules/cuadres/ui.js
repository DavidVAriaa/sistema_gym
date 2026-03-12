document.addEventListener('viewLoaded:cuadres', () => {

    const formatCurrency = (val) => new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(val);

    // -- DIARIO Elements --
    const dateFilterDiario = document.getElementById('dateFilterDiario');
    const cdVentas = document.getElementById('cdVentas');
    const cdMembresias = document.getElementById('cdMembresias');
    const cdEntrenadores = document.getElementById('cdEntrenadores');
    const cdBalance = document.getElementById('cdBalance');
    const cdBalanceCard = document.getElementById('cdBalanceCard');
    const tablaHistorialDiario = document.getElementById('tablaHistorialDiario');
    const btnImprimirDiario = document.getElementById('btnImprimirDiario');

    // -- MENSUAL Elements --
    const selMes = document.getElementById('selMes');
    const selAnio = document.getElementById('selAnio');
    const btnRecalcularMensual = document.getElementById('btnRecalcularMensual');
    const cmIngresos = document.getElementById('cmIngresos');
    const cmEgresos = document.getElementById('cmEgresos');
    const cmBalance = document.getElementById('cmBalance');
    const cmBalanceCard = document.getElementById('cmBalanceCard');
    const tablaHistorialMensual = document.getElementById('tablaHistorialMensual');
    const btnImprimirMensual = document.getElementById('btnImprimirMensual');

    // Set Defaults
    const today = new Date();
    dateFilterDiario.value = today.toISOString().split('T')[0];
    
    selMes.value = today.getMonth() + 1; // 1-12
    const currentYear = today.getFullYear();
    for(let y = currentYear; y >= currentYear - 5; y--) {
        selAnio.innerHTML += `<option value="${y}">${y}</option>`;
    }
    selAnio.value = currentYear;

    // init procedures
    initDiario();
    initMensual();

    // --- DIARIO LOGIC ---

    async function initDiario() {
        await loadCuadreDiario(dateFilterDiario.value);
        await loadHistorialDiario();
    }

    async function loadCuadreDiario(fecha) {
        try {
            const res = await window.api.cuadres.getDiario(fecha);
            if(res.success) {
                const data = res.data;
                cdVentas.textContent = formatCurrency(data.total_ventas);
                cdMembresias.textContent = formatCurrency(data.total_membresias);
                cdEntrenadores.textContent = formatCurrency(data.total_entrenadores);
                cdBalance.textContent = formatCurrency(data.balance);
                
                cdBalanceCard.className = 'report-card ' + (data.balance >= 0 ? 'balance-positive' : 'balance-negative');
                cdBalance.className = 'rc-value ' + (data.balance >= 0 ? 'val-primary' : 'val-red');
            }
        } catch(e) { console.error('Error loading diario', e); }
    }

    async function loadHistorialDiario() {
        try {
            const res = await window.api.cuadres.getHistorialDiario();
            if(res.success) {
                tablaHistorialDiario.innerHTML = '';
                if(res.data.length === 0) {
                    tablaHistorialDiario.innerHTML = '<tr><td colspan="5" class="text-center">No hay registros</td></tr>';
                    return;
                }

                res.data.forEach(d => {
                    const ingresos = d.total_ventas + d.total_membresias;
                    const balClass = d.balance >= 0 ? 'val-green' : 'val-red';
                    
                    tablaHistorialDiario.innerHTML += `
                        <tr>
                            <td>${d.fecha}</td>
                            <td>${formatCurrency(ingresos)}</td>
                            <td>${formatCurrency(d.total_entrenadores)}</td>
                            <td class="${balClass}"><strong>${formatCurrency(d.balance)}</strong></td>
                            <td>
                                <button class="btn-icon" title="Ver Día" onclick="document.getElementById('dateFilterDiario').value='${d.fecha}'; document.getElementById('dateFilterDiario').dispatchEvent(new Event('change'))">
                                    <i class="fa-solid fa-eye"></i>
                                </button>
                            </td>
                        </tr>
                    `;
                });
            }
        } catch(e) { console.error('Error loading hist diario', e); }
    }

    dateFilterDiario.addEventListener('change', (e) => loadCuadreDiario(e.target.value));

    // --- MENSUAL LOGIC ---

    async function initMensual() {
        await loadCuadreMensual();
        await loadHistorialMensual();
    }

    async function loadCuadreMensual() {
        try {
            const mes = selMes.value;
            const anio = selAnio.value;
            const res = await window.api.cuadres.getMensual({mes, anio});
            
            if(res.success) {
                const data = res.data;
                cmIngresos.textContent = formatCurrency(data.total_ingresos);
                cmEgresos.textContent = formatCurrency(data.total_egresos);
                cmBalance.textContent = formatCurrency(data.balance_neto);
                
                cmBalanceCard.className = 'report-card ' + (data.balance_neto >= 0 ? 'balance-positive' : 'balance-negative');
                cmBalance.className = 'rc-value ' + (data.balance_neto >= 0 ? 'val-primary' : 'val-red');
            }
        } catch(e) { console.error('Error loading mensual', e); }
    }

    async function loadHistorialMensual() {
        try {
            const res = await window.api.cuadres.getHistorialMensual();
            if(res.success) {
                tablaHistorialMensual.innerHTML = '';
                if(res.data.length === 0) {
                    tablaHistorialMensual.innerHTML = '<tr><td colspan="4" class="text-center">No hay registros</td></tr>';
                    return;
                }

                const monthNames = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

                res.data.forEach(d => {
                    const balClass = d.balance_neto >= 0 ? 'val-green' : 'val-red';
                    
                    tablaHistorialMensual.innerHTML += `
                        <tr style="cursor: pointer;" onclick="document.getElementById('selMes').value='${d.mes}'; document.getElementById('selAnio').value='${d.anio}'; document.getElementById('btnRecalcularMensual').click();">
                            <td>${monthNames[parseInt(d.mes)-1]} / ${d.anio}</td>
                            <td>${formatCurrency(d.total_ingresos)}</td>
                            <td>${formatCurrency(d.total_egresos)}</td>
                            <td class="${balClass}"><strong>${formatCurrency(d.balance_neto)}</strong></td>
                        </tr>
                    `;
                });
            }
        } catch(e) { console.error('Error loading hist mensual', e); }
    }

    btnRecalcularMensual.addEventListener('click', async () => {
        await loadCuadreMensual();
        await loadHistorialMensual(); // In case a new month was generated
    });


    // --- TABS ---
    document.querySelectorAll('#cuadresTabs .tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('#cuadresTabs .tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('#tab-diario, #tab-mensual').forEach(c => c.classList.remove('active'));
            
            btn.classList.add('active');
            document.getElementById(btn.dataset.tab).classList.add('active');
        });
    });

    // Printers (Mocked for now)
    btnImprimirDiario.addEventListener('click', () => { alert('Funcionalidad de impresión en desarrollo...'); });
    btnImprimirMensual.addEventListener('click', () => { alert('Funcionalidad de impresión en desarrollo...'); });
});
