# 🏢 Sistema de Reservas Empresarial Multirrol

## 📋 Descripción General

Sistema completo de gestión de reservas para empresas de servicios, construido con **HTML5, CSS (Tailwind), JavaScript Vanilla y localStorage**. Soporta 3 roles diferentes con permisos específicos y control de acceso basado en roles (RBAC).

## ✨ Características Principales

### 👤 Roles del Sistema

#### 👨‍💼 **Administrador**
- ✅ Visualizar todas las reservas
- ✅ Cambiar estado de reservas
- ✅ Eliminar reservas
- ✅ Panel de estadísticas completo
- ✅ Gestionar usuarios (crear, editar, activar/desactivar)
- ✅ Ver agenda semanal
- ✅ Análisis de ingresos y clientes

#### 👷 **Operador**
- ✅ Confirmar reservas (cambiar de Pendiente a Confirmada)
- ✅ Reprogramar fechas/horas
- ✅ Consultar agenda diaria
- ✅ Ver mis reservas asignadas
- ✅ Tasa de completitud de trabajo

#### 👨‍💻 **Cliente**
- ✅ Registrarse y autenticarse
- ✅ Crear nuevas reservas
- ✅ Cancelar reservas propias
- ✅ Ver historial de reservas
- ✅ Consultar disponibilidad

### 📊 Funcionalidades

| Feature | Admin | Operador | Cliente |
|---------|-------|----------|---------|
| Ver todas las reservas | ✅ | ❌ | ❌ |
| Ver propias reservas | ✅ | ✅ | ✅ |
| Crear reservas | ✅ | ❌ | ✅ |
| Confirmar reservas | ✅ | ✅ | ❌ |
| Reprogramar | ✅ | ✅ | ❌ |
| Cancelar | ✅ | ❌ | ✅ (propias) |
| Eliminar | ✅ | ❌ | ❌ |
| Ver estadísticas | ✅ | ❌ | ❌ |
| Gestionar usuarios | ✅ | ❌ | ❌ |

## 🗂️ Estructura de Carpetas

```
Sistema de Reservas/
├── index.html                          # Página de login
├── css/
│   └── custom.css                      # Estilos (Tailwind + custom)
├── js/
│   ├── config.js                       # Configuración global
│   ├── auth/
│   │   ├── auth.js                    # Sistema de autenticación
│   │   └── rbac.js                    # Control de acceso por roles
│   ├── modules/
│   │   ├── reservas.js                # Gestor de reservas
│   │   ├── usuarios.js                # Gestor de usuarios
│   │   ├── agenda.js                  # Gestor de agenda
│   │   └── estadisticas.js            # Gestor de estadísticas
│   ├── ui/
│   │   └── components.js              # Componentes UI reutilizables
│   └── utils/
│       ├── storage.js                 # Wrapper de localStorage
│       ├── validators.js              # Validaciones
│       └── helpers.js                 # Funciones auxiliares
├── pages/
│   ├── admin-dashboard.html           # Dashboard administrador
│   ├── operador-dashboard.html        # Dashboard operador
│   └── cliente-dashboard.html         # Portal cliente
└── data/
    └── seed.json                      # Datos iniciales (opcional)
```

## 🚀 Instalación y Uso

### Requisitos
- Navegador moderno (Chrome, Firefox, Safari, Edge)
- Sin dependencias externas

### Pasos para Ejecutar

1. **Descargar/Clonar el proyecto**
   ```bash
   git clone <url-del-proyecto>
   cd Sistema-de-Reservas
   ```

2. **Abrir en navegador**
   ```bash
   # Opción 1: Click derecho > Abrir con navegador
   index.html
   
   # Opción 2: Servir localmente (recomendado)
   python -m http.server 8000
   # Luego ir a: http://localhost:8000
   ```

3. **Datos de Prueba**
   
   Al abrir por primera vez, el sistema crea automáticamente 3 usuarios de prueba:

   | Rol | Email | Contraseña |
   |-----|-------|-----------|
   | Admin | admin@empresa.com | admin123 |
   | Operador | operador@empresa.com | operador123 |
   | Cliente | cliente@empresa.com | cliente123 |

## 🔑 Conceptos Técnicos

### localStorage
- Almacenamiento persistente en el navegador
- Datos se guardan automáticamente
- Capacidad: ~5-10 MB por dominio
- No requiere backend

### Sistema de Autenticación
```javascript
// Login
auth.login(email, password);

// Logout
auth.logout();

// Verificar sesión
auth.tieneSesion();

// Obtener usuario actual
auth.getUsuarioActual();
```

### Control de Acceso (RBAC)
```javascript
// Verificar permisos
rbac.tienePermiso('crear_reservas');
rbac.esAdmin();
rbac.esCliente();

// Proteger rutas
verificarAcceso(); // Redirige si no hay sesión
```

### Estados de Reservas
- `pendiente` - Acaba de crearse, espera confirmación
- `confirmada` - Confirmada por operador
- `completada` - Reserva completada
- `cancelada` - Cancelada por usuario u admin

## 📊 Datos y Modelos

### Usuario
```javascript
{
  id: string,
  nombre: string,
  email: string,
  telefono: string,
  password: string,         // Nota: En producción, usar hash!
  rol: 'admin|operador|cliente',
  estado: 'activo|inactivo',
  fechaRegistro: ISO8601
}
```

### Reserva
```javascript
{
  id: string,
  clienteId: string,
  clienteNombre: string,
  email: string,
  telefono: string,
  servicioId: number,
  fecha: 'YYYY-MM-DD',
  hora: 'HH:MM',
  estado: 'pendiente|confirmada|completada|cancelada',
  notas: string,
  fechaCreacion: ISO8601,
  operadorId: string|null
}
```

### Servicio
```javascript
{
  id: number,
  nombre: string,
  duracion: number,         // minutos
  precio: number            // en pesos/dólares
}
```

## 🎨 Personalización

### Cambiar Colores Principales
Editar [`css/custom.css`](css/custom.css):
```css
:root {
  --color-primary: #2563eb;    /* Azul */
  --color-secondary: #64748b;  /* Gris */
  --color-success: #16a34a;    /* Verde */
  --color-danger: #dc2626;     /* Rojo */
  --color-warning: #ea580c;    /* Naranja */
}
```

### Agregar Nuevos Servicios
Editar [`js/config.js`](js/config.js):
```javascript
SERVICIOS: [
  { id: 1, nombre: 'Consultoría', duracion: 60, precio: 150 },
  // Agregar nuevos aquí
]
```

### Cambiar Horarios Disponibles
Editar [`js/config.js`](js/config.js):
```javascript
HORAS_DISPONIBLES: [
  '09:00', '09:30', '10:00', // ...
]
```

## 🔒 Seguridad (Importante)

### ⚠️ NOTA CRÍTICA PARA PRODUCCIÓN

Este es un **proyecto educativo/integrador**. NO usar en producción sin:

1. **Backend seguro** - Implementar servidor Node.js/Django/etc
2. **Autenticación segura** - JWT, OAuth, o similar
3. **Encriptación de contraseñas** - Usar bcrypt/argon2
4. **HTTPS** - Siempre usar conexión segura
5. **Validación servidor** - No solo cliente
6. **CORS/CSRF** - Protecciones necesarias
7. **Base de datos** - Usar DB real, no localStorage

## 📱 Responsividad

El sistema es **completamente responsive**:
- ✅ Desktop (1920px+)
- ✅ Tablets (768px-1024px)
- ✅ Mobile (320px-768px)

## 🧪 Testing

### Flujos de Prueba Recomendados

**Como Cliente:**
1. Login con cliente@empresa.com
2. Ver dashboard
3. Crear nueva reserva
4. Ver mis reservas
5. Cancelar una reserva
6. Logout

**Como Operador:**
1. Login con operador@empresa.com
2. Ver reservas pendientes
3. Confirmar una reserva
4. Reprogramar una reserva
5. Ver agenda diaria

**Como Admin:**
1. Login con admin@empresa.com
2. Ver dashboard con estadísticas
3. Gestionar usuarios
4. Ver/eliminar reservas
5. Consultar estadísticas avanzadas

## 🎯 Características Implementadas

### ✅ Core
- [x] Autenticación y manejo de sesiones
- [x] Control de acceso por roles (RBAC)
- [x] Sistema de reservas completo
- [x] Gestión de usuarios
- [x] Persistencia con localStorage
- [x] Validaciones

### ✅ UI/UX
- [x] Dashboard responsivo
- [x] Componentes reutilizables
- [x] Alertas y notificaciones
- [x] Formularios intuitivos
- [x] Tablas de datos dinámicas
- [x] Modales

### ✅ Funcionalidades
- [x] Crear/leer/actualizar/eliminar reservas
- [x] Confirmar y reprogramar
- [x] Agenda semanal y diaria
- [x] Estadísticas y reportes
- [x] Historial de reservas
- [x] Gestión de usuarios

### ⏳ Futuras Mejoras
- [ ] Backend GraphQL/REST
- [ ] Integración con bases de datos
- [ ] Notificaciones por email
- [ ] Integración con calendario
- [ ] Zonas horarias automáticas
- [ ] Multiidioma
- [ ] Tema oscuro
- [ ] Importar/exportar datos

## 📚 Utilidades y Funciones Principales

### AuthManager
```javascript
auth.registrarCliente(userData)      // Registrar nuevo cliente
auth.login(email, password)          // Iniciar sesión
auth.logout()                        // Cerrar sesión
auth.cambiarPassword(...)            // Cambiar contraseña
auth.resetearPassword(usuarioId)     // Reset contraseña (admin)
```

### ReservasManager
```javascript
reservas.crear(datos)                // Crear nueva reserva
reservas.obtenerTodas()              // Obtener todas
reservas.cambiarEstado(id, estado)   // Cambiar estado
reservas.reprogramar(id, fecha, hora)// Reprogramar
reservas.cancelar(id)                // Cancelar
reservas.obtenerEstadisticas()       // Stats
```

### RBACManager
```javascript
rbac.tienePermiso(permiso)          // Verificar permiso
rbac.esAdmin() / esOperador() / esCliente()
rbac.puedeVerReserva(reserva)       // Protección por propiedad
rbac.puedeCrearReserva()            // Verificar crear
```

### Helpers
```javascript
Helpers.formatDate(dateString)       // Formatear fecha
Helpers.getEstadoInfo(estado)        // Info del estado
Helpers.generateId()                 // ID único
Helpers.showNotification(msg, type)  // Notificaciones
Helpers.sanitizeHTML(text)           // Sanitizar HTML
```

## 🤝 Contribuciones

Si encuentras bugs o tienes sugerencias, abre un issue o pull request.

## 📄 Licencia

Este proyecto es para fines educativos. Úsalo libremente para aprender.

## 👨‍💻 Autor

Desarrollado como **Proyecto Integrador** de educación técnica.

---

**Versión:** 1.0.0  
**Última actualización:** Febrero 2026  
**Estado:** ✅ Completo y funcional

## 🆘 Soporte

### Problemas Comunes

**P: Los datos se pierden al recargar**
R: Verifica que localStorage esté habilitado en tu navegador.

**P: No puedo iniciar sesión**
R: Usa las credenciales de prueba o registra un nuevo usuario si es cliente.

**P: Las fechas no funcionan bien**
R: Asegúrate de usar formato YYYY-MM-DD para las fechas.

**P: Quiero usar esto en producción**
R: Necesitas implementar un backend seguro. Ver sección de Seguridad.

---

¡Gracias por usar el Sistema de Reservas! 🎉
