document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const errorMsg = document.getElementById('errorMsg');

    // Debug API
    console.log('API disponible:', window.api);

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const username = usernameInput.value.trim();
        const password = passwordInput.value;

        if (!username || !password) return;

        // Limpiar error previo
        errorMsg.classList.remove('active');
        errorMsg.textContent = '';

        try {
            const result = await window.api.usuarios.login(username, password);
            
            if (result.success) {
                // Save user session in localStorage to keep state in renderer
                localStorage.setItem('currentUser', JSON.stringify(result.user));
                
                // Navigate to main layout
                window.location.href = 'index.html';
            } else {
                showError(result.message);
            }
            
        } catch (error) {
            console.error('Error in login:', error);
            showError('Ocurrió un error al intentar iniciar sesión.');
        }
    });

    function showError(message) {
        errorMsg.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i> ${message}`;
        errorMsg.classList.add('active');
        // Shake animation could go here
    }
});
