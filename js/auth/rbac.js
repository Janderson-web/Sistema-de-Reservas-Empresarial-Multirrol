/**
 * Control de Acceso Basado en Roles (RBAC)
 */

class RBACManager {
  constructor() {
    this.permisos = CONFIG.PERMISOS;
  }

  /**
   * Verificar si el usuario actual tiene el permiso
   */
  tienePermiso(permiso) {
    const rol = auth.getRolActual();
    if (!rol) return false;

    const permisosRol = this.permisos[rol] || [];
    return permisosRol.includes(permiso);
  }

  /**
   * Verificar si el usuario actual tiene alguno de los permisos
   */
  tieneAlgunoPermiso(permisos) {
    return permisos.some(permiso => this.tienePermiso(permiso));
  }

  /**
   * Verificar si el usuario actual tiene todos los permisos
   */
  tieneTodosPermisos(permisos) {
    return permisos.every(permiso => this.tienePermiso(permiso));
  }

  /**
   * Verificar si el usuario actual tiene un rol específico
   */
  esRol(rol) {
    return auth.getRolActual() === rol;
  }

  /**
   * Verificar si es admin
   */
  esAdmin() {
    return this.esRol(CONFIG.ROLES.ADMIN);
  }

  /**
   * Verificar si es operador
   */
  esOperador() {
    return this.esRol(CONFIG.ROLES.OPERADOR);
  }

  /**
   * Verificar si es cliente
   */
  esCliente() {
    return this.esRol(CONFIG.ROLES.CLIENTE);
  }

  /**
   * Verificar acceso a página
   */
  puedeAccederA(pagina) {
    const rol = auth.getRolActual();
    if (!rol) return false;

    const accesosPorPagina = {
      'admin-dashboard.html': [CONFIG.ROLES.ADMIN],
      'operador-dashboard.html': [CONFIG.ROLES.ADMIN, CONFIG.ROLES.OPERADOR],
      'cliente-dashboard.html': [CONFIG.ROLES.ADMIN, CONFIG.ROLES.CLIENTE]
    };

    const rolesPermitidos = accesosPorPagina[pagina] || [];
    return rolesPermitidos.includes(rol);
  }

  /**
   * Obtener permisos del rol actual
   */
  obtenerPermisosActuales() {
    const rol = auth.getRolActual();
    return this.permisos[rol] || [];
  }

  /**
   * Verificar si puede crear reserva
   */
  puedeCrearReserva(usuarioContext = null) {
    return this.tienePermiso('crear_reservas');
  }

  /**
   * Verificar si puede ver reserva (protección por propiedad)
   */
  puedeVerReserva(reserva) {
    if (this.esAdmin()) return true;
    if (this.tienePermiso('ver_todas_reservas')) return true;
    
    const usuarioActualId = auth.getIdActual();
    return reserva.clienteId === usuarioActualId || 
           reserva.operadorId === usuarioActualId;
  }

  /**
   * Verificar si puede eliminar reserva
   */
  puedeEliminarReserva(reserva) {
    if (this.esAdmin()) return true;
    if (this.tienePermiso('eliminar_reservas')) return true;
    
    const usuarioActualId = auth.getIdActual();
    return this.esCliente() && reserva.clienteId === usuarioActualId;
  }

  /**
   * Verificar si puede cambiar estado
   */
  puedeCambiarEstado(estadoNuevo) {
    if (this.esAdmin()) return true;
    if (this.esOperador()) {
      return estadoNuevo === CONFIG.ESTADOS.CONFIRMADA;
    }
    return false;
  }

  /**
   * Verificar si puede ver estadísticas
   */
  puedeVerEstadisticas() {
    return this.tienePermiso('ver_estadisticas');
  }

  /**
   * Verificar si puede gestionar usuarios
   */
  puedeGestionarUsuarios() {
    return this.tienePermiso('gestionar_usuarios');
  }

  /**
   * Verificar si puede ver agenda
   */
  puedeVerAgenda() {
    return this.tienePermiso('ver_agenda');
  }

  /**
   * Verificar si puede ver historial
   */
  puedeVerHistorial() {
    return this.tienePermiso('ver_historial');
  }

  /**
   * Middleware para proteger rutas
   */
  static protegerRuta(permiso) {
    return function() {
      if (!auth.tieneSesion()) {
        window.location.href = 'index.html';
        return false;
      }

      const rbac = new RBACManager();
      if (!rbac.tienePermiso(permiso)) {
        console.error(`✗ Acceso denegado: ${permiso}`);
        window.location.href = 'index.html';
        return false;
      }

      return true;
    };
  }
}

// Instancia global
const rbac = new RBACManager();

/**
 * Verificar acceso al cargar página
 */
function verificarAcceso() {
  if (!auth.tieneSesion()) {
    window.location.href = 'index.html';
  }
}
