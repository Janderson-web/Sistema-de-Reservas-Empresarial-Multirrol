/**
 * Sistema de Autenticación y Sesiones
 */

class AuthManager {
  constructor() {
    this.usuarioActual = null;
    this.cargarSesion();
  }

  /**
   * Registrar nuevo usuario
   */
  registrarCliente(userData) {
    // Validar datos
    const validacion = Validators.validateUser(userData);
    if (!validacion.valid) {
      return { success: false, errors: validacion.errors };
    }

    // Obtener usuarios existentes
    let usuarios = storage.get(CONFIG.STORAGE_KEYS.USUARIOS, []);

    // Verificar que email no exista
    if (usuarios.find(u => u.email === userData.email)) {
      return { 
        success: false, 
        errors: ['El email ya está registrado'] 
      };
    }

    // Crear nuevo usuario
    const nuevoUsuario = {
      id: Helpers.generateId(),
      nombre: userData.nombre,
      email: userData.email,
      telefono: userData.telefono,
      password: userData.password, // En producción, hasear con bcrypt
      rol: CONFIG.ROLES.CLIENTE,
      estado: 'activo',
      fechaRegistro: new Date().toISOString()
    };

    usuarios.push(nuevoUsuario);
    storage.set(CONFIG.STORAGE_KEYS.USUARIOS, usuarios);

    return { 
      success: true, 
      message: 'Usuario registrado exitosamente',
      usuario: { ...nuevoUsuario, password: undefined }
    };
  }

  /**
   * Iniciar sesión
   */
  login(email, password) {
    const usuarios = storage.get(CONFIG.STORAGE_KEYS.USUARIOS, []);
    const usuario = usuarios.find(u => u.email === email && u.password === password);

    if (!usuario) {
      return { 
        success: false, 
        message: 'Email o contraseña incorrectos' 
      };
    }

    if (usuario.estado !== 'activo') {
      return { 
        success: false, 
        message: 'Usuario inactivo. Contacte al administrador' 
      };
    }

    // Establecer sesión
    this.usuarioActual = usuario;
    const sesion = {
      usuarioId: usuario.id,
      email: usuario.email,
      rol: usuario.rol,
      nombreUsuario: usuario.nombre,
      loginTime: new Date().toISOString(),
      lastActivity: new Date().toISOString()
    };

    storage.set(CONFIG.STORAGE_KEYS.SESION, sesion);
    storage.set(CONFIG.STORAGE_KEYS.USUARIO_ACTUAL, usuario);

    console.log(`✓ Sesión iniciada para ${usuario.email} (${usuario.rol})`);

    return { 
      success: true, 
      message: 'Bienvenido',
      usuario: { ...usuario, password: undefined }
    };
  }

  /**
   * Cerrar sesión
   */
  logout() {
    this.usuarioActual = null;
    storage.remove(CONFIG.STORAGE_KEYS.SESION);
    storage.remove(CONFIG.STORAGE_KEYS.USUARIO_ACTUAL);
    console.log('✓ Sesión cerrada');
    // Redirigir al inicio. Si estamos dentro de la carpeta /pages/ subir al root.
    try {
      const path = window.location.pathname.replace(/\\\\/g, '/');
      if (path.includes('/pages/')) {
        window.location.href = '../index.html';
      } else {
        window.location.href = 'index.html';
      }
    } catch (e) {
      window.location.href = 'index.html';
    }
  }

  /**
   * Obtener usuario actual
   */
  getUsuarioActual() {
    return this.usuarioActual;
  }

  /**
   * Verificar si hay sesión activa
   */
  tieneSesion() {
    return this.usuarioActual !== null && storage.has(CONFIG.STORAGE_KEYS.SESION);
  }

  /**
   * Cargar sesión guardada
   */
  cargarSesion() {
    const sesion = storage.get(CONFIG.STORAGE_KEYS.SESION, null);
    if (sesion) {
      const usuario = storage.get(CONFIG.STORAGE_KEYS.USUARIO_ACTUAL, null);
      if (usuario) {
        this.usuarioActual = usuario;
        sesion.lastActivity = new Date().toISOString();
        storage.set(CONFIG.STORAGE_KEYS.SESION, sesion);
      }
    }
  }

  /**
   * Obtener rol del usuario actual
   */
  getRolActual() {
    return this.usuarioActual?.rol || null;
  }

  /**
   * Obtener ID del usuario actual
   */
  getIdActual() {
    return this.usuarioActual?.id || null;
  }

  /**
   * Cambiar contraseña
   */
  cambiarPassword(email, passwordActual, passwordNueva) {
    const usuarios = storage.get(CONFIG.STORAGE_KEYS.USUARIOS, []);
    const usuario = usuarios.find(u => u.email === email);

    if (!usuario) {
      return { success: false, message: 'Usuario no encontrado' };
    }

    if (usuario.password !== passwordActual) {
      return { success: false, message: 'Contraseña actual incorrecta' };
    }

    if (!Validators.isPassword(passwordNueva)) {
      return { 
        success: false, 
        message: 'Nueva contraseña debe tener mínimo 6 caracteres' 
      };
    }

    usuario.password = passwordNueva;
    storage.set(CONFIG.STORAGE_KEYS.USUARIOS, usuarios);

    return { success: true, message: 'Contraseña actualizada' };
  }

  /**
   * Restablecer contraseña (solo admin)
   */
  resetearPassword(usuarioId) {
    const usuarios = storage.get(CONFIG.STORAGE_KEYS.USUARIOS, []);
    const usuario = usuarios.find(u => u.id === usuarioId);

    if (!usuario) {
      return { success: false, message: 'Usuario no encontrado' };
    }

    const nuevaPassword = Helpers.generatePassword();
    usuario.password = nuevaPassword;
    storage.set(CONFIG.STORAGE_KEYS.USUARIOS, usuarios);

    return { 
      success: true, 
      message: 'Contraseña restablecida',
      nuevaPassword 
    };
  }
}

// Instancia global
const auth = new AuthManager();
