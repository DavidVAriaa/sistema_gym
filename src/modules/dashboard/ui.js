// Listening to the custom event triggered by app.js when route is loaded
document.addEventListener('viewLoaded:dashboard', () => {
    console.log('Dashboard logic initialized');
    
    // Elements
    const kpiClientes = document.getElementById('kpiClientes');
    const kpiVentas = document.getElementById('kpiVentas');
    const kpiVencidas = document.getElementById('kpiVencidas');
    const kpiPorVencer = document.getElementById('kpiPorVencer');
    const kpiTotalMes = document.getElementById('kpiTotalMes');

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(amount);
    };

    const loadStats = async () => {
        try {
            if (!window.api || !window.api.dashboard) {
                console.warn("API not available yet, using mock stats");
                return;
            }

            const response = await window.api.dashboard.getStats();
            
            if (response.success) {
                const stats = response.data;
                
                // Animate counting could go here
                kpiClientes.textContent = stats.clientesActivos;
                kpiVentas.textContent = formatCurrency(stats.ventasDelDia);
                kpiVencidas.textContent = stats.membresiasVencidas;
                kpiPorVencer.textContent = stats.membresiasPorVencer;
                kpiTotalMes.textContent = formatCurrency(stats.totalMes);
                
                if (stats.membresiasVencidas > 0) {
                    kpiVencidas.style.color = 'var(--color-danger)';
                }
            } else {
                console.error("Error loading stats:", response.message);
            }
        } catch (error) {
            console.error("Error invoking dashboard stats:", error);
        }
    };

    // Events
    document.getElementById('btnPaseLibre')?.addEventListener('click', () => {
        // Will be implemented when Pase Libre module is done
        alert('Funcionalidad Pase Manual / Libre en desarrollo');
    });

    document.getElementById('btnRegistrarVenta')?.addEventListener('click', () => {
        // Find the 'Ventas' nav item and click it
        document.querySelector('.nav-item[data-route="ventas"]')?.click();
    });

    // Initialize
    loadStats();
});
