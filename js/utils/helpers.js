/**
 * Funciones Auxiliares Globales
 */

class Helpers {
  /**
   * Formatear fecha a español
   */
  static formatDate(dateString) {
    const options = { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    };
    return new Date(dateString).toLocaleDateString('es-ES', options);
  }

  /**
   * Formatear hora
   */
  static formatTime(timeString) {
    return timeString || '--:--';
  }

  /**
   * Formatear fecha y hora juntas
   */
  static formatDateTime(dateString, timeString) {
    return `${this.formatDate(dateString)} a las ${this.formatTime(timeString)}`;
  }

  /**
   * Obtener nombre del estado con clase CSS
   */
  static getEstadoInfo(estado) {
    const estados = {
      pendiente: { clase: 'bg-yellow-100 text-yellow-800', label: 'Pendiente' },
      confirmada: { clase: 'bg-green-100 text-green-800', label: 'Confirmada' },
      cancelada: { clase: 'bg-red-100 text-red-800', label: 'Cancelada' },
      completada: { clase: 'bg-blue-100 text-blue-800', label: 'Completada' }
    };
    return estados[estado] || { clase: 'bg-gray-100 text-gray-800', label: estado };
  }

  /**
   * Obtener nombre del rol
   */
  static getRolNombre(rol) {
    const roles = {
      admin: 'Administrador',
      operador: 'Operador',
      cliente: 'Cliente'
    };
    return roles[rol] || rol;
  }

  /**
   * Generar ID único
   */
  static generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  /**
   * Copiar al portapapeles
   */
  static copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
      this.showNotification('Copiado al portapapeles', 'success');
    });
  }

  /**
   * Mostrar notificación toast
   */
  static showNotification(message, type = 'info') {
    const container = document.getElementById('notification-container') || 
      this.createNotificationContainer();

    const toast = document.createElement('div');
    toast.className = `notification notification-${type}`;
    toast.textContent = message;

    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('show');
    }, 10);

    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => container.removeChild(toast), 300);
    }, 3000);
  }

  /**
   * Crear contenedor de notificaciones
   */
  static createNotificationContainer() {
    const container = document.createElement('div');
    container.id = 'notification-container';
    document.body.appendChild(container);
    return container;
  }

  /**
   * Esperar tiempo
   */
  static sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Obtener próximos 7 días en format YYYY-MM-DD
   */
  static getNext7Days() {
    const days = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() + i);
      days.push(date.toISOString().split('T')[0]);
    }
    return days;
  }

  /**
   * Validar que sea día hábil (lunes a viernes)
   */
  static isBusinessDay(dateString) {
    const date = new Date(dateString);
    const day = date.getDay();
    return day !== 0 && day !== 6; // No domingo (0) ni sábado (6)
  }

  /**
   * Obtener contraseña temporal
   */
  static generatePassword() {
    return Math.random().toString(36).slice(2, 10);
  }

  /**
   * Sanitizar entrada de HTML
   */
  static sanitizeHTML(text) {
    const map = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
  }

  /**
   * Decodificar HTML entities
   */
  static decodeHTML(text) {
    const textarea = document.createElement('textarea');
    textarea.innerHTML = text;
    return textarea.value;
  }

  /**
   * Calcular edad desde fecha de nacimiento
   */
  static calculateAge(birthDate) {
    const today = new Date();
    let age = today.getFullYear() - new Date(birthDate).getFullYear();
    const monthDiff = today.getMonth() - new Date(birthDate).getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < new Date(birthDate).getDate())) {
      age--;
    }
    return age;
  }

  /**
   * Sorter para arrays
   */
  static sortByProperty(array, property, order = 'asc') {
    return array.sort((a, b) => {
      if (order === 'asc') {
        return (a[property] > b[property]) ? 1 : -1;
      } else {
        return (a[property] < b[property]) ? 1 : -1;
      }
    });
  }

  /**
   * Filtrar array por múltiples propiedades
   */
  static filterByProperties(array, filters) {
    return array.filter(item => {
      return Object.keys(filters).every(key => 
        item[key] === filters[key]
      );
    });
  }
}
