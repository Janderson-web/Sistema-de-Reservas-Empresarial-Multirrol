/**
 * Gestor de Usuarios
 */

class UsuariosManager {
  constructor() {
    this.usuarios = storage.get(CONFIG.STORAGE_KEYS.USUARIOS, []);
  }

  /**
   * Obtener todos los usuarios
   */
  obtenerTodos() {
    return this.usuarios;
  }

  /**
   * Obtener usuarios por rol
   */
  obtenerPorRol(rol) {
    return this.usuarios.filter(u => u.rol === rol);
  }

  /**
   * Obtener usuario por ID
   */
  obtenerPorId(id) {
    return this.usuarios.find(u => u.id === id);
  }

  /**
   * Obtener usuario por email
   */
  obtenerPorEmail(email) {
    return this.usuarios.find(u => u.email === email);
  }

  /**
   * Crear usuario (solo admin)
   */
  crear(datosUsuario) {
    // Validar
    const validacion = Validators.validateUser(datosUsuario);
    if (!validacion.valid) {
      return { success: false, errors: validacion.errors };
    }

    // Verificar que email no exista
    if (this.obtenerPorEmail(datosUsuario.email)) {
      return { 
        success: false, 
        errors: ['El email ya está registrado'] 
      };
    }

    // Crear
    const nuevoUsuario = {
      id: Helpers.generateId(),
      nombre: datosUsuario.nombre,
      email: datosUsuario.email,
      telefono: datosUsuario.telefono,
      password: datosUsuario.password,
      rol: datosUsuario.rol || CONFIG.ROLES.CLIENTE,
      estado: 'activo',
      fechaRegistro: new Date().toISOString()
    };

    this.usuarios.push(nuevoUsuario);
    this.guardar();

    return { 
      success: true, 
      message: 'Usuario creado exitosamente',
      usuario: { ...nuevoUsuario, password: undefined }
    };
  }

  /**
   * Editar usuario
   */
  editar(usuarioId, datosActualizacion) {
    const usuario = this.obtenerPorId(usuarioId);
    if (!usuario) {
      return { success: false, message: 'Usuario no encontrado' };
    }

    // Permitir edición de ciertos campos
    const camposEditables = ['nombre', 'telefono', 'estado'];
    
    camposEditables.forEach(campo => {
      if (datosActualizacion.hasOwnProperty(campo)) {
        usuario[campo] = datosActualizacion[campo];
      }
    });

    this.guardar();

    return { 
      success: true, 
      message: 'Usuario actualizado',
      usuario: { ...usuario, password: undefined }
    };
  }

  /**
   * Activar usuario
   */
  activar(usuarioId) {
    const usuario = this.obtenerPorId(usuarioId);
    if (!usuario) {
      return { success: false, message: 'Usuario no encontrado' };
    }

    usuario.estado = 'activo';
    this.guardar();

    return { success: true, message: 'Usuario activado' };
  }

  /**
   * Desactivar usuario
   */
  desactivar(usuarioId) {
    const usuario = this.obtenerPorId(usuarioId);
    if (!usuario) {
      return { success: false, message: 'Usuario no encontrado' };
    }

    usuario.estado = 'inactivo';
    this.guardar();

    return { success: true, message: 'Usuario desactivado' };
  }

  /**
   * Eliminar usuario
   */
  eliminar(usuarioId) {
    const index = this.usuarios.findIndex(u => u.id === usuarioId);
    if (index === -1) {
      return { success: false, message: 'Usuario no encontrado' };
    }

    this.usuarios.splice(index, 1);
    this.guardar();

    return { success: true, message: 'Usuario eliminado' };
  }

  /**
   * Obtener estadísticas de usuarios
   */
  obtenerEstadisticas() {
    return {
      total: this.usuarios.length,
      activos: this.usuarios.filter(u => u.estado === 'activo').length,
      inactivos: this.usuarios.filter(u => u.estado === 'inactivo').length,
      porRol: {
        admins: this.obtenerPorRol(CONFIG.ROLES.ADMIN).length,
        operadores: this.obtenerPorRol(CONFIG.ROLES.OPERADOR).length,
        clientes: this.obtenerPorRol(CONFIG.ROLES.CLIENTE).length
      }
    };
  }

  /**
   * Guardar cambios
   */
  guardar() {
    storage.set(CONFIG.STORAGE_KEYS.USUARIOS, this.usuarios);
  }

  /**
   * Obtener usuarios activos
   */
  obtenerActivos() {
    return this.usuarios.filter(u => u.estado === 'activo');
  }

  /**
   * Buscar usuarios por nombre
   */
  buscar(termino) {
    const lower = termino.toLowerCase();
    return this.usuarios.filter(u => 
      u.nombre.toLowerCase().includes(lower) ||
      u.email.toLowerCase().includes(lower)
    );
  }
}

// Instancia global
const usuarios = new UsuariosManager();
