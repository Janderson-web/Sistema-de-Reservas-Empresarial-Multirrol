/**
 * Sistema de Validaciones
 */

class Validators {
  /**
   * Validar correo electrónico
   */
  static isEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  }

  /**
   * Validar teléfono único (10+ dígitos)
   */
  static isPhone(phone) {
    const regex = /^\+?[\d\s\-\(\)]{10,}$/;
    return regex.test(phone.replace(/\s/g, ''));
  }

  /**
   * Validar contraseña (min 6 caracteres)
   */
  static isPassword(password) {
    return password && password.length >= 6;
  }

  /**
   * Validar que no esté vacío
   */
  static isNotEmpty(value) {
    return value && value.trim().length > 0;
  }

  /**
   * Validar que sea fecha futura
   */
  static isFutureDatetime(dateString, timeString) {
    const datetime = new Date(`${dateString}T${timeString}`);
    return datetime > new Date();
  }

  /**
   * Validar formato de fecha (YYYY-MM-DD)
   */
  static isValidDate(dateString) {
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date);
  }

  /**
   * Validar objeto de usuario
   */
  static validateUser(user) {
    const errors = [];

    if (!this.isNotEmpty(user.nombre)) {
      errors.push('Nombre es requerido');
    }

    if (!this.isEmail(user.email)) {
      errors.push('Email inválido');
    }

    if (!this.isPhone(user.telefono)) {
      errors.push('Teléfono inválido (mínimo 10 dígitos)');
    }

    if (!this.isPassword(user.password)) {
      errors.push('Contraseña debe tener mínimo 6 caracteres');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  /**
   * Validar objeto de reserva
   */
  static validateReserva(reserva) {
    const errors = [];

    if (!this.isNotEmpty(reserva.clienteNombre)) {
      errors.push('Nombre del cliente es requerido');
    }

    if (!this.isEmail(reserva.email)) {
      errors.push('Email inválido');
    }

    if (!this.isPhone(reserva.telefono)) {
      errors.push('Teléfono inválido');
    }

    if (!this.isValidDate(reserva.fecha)) {
      errors.push('Fecha inválida');
    }

    if (!this.isNotEmpty(reserva.hora)) {
      errors.push('Hora es requerida');
    }

    if (!reserva.servicioId) {
      errors.push('Servicio es requerido');
    }

    if (!this.isFutureDatetime(reserva.fecha, reserva.hora)) {
      errors.push('La fecha y hora deben ser futuras');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }
}
