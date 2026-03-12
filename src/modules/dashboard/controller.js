const dashModel = require('./model');

async function loadDashboard() {
    try {
        const stats = await dashModel.getDashboardStats();
        return { success: true, data: stats };
    } catch (error) {
        console.error('Error loading dashboard stats:', error);
        return { success: false, message: 'Error cargando estadísticas del dashboard' };
    }
}

module.exports = {
    loadDashboard
};
