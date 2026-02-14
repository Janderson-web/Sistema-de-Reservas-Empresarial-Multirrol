/**
 * Configuración Global del Sistema
 */

const CONFIG = {
  APP_NAME: 'Sistema de Reservas Empresarial',
  APP_VERSION: '1.0.0',
  
  // Roles del sistema
  ROLES: {
    ADMIN: 'admin',
    OPERADOR: 'operador',
    CLIENTE: 'cliente'
  },

  // Estados de reserva
  ESTADOS: {
    PENDIENTE: 'pendiente',
    CONFIRMADA: 'confirmada',
    CANCELADA: 'cancelada',
    COMPLETADA: 'completada'
  },

  // Servicios disponibles
  SERVICIOS: [
    { id: 1, nombre: 'Consultoría', duracion: 60, precio: 150 },
    { id: 2, nombre: 'Desarrollo Web', duracion: 120, precio: 300 },
    { id: 3, nombre: 'Diseño Gráfico', duracion: 90, precio: 200 },
    { id: 4, nombre: 'Soporte Técnico', duracion: 30, precio: 75 },
    { id: 5, nombre: 'Capacitación', duracion: 180, precio: 400 }
  ],

  // Horas disponibles para reservas
  HORAS_DISPONIBLES: [
    '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
    '12:00', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00'
  ],

  // Claves de localStorage
  STORAGE_KEYS: {
    USUARIOS: 'usuarios',
    RESERVAS: 'reservas',
    USUARIO_ACTUAL: 'usuarioActual',
    SESION: 'sesion'
  },

  // Permisos por rol
  PERMISOS: {
    admin: [
      'ver_todas_reservas',
      'cambiar_estado',
      'eliminar_reservas',
      'crear_reservas',
      'cancelar_reservas',
      'ver_estadisticas',
      'gestionar_usuarios',
      'ver_agenda',
      'editar_usuarios',
      'crear_usuarios',
      'eliminar_usuarios'
    ],
    operador: [
      'ver_reservas_propias',
      'confirmar_reservas',
      'reprogramar',
      'ver_agenda',
      'ver_historial'
    ],
    cliente: [
      'crear_reservas',
      'ver_reservas_propias',
      'cancelar_propias_reservas',
      'ver_historial'
    ]
  }
};

// Exportar para módulos
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CONFIG;
}
