/**
 * Gestor de Agenda
 */

class AgendaManager {
  constructor() {
    this.reservas = reservas; // Referencia al gestor de reservas
  }

  /**
   * Obtener agenda de un día
   */
  obtenerAgendaDia(fecha) {
    const reservasDia = this.reservas.obtenerPorFecha(fecha);
    
    // Agrupar por hora
    const agenda = {};
    CONFIG.HORAS_DISPONIBLES.forEach(hora => {
      agenda[hora] = {
        hora: hora,
        capacidad: 5,
        reservadas: reservasDia.filter(r => r.hora === hora).length,
        disponible: 5 - reservasDia.filter(r => r.hora === hora).length,
        reservas: reservasDia.filter(r => r.hora === hora)
      };
    });

    return agenda;
  }

  /**
   * Obtener agenda de una semana
   */
  obtenerAgendaSemana(fechaInicio) {
    const agenda = {};
    const fecha = new Date(fechaInicio);

    for (let i = 0; i < 7; i++) {
      const fechaStr = fecha.toISOString().split('T')[0];
      
      // Solo días hábiles
      if (Helpers.isBusinessDay(fechaStr)) {
        agenda[fechaStr] = this.obtenerAgendaDia(fechaStr);
      }

      fecha.setDate(fecha.getDate() + 1);
    }

    return agenda;
  }

  /**
   * Obtener próximos horarios disponibles
   */
  obtenerProximosHorarios(dias = 7) {
    const horarios = [];
    const fecha = new Date();
    fecha.setHours(0, 0, 0, 0);

    for (let i = 0; i < dias; i++) {
      const fechaStr = fecha.toISOString().split('T')[0];

      if (Helpers.isBusinessDay(fechaStr)) {
        const horasDisponibles = this.reservas.obtenerHorasDisponibles(fechaStr);
        
        horasDisponibles.forEach(hora => {
          horarios.push({
            fecha: fechaStr,
            hora: hora,
            fechaFormato: Helpers.formatDate(fechaStr),
            fechaHora: Helpers.formatDateTime(fechaStr, hora)
          });
        });
      }

      fecha.setDate(fecha.getDate() + 1);
    }

    return horarios;
  }

  /**
   * Obtener horarios ocupados de un día
   */
  obtenerHorariosOcupados(fecha) {
    const agenda = this.obtenerAgendaDia(fecha);
    return Object.values(agenda).filter(slot => slot.disponible === 0);
  }

  /**
   * Obtener carga de cada operador
   */
  obtenerCargaOperadores() {
    const todasReservas = this.reservas.obtenerTodas();
    const carga = {};

    todasReservas.forEach(reserva => {
      if (reserva.operadorId) {
        const operador = usuarios.obtenerPorId(reserva.operadorId);
        if (operador) {
          if (!carga[operador.id]) {
            carga[operador.id] = {
              operador: operador,
              total: 0,
              confirmadas: 0,
              completadas: 0
            };
          }
          carga[operador.id].total++;
          if (reserva.estado === CONFIG.ESTADOS.CONFIRMADA) {
            carga[operador.id].confirmadas++;
          }
          if (reserva.estado === CONFIG.ESTADOS.COMPLETADA) {
            carga[operador.id].completadas++;
          }
        }
      }
    });

    return Object.values(carga);
  }

  /**
   * Obtener operador con menor carga
   */
  obtenerOperadorMenosCargado() {
    const carga = this.obtenerCargaOperadores();
    if (carga.length === 0) return null;
    
    return carga.reduce((min, current) => 
      current.total < min.total ? current : min
    );
  }

  /**
   * Verificar conflictos de reservas para un operador
   */
  verificarConflictosOperador(operadorId, fecha, hora) {
    const todasReservas = this.reservas.obtenerTodas();
    // En este caso, permitimos múltiples reservas por hora
    // pero se podría implementar lógica de conflictos más compleja
    return false;
  }

  /**
   * Obtener resumen de disponibilidad
   */
  obtenerResumenDisponibilidad(dias = 7) {
    const fecha = new Date();
    fecha.setHours(0, 0, 0, 0);
    
    let totalSlots = 0;
    let slotsDisponibles = 0;

    for (let i = 0; i < dias; i++) {
      const fechaStr = fecha.toISOString().split('T')[0];

      if (Helpers.isBusinessDay(fechaStr)) {
        const horasDisponibles = this.reservas.obtenerHorasDisponibles(fechaStr);
        totalSlots += CONFIG.HORAS_DISPONIBLES.length;
        slotsDisponibles += horasDisponibles.length;
      }

      fecha.setDate(fecha.getDate() + 1);
    }

    return {
      total: totalSlots,
      disponibles: slotsDisponibles,
      ocupados: totalSlots - slotsDisponibles,
      porcentajeDisponible: totalSlots > 0 
        ? Math.round((slotsDisponibles / totalSlots) * 100)
        : 0
    };
  }
}

// Instancia global
const agenda = new AgendaManager();
