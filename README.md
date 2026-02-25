# International Photography Awards (IPA)
## Plataforma de Concurso de Fotografía - Versión Empresarial

🌐 **Demo en vivo**: https://photo-contests.netlify.app/

---

## 📋 Resumen del Producto

Plataforma completa para gestión de concursos internacionales de fotografía, lista para operar como negocio real. Incluye sistema de inscripciones, pagos, evaluación por jurado y panel de administración.

---

## ✨ Funcionalidades

### 1. Landing Page Premium
- Hero fullscreen con diseño tipo Sony/Apple
- Galería destacada de trabajos premiados
- Información de categorías y premios ($100K)
- Calendario de fechas importantes

### 2. Sistema de Usuarios
- Registro de fotógrafos
- Login con roles (fotógrafo, jurado, admin)
- Perfil editable con biografía
- Persistencia en localStorage

### 3. Subida de Fotografías
- Drag & drop para subir fotos
- Validación de tamaño (max 10MB)
- Vista previa antes de subir
- Selección de categoría
- Precios dinámicos (Early Bird: $25)

### 4. Sistema de Pagos (Simulado)
- Integración lista para Stripe/PayPal
- Precios escalonados por fecha
- Historial de pagos
- Estados: pendiente, completado, fallido

### 5. Panel de Administración
- Dashboard con estadísticas en tiempo real
- Gestión de usuarios (activar/bloquear/eliminar)
- Gestión de fotos (aprobar/eliminar)
- Exportación de datos (JSON)
- Ranking por categoría

### 6. Panel de Jurado
- Vista de fotos por categoría
- Sistema de puntuación 1-10
- Comentarios opcionales
- Progreso de evaluación
- Fotos marcadas como votadas

### 7. Ranking Automático
- Top por categoría
- Ganadores generales
- Actualización en tiempo real
- Visualización de puntuaciones

### 8. Sistema de Emails (Simulado)
- Confirmación de registro
- Confirmación de pago
- Notificaciones de selección
- Preparado para SendGrid/AWS SES

---

## 🏗 Estructura del Proyecto

```
photo-contest/
├── index.html              # Landing page
├── css/
│   ├── main.css           # Estilos principales
│   ├── auth.css           # Login/Register
│   ├── dashboard.css      # Dashboard fotógrafo
│   ├── admin.css          # Panel admin
│   └── judge.css          # Panel jurado
├── js/
│   └── main.js            # Backend simulado + lógica
├── pages/
│   ├── login.html         # Iniciar sesión
│   ├── register.html      # Registro
│   ├── dashboard.html     # Dashboard fotógrafo
│   ├── admin.html         # Panel admin
│   └── judge.html         # Panel jurado
└── README.md
```

---

## 🔧 Stack Técnico

- **Frontend**: HTML5, CSS3 (Flexbox/Grid), JavaScript ES6+
- **Backend Simulado**: localStorage (preparado para Node.js/Firebase)
- **Diseño**: Mobile-first, accesible, estética premium
- **Persistencia**: localStorage (datos se mantienen entre sesiones)

---

## 🚀 Cuentas de Demo

### Admin
- Email: `admin@ipa.com`
- Password: `admin123`

### Jurado
- Email: `judge1@ipa.com`
- Password: `judge123`

### Fotógrafo (crear nueva cuenta)
- Registro disponible en `/pages/register.html`

---

## 📦 Preparado para Integración Real

### Stripe (Pagos)
```javascript
// En js/main.js, descomentar:
const CONFIG = {
    PAYMENT: {
        STRIPE_PUBLIC_KEY: 'pk_live_...',
        // STRIPE_SECRET_KEY va en el backend
    }
};
```

### Firebase (Base de datos)
```javascript
// Reemplazar DB.* con:
import { getFirestore, collection, doc, setDoc } from 'firebase/firestore';
const db = getFirestore(app);
```

### Cloudinary (Imágenes)
```javascript
// Configurar en CONFIG.CLOUDINARY:
CLOUD_NAME: 'tu-cloud-name',
UPLOAD_PRESET: 'tu-preset'
```

### SendGrid (Emails)
```javascript
// En Email.send(), integrar:
import sgMail from '@sendgrid/mail';
sgMail.setApiKey(process.env.SENDGRID_API_KEY);
```

---

## 📊 Modelo de Datos

### Usuario
```javascript
{
    id: string,
    email: string,
    password: string, // hash
    name: string,
    role: 'photographer' | 'judge' | 'admin',
    country: string,
    bio: string,
    createdAt: timestamp,
    isActive: boolean
}
```

### Foto
```javascript
{
    id: string,
    userId: string,
    title: string,
    description: string,
    category: string,
    imageUrl: string,
    thumbnailUrl: string,
    isPaid: boolean,
    isApproved: boolean,
    averageScore: number,
    voteCount: number,
    uploadedAt: timestamp
}
```

### Pago
```javascript
{
    id: string,
    userId: string,
    photoId: string,
    amount: number,
    currency: 'USD',
    status: 'pending' | 'completed' | 'failed',
    stripePaymentIntentId: string, // para Stripe
    createdAt: timestamp
}
```

### Voto
```javascript
{
    id: string,
    judgeId: string,
    photoId: string,
    score: number, // 1-10
    comment: string,
    createdAt: timestamp
}
```

---

## 🎯 Roadmap para Producción

1. **Backend Node.js**
   - API REST con Express
   - Autenticación JWT
   - Middleware de roles

2. **Base de datos PostgreSQL/MongoDB**
   - Migrar desde localStorage
   - Índices optimizados
   - Backups automáticos

3. **Integración Stripe**
   - Checkout Session
   - Webhooks para confirmación
   - Manejo de reembolsos

4. **Cloudinary**
   - Subida directa desde frontend
   - Transformaciones automáticas
   - CDN global

5. **Seguridad**
   - HTTPS obligatorio
   - Rate limiting
   - Validación de inputs
   - Sanitización de datos

6. **Testing**
   - Unit tests (Jest)
   - E2E tests (Cypress)
   - Load testing

---

## 📄 Licencia

© 2024 International Photography Awards. Todos los derechos reservados.

---

**Desarrollado como plataforma enterprise lista para escalado.**
