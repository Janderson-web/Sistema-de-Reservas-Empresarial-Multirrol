/**
 * Componentes UI Reutilizables
 */

class UIComponents {
  /**
   * Badge de estado
   */
  static badgeEstado(estado) {
    const info = Helpers.getEstadoInfo(estado);
    return `<span class="inline-block px-3 py-1 text-sm font-semibold rounded-full ${info.clase}">${info.label}</span>`;
  }

  /**
   * Badge de rol
   */
  static badgeRol(rol) {
    const rolNombre = Helpers.getRolNombre(rol);
    const clases = {
      admin: 'bg-red-100 text-red-800',
      operador: 'bg-blue-100 text-blue-800',
      cliente: 'bg-green-100 text-green-800'
    };
    return `<span class="inline-block px-3 py-1 text-sm font-semibold rounded-full ${clases[rol] || 'bg-gray-100 text-gray-800'}">${rolNombre}</span>`;
  }

  /**
   * Card básica
   */
  static card(contenido, titulo = '', clase = '') {
    return `
      <div class="bg-white rounded-lg shadow-md p-6 ${clase}">
        ${titulo ? `<h3 class="text-lg font-semibold mb-4 text-gray-800">${titulo}</h3>` : ''}
        ${contenido}
      </div>
    `;
  }

  /**
   * Botón
   */
  static boton(texto, accion = '', tipo = 'primary', tamaño = 'md') {
    const estilos = {
      primary: 'bg-blue-600 hover:bg-blue-700 text-white',
      success: 'bg-green-600 hover:bg-green-700 text-white',
      danger: 'bg-red-600 hover:bg-red-700 text-white',
      warning: 'bg-yellow-600 hover:bg-yellow-700 text-white',
      secondary: 'bg-gray-600 hover:bg-gray-700 text-white'
    };

    const tamaños = {
      sm: 'px-3 py-1 text-sm',
      md: 'px-4 py-2 text-base',
      lg: 'px-6 py-3 text-lg'
    };

    return `
      <button 
        class="font-semibold rounded-lg transition duration-200 ${estilos[tipo]} ${tamaños[tamaño]}" 
        ${accion ? `onclick="${accion}"` : ''}
      >
        ${texto}
      </button>
    `;
  }

  /**
   * Alert
   */
  static alert(mensaje, tipo = 'info') {
    const estilos = {
      success: 'bg-green-50 border-l-4 border-green-500 text-green-700',
      error: 'bg-red-50 border-l-4 border-red-500 text-red-700',
      warning: 'bg-yellow-50 border-l-4 border-yellow-500 text-yellow-700',
      info: 'bg-blue-50 border-l-4 border-blue-500 text-blue-700'
    };

    return `
      <div class="p-4 rounded ${estilos[tipo]}">
        ${mensaje}
      </div>
    `;
  }

  /**
   * Modal básico
   */
  static crearModal(id, titulo, contenido, pie = '') {
    return `
      <div id="${id}" class="hidden fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
        <div class="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
          <div class="flex justify-between items-center pb-4 border-b">
            <h3 class="text-lg font-semibold text-gray-900">${titulo}</h3>
            <button onclick="document.getElementById('${id}').classList.add('hidden')" class="text-gray-400 hover:text-gray-600">
              <span class="text-2xl">&times;</span>
            </button>
          </div>
          <div class="mt-4">
            ${contenido}
          </div>
          ${pie ? `<div class="mt-6 flex justify-end space-x-3">${pie}</div>` : ''}
        </div>
      </div>
    `;
  }

  /**
   * Tabla de datos
   */
  static tabla(datos, columnas, acciones = null) {
    let html = `
      <div class="overflow-x-auto">
        <table class="min-w-full bg-white border-collapse border border-gray-300">
          <thead class="bg-gray-100">
            <tr>
    `;

    columnas.forEach(col => {
      html += `<th class="border border-gray-300 px-4 py-2 text-left font-semibold text-gray-700">${col.label}</th>`;
    });

    if (acciones) {
      html += `<th class="border border-gray-300 px-4 py-2 text-center font-semibold text-gray-700">Acciones</th>`;
    }

    html += `
            </tr>
          </thead>
          <tbody>
    `;

    datos.forEach((fila, index) => {
      html += '<tr class="hover:bg-gray-50">';

      columnas.forEach(col => {
        let valor = fila[col.key];
        if (col.render) {
          valor = col.render(valor, fila);
        }
        html += `<td class="border border-gray-300 px-4 py-2">${valor}</td>`;
      });

      if (acciones) {
        html += '<td class="border border-gray-300 px-4 py-2 text-center">';
        acciones.forEach(accion => {
          html += accion.render(fila, index);
        });
        html += '</td>';
      }

      html += '</tr>';
    });

    html += `
          </tbody>
        </table>
      </div>
    `;

    return html;
  }

  /**
   * Formulario
   */
  static iniciarFormulario(id, titulo) {
    return `
      <form id="${id}" class="space-y-4">
        <h3 class="text-lg font-semibold text-gray-900">${titulo}</h3>
    `;
  }

  /**
   * Campo de formulario
   */
  static campoFormulario(nombre, tipo = 'text', label = '', requerido = false, placeholder = '') {
    return `
      <div>
        <label for="${nombre}" class="block text-sm font-medium text-gray-700 mb-1">
          ${label || nombre} ${requerido ? '<span class="text-red-500">*</span>' : ''}
        </label>
        <input 
          type="${tipo}" 
          id="${nombre}" 
          name="${nombre}" 
          placeholder="${placeholder}" 
          ${requerido ? 'required' : ''}
          class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
        />
      </div>
    `;
  }

  /**
   * Select/Dropdown
   */
  static select(nombre, opciones, label = '', requerido = false) {
    let html = `
      <div>
        <label for="${nombre}" class="block text-sm font-medium text-gray-700 mb-1">
          ${label || nombre} ${requerido ? '<span class="text-red-500">*</span>' : ''}
        </label>
        <select 
          id="${nombre}" 
          name="${nombre}"
          ${requerido ? 'required' : ''}
          class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">-- Seleccionar --</option>
    `;

    opciones.forEach(opt => {
      html += `<option value="${opt.value}">${opt.label}</option>`;
    });

    html += `
        </select>
      </div>
    `;

    return html;
  }

  /**
   * Cerrar formulario
   */
  static cerrarFormulario() {
    return `</form>`;
  }

  /**
   * Spinner de carga
   */
  static spinner(id = 'spinner') {
    return `
      <div id="${id}" class="hidden flex justify-center items-center">
        <div class="animate-spin">
          <svg class="h-8 w-8 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </div>
      </div>
    `;
  }

  /**
   * Paginación
   */
  static paginacion(paginaActual, totalPaginas, onPageClick) {
    let html = `<div class="flex justify-center items-center space-x-2 mt-6">`;

    // Anterior
    if (paginaActual > 1) {
      html += `<button onclick="${onPageClick}(${paginaActual - 1})" class="px-3 py-1 border rounded hover:bg-gray-100">Anterior</button>`;
    }

    // Páginas
    for (let i = 1; i <= totalPaginas; i++) {
      const clase = i === paginaActual 
        ? 'px-3 py-1 bg-blue-600 text-white rounded'
        : 'px-3 py-1 border rounded hover:bg-gray-100';
      html += `<button onclick="${onPageClick}(${i})" class="${clase}">${i}</button>`;
    }

    // Siguiente
    if (paginaActual < totalPaginas) {
      html += `<button onclick="${onPageClick}(${paginaActual + 1})" class="px-3 py-1 border rounded hover:bg-gray-100">Siguiente</button>`;
    }

    html += `</div>`;
    return html;
  }

  /**
   * Gráfico simple (barras ASCII)
   */
  static graficoBarras(datos, ancho = 50) {
    const max = Math.max(...Object.values(datos));
    let html = '<div class="font-mono text-sm">';

    Object.entries(datos).forEach(([label, valor]) => {
      const porcentaje = (valor / max) * ancho;
      html += `
        <div class="mb-2">
          <div>${label}</div>
          <div class="flex items-center">
            <div class="w-${Math.ceil(porcentaje / 2)} h-6 bg-blue-500" style="width: ${porcentaje * 2}px;"></div>
            <span class="ml-2">${valor}</span>
          </div>
        </div>
      `;
    });

    html += '</div>';
    return html;
  }
}
