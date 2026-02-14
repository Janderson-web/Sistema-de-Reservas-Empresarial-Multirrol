/**
 * Gestor de Reservas
 */

class ReservasManager {
  constructor() {
    this.reservas = storage.get(CONFIG.STORAGE_KEYS.RESERVAS, []);
  }

  /**
   * Crear nueva reserva
   */
  crear(datosReserva) {
    // Validar datos
    const validacion = Validators.validateReserva(datosReserva);
    if (!validacion.valid) {
      return { success: false, errors: validacion.errors };
    }

    // Verificar disponibilidad
    const disponible = this.verificarDisponibilidad(
      datosReserva.fecha, 
      datosReserva.hora
    );
    if (!disponible) {
      return { 
        success: false, 
        errors: ['No hay disponibilidad en esa fecha y hora'] 
      };
    }

    // Crear reserva
    const nuevaReserva = {
      id: Helpers.generateId(),
      clienteId: datosReserva.clienteId || auth.getIdActual(),
      clienteNombre: datosReserva.clienteNombre,
      email: datosReserva.email,
      telefono: datosReserva.telefono,
      servicioId: datosReserva.servicioId,
      fecha: datosReserva.fecha,
      hora: datosReserva.hora,
      estado: CONFIG.ESTADOS.PENDIENTE,
      notas: datosReserva.notas || '',
      fechaCreacion: new Date().toISOString(),
      operadorId: null
    };

    this.reservas.push(nuevaReserva);
    this.guardar();

    console.log(`✓ Reserva creada: ${nuevaReserva.id}`);

    return { 
      success: true, 
      message: 'Reserva creada exitosamente',
      reserva: nuevaReserva
    };
  }

  /**
   * Obtener todas las reservas
   */
  obtenerTodas() {
    return this.reservas;
  }

  /**
   * Obtener reservas por usuarioId (cliente o operador)
   */
  obtenerPorUsuario(usuarioId) {
    return this.reservas.filter(r => r.clienteId === usuarioId || r.operadorId === usuarioId);
  }

  /**
   * Obtener reserva por ID
   */
  obtenerPorId(id) {
    return this.reservas.find(r => r.id === id);
  }

  /**
   * Obtener reservas por estado
   */
  obtenerPorEstado(estado) {
    return this.reservas.filter(r => r.estado === estado);
  }

  /**
   * Obtener reservas por fecha
   */
  obtenerPorFecha(fecha) {
    return this.reservas.filter(r => r.fecha === fecha);
  }

  /**
   * Obtener reservas en rango de fechas
   */
  obtenerPorRangoFechas(fechaInicio, fechaFin) {
    return this.reservas.filter(r => 
      r.fecha >= fechaInicio && r.fecha <= fechaFin
    );
  }

  /**
   * Cambiar estado de reserva
   */
  cambiarEstado(reservaId, nuevoEstado) {
    const reserva = this.obtenerPorId(reservaId);
    if (!reserva) {
      return { success: false, message: 'Reserva no encontrada' };
    }

    // Validar transición de estado
    const transicionesValidas = {
      pendiente: [CONFIG.ESTADOS.CONFIRMADA, CONFIG.ESTADOS.CANCELADA],
      confirmada: [CONFIG.ESTADOS.COMPLETADA, CONFIG.ESTADOS.CANCELADA],
      cancelada: [],
      completada: []
    };

    if (!transicionesValidas[reserva.estado].includes(nuevoEstado)) {
      return { 
        success: false, 
        message: `No se puede cambiar de ${reserva.estado} a ${nuevoEstado}` 
      };
    }

    // Cambiar estado
    reserva.estado = nuevoEstado;
    if (nuevoEstado === CONFIG.ESTADOS.CONFIRMADA) {
      reserva.operadorId = auth.getIdActual();
    }
    
    this.guardar();

    return { 
      success: true, 
      message: `Estado cambiado a ${nuevoEstado}`,
      reserva 
    };
  }

  /**
   * Reprogramar reserva
   */
  reprogramar(reservaId, nuevaFecha, nuevaHora) {
    const reserva = this.obtenerPorId(reservaId);
    if (!reserva) {
      return { success: false, message: 'Reserva no encontrada' };
    }

    if (reserva.estado === CONFIG.ESTADOS.CANCELADA) {
      return { success: false, message: 'No se puede reprogramar una reserva cancelada' };
    }

    // Validar disponibilidad
    const disponible = this.verificarDisponibilidad(nuevaFecha, nuevaHora);
    if (!disponible) {
      return { success: false, message: 'No hay disponibilidad en esa fecha y hora' };
    }

    reserva.fecha = nuevaFecha;
    reserva.hora = nuevaHora;
    this.guardar();

    return { 
      success: true, 
      message: 'Reserva reprogramada correctamente',
      reserva 
    };
  }

  /**
   * Cancelar reserva
   */
  cancelar(reservaId) {
    const reserva = this.obtenerPorId(reservaId);
    if (!reserva) {
      return { success: false, message: 'Reserva no encontrada' };
    }

    if (reserva.estado === CONFIG.ESTADOS.CANCELADA) {
      return { success: false, message: 'La reserva ya está cancelada' };
    }

    if (reserva.estado === CONFIG.ESTADOS.COMPLETADA) {
      return { success: false, message: 'No se puede cancelar una reserva completada' };
    }

    reserva.estado = CONFIG.ESTADOS.CANCELADA;
    this.guardar();

    return { 
      success: true, 
      message: 'Reserva cancelada',
      reserva 
    };
  }

  /**
   * Eliminar reserva (solo admin)
   */
  eliminar(reservaId) {
    const index = this.reservas.findIndex(r => r.id === reservaId);
    if (index === -1) {
      return { success: false, message: 'Reserva no encontrada' };
    }

    this.reservas.splice(index, 1);
    this.guardar();

    return { success: true, message: 'Reserva eliminada' };
  }

  /**
   * Verificar disponibilidad de fecha/hora
   */
  verificarDisponibilidad(fecha, hora, excludeReservaId = null) {
    const reservasEnFecha = this.reservas.filter(r => 
      r.fecha === fecha && 
      r.estado !== CONFIG.ESTADOS.CANCELADA &&
      r.id !== excludeReservaId
    );

    // Máximo 5 reservas por hora
    return reservasEnFecha.filter(r => r.hora === hora).length < 5;
  }

  /**
   * Obtener horas disponibles para una fecha
   */
  obtenerHorasDisponibles(fecha) {
    return CONFIG.HORAS_DISPONIBLES.filter(hora => 
      this.verificarDisponibilidad(fecha, hora)
    );
  }

  /**
   * Obtener resumen estadístico
   */
  obtenerEstadisticas() {
    const total = this.reservas.length;
    const porEstado = {
      pendiente: this.obtenerPorEstado(CONFIG.ESTADOS.PENDIENTE).length,
      confirmada: this.obtenerPorEstado(CONFIG.ESTADOS.CONFIRMADA).length,
      cancelada: this.obtenerPorEstado(CONFIG.ESTADOS.CANCELADA).length,
      completada: this.obtenerPorEstado(CONFIG.ESTADOS.COMPLETADA).length
    };

    const porServicio = {};
    CONFIG.SERVICIOS.forEach(servicio => {
      porServicio[servicio.nombre] = this.reservas.filter(
        r => r.servicioId === servicio.id
      ).length;
    });

    // Tasa de cumplimiento
    const tasaCumplimiento = total > 0 
      ? Math.round((porEstado.completada / total) * 100) 
      : 0;

    return {
      total,
      porEstado,
      porServicio,
      tasaCumplimiento,
      promedio: total / 7 // Aproximado por día
    };
  }

  /**
   * Guardar cambios en storage
   */
  guardar() {
    storage.set(CONFIG.STORAGE_KEYS.RESERVAS, this.reservas);
  }

  /**
   * Limpiar todas las reservas (para testing)
   */
  limpiar() {
    this.reservas = [];
    this.guardar();
  }

  /**
   * Obtener reservas cercanas (próximos 7 días)
   */
  obtenerProximas(dias = 7) {
    const hoy = new Date();
    const fecha = new Date(hoy);
    fecha.setDate(fecha.getDate() + dias);

    return this.reservas.filter(r => 
      r.fecha >= hoy.toISOString().split('T')[0] &&
      r.fecha <= fecha.toISOString().split('T')[0] &&
      r.estado !== CONFIG.ESTADOS.CANCELADA
    );
  }
}

// Instancia global
const reservas = new ReservasManager();
