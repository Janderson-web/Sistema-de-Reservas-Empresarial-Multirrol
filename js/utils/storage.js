/**
 * Sistema de Almacenamiento Seguro
 * Wrapper para localStorage con validación y manejo de errores
 */

class StorageManager {
  constructor() {
    this.prefix = 'reservas_app_';
  }

  /**
   * Guardar datos en localStorage
   * @param {string} key - Clave de almacenamiento
   * @param {*} value - Valor a guardar (se convierte a JSON)
   * @returns {boolean} - true si se guardó exitosamente
   */
  set(key, value) {
    try {
      const finalKey = this.prefix + key;
      const jsonValue = JSON.stringify(value);
      localStorage.setItem(finalKey, jsonValue);
      console.log(`✓ Storage: ${key} guardado`);
      return true;
    } catch (error) {
      console.error(`✗ Error guardando ${key}:`, error);
      return false;
    }
  }

  /**
   * Obtener datos de localStorage
   * @param {string} key - Clave de almacenamiento
   * @param {*} defaultValue - Valor por defecto si no existe
   * @returns {*} - Valor recuperado o default
   */
  get(key, defaultValue = null) {
    try {
      const finalKey = this.prefix + key;
      const item = localStorage.getItem(finalKey);
      
      if (item === null) {
        return defaultValue;
      }
      
      return JSON.parse(item);
    } catch (error) {
      console.error(`✗ Error leyendo ${key}:`, error);
      return defaultValue;
    }
  }

  /**
   * Eliminar un item de localStorage
   * @param {string} key - Clave a eliminar
   * @returns {boolean} - true si se eliminó
   */
  remove(key) {
    try {
      const finalKey = this.prefix + key;
      localStorage.removeItem(finalKey);
      console.log(`✓ Storage: ${key} eliminado`);
      return true;
    } catch (error) {
      console.error(`✗ Error eliminando ${key}:`, error);
      return false;
    }
  }

  /**
   * Limpiar todo el storage de la app
   * @returns {boolean}
   */
  clear() {
    try {
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key.startsWith(this.prefix)) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach(key => localStorage.removeItem(key));
      console.log('✓ Storage: Limpiado completamente');
      return true;
    } catch (error) {
      console.error('✗ Error limpiando storage:', error);
      return false;
    }
  }

  /**
   * Obtener todas las claves del storage
   * @returns {Array} - Array de claves
   */
  getAllKeys() {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key.startsWith(this.prefix)) {
        keys.push(key.replace(this.prefix, ''));
      }
    }
    return keys;
  }

  /**
   * Verificar si una clave existe
   * @param {string} key - Clave a verificar
   * @returns {boolean}
   */
  has(key) {
    return localStorage.getItem(this.prefix + key) !== null;
  }

  /**
   * Incrementar un contador numérico
   * @param {string} key - Clave del contador
   * @param {number} increment - Cantidad a incrementar (default 1)
   * @returns {number} - Nuevo valor
   */
  increment(key, increment = 1) {
    const current = this.get(key, 0);
    const newValue = current + increment;
    this.set(key, newValue);
    return newValue;
  }
}

// Instancia global
const storage = new StorageManager();
