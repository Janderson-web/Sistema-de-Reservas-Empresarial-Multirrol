/**
 * Gestor de Estadísticas y Reportes
 */

class EstadisticasManager {
  constructor() {
    this.reservas = reservas;
    this.usuarios = usuarios;
  }

  /**
   * Obtener resumen general
   */
  obtenerResumenGeneral() {
    const estadisticasReservas = this.reservas.obtenerEstadisticas();
    const estadisticasUsuarios = this.usuarios.obtenerEstadisticas();
    const disponibilidad = agenda.obtenerResumenDisponibilidad();

    return {
      reservas: estadisticasReservas,
      usuarios: estadisticasUsuarios,
      disponibilidad: disponibilidad,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Obtener reportes por período
   */
  obtenerReportePeriodo(fechaInicio, fechaFin) {
    const reservasEnPeriodo = this.reservas.obtenerPorRangoFechas(fechaInicio, fechaFin);

    return {
      periodo: {
        inicio: fechaInicio,
        fin: fechaFin
      },
      total: reservasEnPeriodo.length,
      porEstado: {
        pendiente: reservasEnPeriodo.filter(r => r.estado === CONFIG.ESTADOS.PENDIENTE).length,
        confirmada: reservasEnPeriodo.filter(r => r.estado === CONFIG.ESTADOS.CONFIRMADA).length,
        cancelada: reservasEnPeriodo.filter(r => r.estado === CONFIG.ESTADOS.CANCELADA).length,
        completada: reservasEnPeriodo.filter(r => r.estado === CONFIG.ESTADOS.COMPLETADA).length
      },
      ingresos: this.calcularIngresos(reservasEnPeriodo)
    };
  }

  /**
   * Calcular ingresos por servicios
   */
  calcularIngresos(reservasLista = null) {
    const lista = reservasLista || this.reservas.obtenerTodas();
    const ingresos = {};
    let totalIngresos = 0;

    lista.forEach(reserva => {
      if (reserva.estado === CONFIG.ESTADOS.COMPLETADA) {
        const servicio = CONFIG.SERVICIOS.find(s => s.id === reserva.servicioId);
        if (servicio) {
          if (!ingresos[servicio.nombre]) {
            ingresos[servicio.nombre] = {
              cantidad: 0,
              ingresos: 0
            };
          }
          ingresos[servicio.nombre].cantidad++;
          ingresos[servicio.nombre].ingresos += servicio.precio;
          totalIngresos += servicio.precio;
        }
      }
    });

    return {
      porServicio: ingresos,
      totalIngresos: totalIngresos
    };
  }

  /**
   * Obtener rendimiento por servicio
   */
  obtenerRendimientoPorServicio() {
    const todasReservas = this.reservas.obtenerTodas();
    const rendimiento = {};

    CONFIG.SERVICIOS.forEach(servicio => {
      const reservasServicio = todasReservas.filter(r => r.servicioId === servicio.id);
      
      if (reservasServicio.length > 0) {
        rendimiento[servicio.nombre] = {
          total: reservasServicio.length,
          completadas: reservasServicio.filter(r => r.estado === CONFIG.ESTADOS.COMPLETADA).length,
          confirmadas: reservasServicio.filter(r => r.estado === CONFIG.ESTADOS.CONFIRMADA).length,
          pendientes: reservasServicio.filter(r => r.estado === CONFIG.ESTADOS.PENDIENTE).length,
          canceladas: reservasServicio.filter(r => r.estado === CONFIG.ESTADOS.CANCELADA).length,
          tasaCompletitud: Math.round(
            (reservasServicio.filter(r => r.estado === CONFIG.ESTADOS.COMPLETADA).length / 
            reservasServicio.length) * 100
          )
        };
      }
    });

    return rendimiento;
  }

  /**
   * Obtener clientes más activos
   */
  obtenerClientesMasActivos(limite = 10) {
    const todasReservas = this.reservas.obtenerTodas();
    const clientesActivos = {};

    todasReservas.forEach(reserva => {
      if (!clientesActivos[reserva.clienteId]) {
        clientesActivos[reserva.clienteId] = {
          clienteId: reserva.clienteId,
          clienteNombre: reserva.clienteNombre,
          email: reserva.email,
          total: 0,
          estado: {}
        };
      }
      clientesActivos[reserva.clienteId].total++;
      clientesActivos[reserva.clienteId].estado[reserva.estado] = 
        (clientesActivos[reserva.clienteId].estado[reserva.estado] || 0) + 1;
    });

    return Object.values(clientesActivos)
      .sort((a, b) => b.total - a.total)
      .slice(0, limite);
  }

  /**
   * Obtener operadores con mejor desempeño
   */
  obtenerOperadoresDestacados() {
    const carga = agenda.obtenerCargaOperadores();
    
    return carga.map(op => ({
      operadorId: op.operador.id,
      operadorNombre: op.operador.nombre,
      total: op.total,
      confirmadas: op.confirmadas,
      completadas: op.completadas,
      tasaCompletitud: op.total > 0 
        ? Math.round((op.completadas / op.total) * 100)
        : 0
    })).sort((a, b) => b.completadas - a.completadas);
  }

  /**
   * Obtener tendencias por día de la semana
   */
  obtenerTendenciasPorDia() {
    const todasReservas = this.reservas.obtenerTodas();
    const dias = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
    const tendencias = {};

    dias.forEach(dia => tendencias[dia] = 0);

    todasReservas.forEach(reserva => {
      const fecha = new Date(reserva.fecha);
      const dia = dias[fecha.getDay()];
      if (dia) tendencias[dia]++;
    });

    return tendencias;
  }

  /**
   * Obtener análisis de cancelaciones
   */
  obtenerAnalisisCancelaciones() {
    const todasReservas = this.reservas.obtenerTodas();
    const canceladas = todasReservas.filter(r => r.estado === CONFIG.ESTADOS.CANCELADA);

    return {
      total: canceladas.length,
      porcentaje: todasReservas.length > 0 
        ? Math.round((canceladas.length / todasReservas.length) * 100)
        : 0,
      porServicio: this.agruparPorServicio(canceladas),
      promedioDiasAntesCancelacion: this.calcularPromedioAntelacion(canceladas)
    };
  }

  /**
   * Agrupar reservas por servicio
   */
  agruparPorServicio(reservasLista) {
    const agrupado = {};

    reservasLista.forEach(reserva => {
      const servicio = CONFIG.SERVICIOS.find(s => s.id === reserva.servicioId);
      if (servicio) {
        agrupado[servicio.nombre] = (agrupado[servicio.nombre] || 0) + 1;
      }
    });

    return agrupado;
  }

  /**
   * Calcular promedio de días con antelación
   */
  calcularPromedioAntelacion(reservasLista) {
    if (reservasLista.length === 0) return 0;

    const suma = reservasLista.reduce((acc, reserva) => {
      const fechaReserva = new Date(reserva.fecha);
      const fechaCreacion = new Date(reserva.fechaCreacion);
      const dias = Math.floor((fechaReserva - fechaCreacion) / (1000 * 60 * 60 * 24));
      return acc + dias;
    }, 0);

    return Math.round(suma / reservasLista.length);
  }

  /**
   * Exportar datos para análisis
   */
  exportarDatos() {
    return {
      resumen: this.obtenerResumenGeneral(),
      reportePeriodo: this.obtenerReportePeriodo(
        new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0],
        new Date().toISOString().split('T')[0]
      ),
      ingresos: this.calcularIngresos(),
      rendimientoPorServicio: this.obtenerRendimientoPorServicio(),
      clientesMasActivos: this.obtenerClientesMasActivos(),
      operadoresDestacados: this.obtenerOperadoresDestacados(),
      tendencias: this.obtenerTendenciasPorDia(),
      cancelaciones: this.obtenerAnalisisCancelaciones(),
      timestamp: new Date().toISOString()
    };
  }
}

// Instancia global
const estadisticas = new EstadisticasManager();
