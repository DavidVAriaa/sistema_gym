document.addEventListener('DOMContentLoaded', () => {
    // 1. Session Check
    const userData = localStorage.getItem('currentUser');
    if (!userData) {
        window.location.href = 'login.html';
        return;
    }
    
    try {
        const user = JSON.parse(userData);
        document.getElementById('userNameDisplay').textContent = user.usuario;
        document.getElementById('userRoleDisplay').textContent = user.rol.charAt(0).toUpperCase() + user.rol.slice(1);
    } catch (e) {
        console.error("Invalid user data in storage", e);
        localStorage.removeItem('currentUser');
        window.location.href = 'login.html';
    }

    // 2. Navigation Setup
    const navItems = document.querySelectorAll('.nav-item');
    const contentArea = document.getElementById('contentArea');
    const pageTitle = document.getElementById('pageTitle');
    
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const route = item.getAttribute('data-route');
            
            // Remove active class from all
            navItems.forEach(nav => nav.classList.remove('active'));
            // Add active class to clicked
            item.classList.add('active');
            
            // Update Title
            pageTitle.textContent = item.querySelector('span').textContent;
            
            // Load View (Placeholder logic until modules are built)
            loadView(route);
        });
    });

    // 3. Logout
    document.getElementById('btnLogout').addEventListener('click', () => {
        localStorage.removeItem('currentUser');
        window.location.href = 'login.html';
    });

    // 4. Clock
    const timeDisplay = document.getElementById('currentTime');
    function updateClock() {
        const now = new Date();
        timeDisplay.textContent = now.toLocaleString('es-ES', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric', 
            hour: '2-digit', 
            minute:'2-digit', 
            second:'2-digit' 
        });
    }
    setInterval(updateClock, 1000);
    updateClock();

    // 5. Initial Load (Default route: dashboard)
    loadView('dashboard');
    
    // View Loader Function
    function loadView(viewName) {
        contentArea.innerHTML = `<div class="loading-state"><i class="fa-solid fa-circle-notch fa-spin"></i> Cargando ${viewName}...</div>`;
        
        // Simulating fetch of remote templates (these will be built next)
        setTimeout(async () => {
            try {
                // We will fetch from modules/folder/ui.html
                const response = await fetch(`./modules/${viewName}/ui.html`);
                if(response.ok) {
                    const html = await response.text();
                    contentArea.innerHTML = html;
                    
                    // Dispatch custom event to initialize scripts inside the view
                    const event = new CustomEvent(`viewLoaded:${viewName}`);
                    document.dispatchEvent(event);
                } else {
                    // Fallback Mock UI
                    contentArea.innerHTML = `<div class="card"><h3 style="color:var(--color-text-main)">Not Implemented Yet</h3><p style="color:var(--color-text-muted)">Module: ${viewName}</p></div>`;
                }
            } catch (err) {
                console.error(`Error loading view: ${viewName}`, err);
                contentArea.innerHTML = `<div class="card"><h3 style="color:var(--color-danger)">Error loading view</h3><p>${err.message}</p></div>`;
            }
        }, 300); // Artificial delay to show transitions
    }

});
