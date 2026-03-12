const dbModel = require('./model');

async function loginUser(username, password) {
  try {
    const user = await dbModel.getUserByUsername(username);
    
    if (!user) {
      return { success: false, message: 'Usuario o contraseña incorrectos', user: null };
    }

    if (user.estado !== 'activo') {
      return { success: false, message: 'Usuario inactivo. Contacte al administrador.', user: null };
    }

    // Direct comparison, normally bcrypt.compare
    if (user.password === password) {
      // Remove password from returned object
      const safeUser = { id: user.id, usuario: user.usuario, rol: user.rol };
      return { success: true, message: 'Login exitoso', user: safeUser };
    } else {
      return { success: false, message: 'Usuario o contraseña incorrectos', user: null };
    }
  } catch (error) {
    console.error('Login error:', error);
    return { success: false, message: 'Error interno del servidor', user: null };
  }
}

module.exports = {
  loginUser
};
