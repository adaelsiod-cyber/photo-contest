/**
 * INTERNATIONAL PHOTOGRAPHY AWARDS
 * Core Application Logic
 * Backend simulado - Preparado para Node.js/Firebase/Supabase
 */

// ============================================
// CONFIGURACIÓN GLOBAL
// ============================================
const CONFIG = {
    // Configuración de la aplicación
    APP_NAME: 'International Photography Awards',
    APP_VERSION: '1.0.0',
    
    // CONFIGURACIÓN DE PAGOS (Preparado para Stripe/PayPal)
    PAYMENT: {
        // Stripe Configuration (descomentar cuando se integre)
        // STRIPE_PUBLIC_KEY: 'pk_test_...',
        // STRIPE_SECRET_KEY: 'sk_test_...', // Solo backend
        
        // PayPal Configuration (descomentar cuando se integre)
        // PAYPAL_CLIENT_ID: '...',
        
        // Precios por foto
        PRICES: {
            EARLY_BIRD: 25,      // Hasta Mar 31
            REGULAR: 35,         // Hasta May 31
            LATE: 45             // Hasta Jun 30
        },
        
        // Moneda
        CURRENCY: 'USD',
        CURRENCY_SYMBOL: '$'
    },
    
    // CONFIGURACIÓN DE CLOUDINARY (para subida de fotos)
    CLOUDINARY: {
        CLOUD_NAME: 'your-cloud-name',
        UPLOAD_PRESET: 'ipa_uploads',
        MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
        ALLOWED_FORMATS: ['jpg', 'jpeg', 'png', 'tiff'],
        // API Key y Secret van en el backend
    },
    
    // CONFIGURACIÓN DE EMAIL (Preparado para SendGrid/AWS SES)
    EMAIL: {
        // SENDGRID_API_KEY: 'SG.xxx', // Solo backend
        FROM_EMAIL: 'noreply@ipa-awards.com',
        FROM_NAME: 'International Photography Awards'
    },
    
    // CATEGORÍAS DEL CONCURSO
    CATEGORIES: [
        { id: 'portrait', name: 'Retrato', prize: 15000 },
        { id: 'landscape', name: 'Paisaje', prize: 15000 },
        { id: 'street', name: 'Street', prize: 10000 },
        { id: 'nature', name: 'Naturaleza', prize: 10000 },
        { id: 'architecture', name: 'Arquitectura', prize: 10000 },
        { id: 'fineart', name: 'Fine Art', prize: 10000 }
    ],
    
    // ESTADOS DE PAGO
    PAYMENT_STATUS: {
        PENDING: 'pending',
        COMPLETED: 'completed',
        FAILED: 'failed',
        REFUNDED: 'refunded'
    },
    
    // ROLES DE USUARIO
    ROLES: {
        PHOTOGRAPHER: 'photographer',
        JUDGE: 'judge',
        ADMIN: 'admin'
    }
};

// ============================================
// BASE DE DATOS SIMULADA (localStorage)
// En producción: Migrar a Firebase/Supabase/PostgreSQL
// ============================================
const DB = {
    // Claves de localStorage
    KEYS: {
        USERS: 'ipa_users',
        PHOTOS: 'ipa_photos',
        PAYMENTS: 'ipa_payments',
        VOTES: 'ipa_votes',
        SESSION: 'ipa_session',
        NOTIFICATIONS: 'ipa_notifications'
    },
    
    // Inicializar base de datos con datos de ejemplo
    init() {
        // Crear admin por defecto si no existe
        const users = this.getUsers();
        if (!users.find(u => u.role === CONFIG.ROLES.ADMIN)) {
            this.createUser({
                id: this.generateId(),
                email: 'admin@ipa.com',
                password: this.hashPassword('admin123'), // En producción: bcrypt
                name: 'Administrator',
                role: CONFIG.ROLES.ADMIN,
                createdAt: new Date().toISOString(),
                isActive: true
            });
        }
        
        // Crear jurado de ejemplo
        const judges = [
            { email: 'judge1@ipa.com', name: 'María González' },
            { email: 'judge2@ipa.com', name: 'John Smith' },
            { email: 'judge3@ipa.com', name: 'Yuki Tanaka' }
        ];
        
        judges.forEach(judge => {
            if (!users.find(u => u.email === judge.email)) {
                this.createUser({
                    id: this.generateId(),
                    email: judge.email,
                    password: this.hashPassword('judge123'),
                    name: judge.name,
                    role: CONFIG.ROLES.JUDGE,
                    createdAt: new Date().toISOString(),
                    isActive: true
                });
            }
        });
        
        console.log('✓ Database initialized');
    },
    
    // USUARIOS
    getUsers() {
        return JSON.parse(localStorage.getItem(this.KEYS.USERS) || '[]');
    },
    
    getUserById(id) {
        return this.getUsers().find(u => u.id === id);
    },
    
    getUserByEmail(email) {
        return this.getUsers().find(u => u.email === email.toLowerCase());
    },
    
    createUser(user) {
        const users = this.getUsers();
        users.push(user);
        localStorage.setItem(this.KEYS.USERS, JSON.stringify(users));
        return user;
    },
    
    updateUser(id, updates) {
        const users = this.getUsers();
        const index = users.findIndex(u => u.id === id);
        if (index !== -1) {
            users[index] = { ...users[index], ...updates };
            localStorage.setItem(this.KEYS.USERS, JSON.stringify(users));
            return users[index];
        }
        return null;
    },
    
    deleteUser(id) {
        const users = this.getUsers().filter(u => u.id !== id);
        localStorage.setItem(this.KEYS.USERS, JSON.stringify(users));
        // También eliminar fotos del usuario
        const photos = this.getPhotos().filter(p => p.userId !== id);
        localStorage.setItem(this.KEYS.PHOTOS, JSON.stringify(photos));
    },
    
    // FOTOS
    getPhotos() {
        return JSON.parse(localStorage.getItem(this.KEYS.PHOTOS) || '[]');
    },
    
    getPhotosByUser(userId) {
        return this.getPhotos().filter(p => p.userId === userId);
    },
    
    getPhotosByCategory(category) {
        return this.getPhotos().filter(p => p.category === category);
    },
    
    getPhotoById(id) {
        return this.getPhotos().find(p => p.id === id);
    },
    
    createPhoto(photo) {
        const photos = this.getPhotos();
        photos.push(photo);
        localStorage.setItem(this.KEYS.PHOTOS, JSON.stringify(photos));
        return photo;
    },
    
    updatePhoto(id, updates) {
        const photos = this.getPhotos();
        const index = photos.findIndex(p => p.id === id);
        if (index !== -1) {
            photos[index] = { ...photos[index], ...updates };
            localStorage.setItem(this.KEYS.PHOTOS, JSON.stringify(photos));
            return photos[index];
        }
        return null;
    },
    
    deletePhoto(id) {
        const photos = this.getPhotos().filter(p => p.id !== id);
        localStorage.setItem(this.KEYS.PHOTOS, JSON.stringify(photos));
        // Eliminar votos asociados
        const votes = this.getVotes().filter(v => v.photoId !== id);
        localStorage.setItem(this.KEYS.VOTES, JSON.stringify(votes));
    },
    
    // PAGOS
    getPayments() {
        return JSON.parse(localStorage.getItem(this.KEYS.PAYMENTS) || '[]');
    },
    
    getPaymentsByUser(userId) {
        return this.getPayments().filter(p => p.userId === userId);
    },
    
    createPayment(payment) {
        const payments = this.getPayments();
        payments.push(payment);
        localStorage.setItem(this.KEYS.PAYMENTS, JSON.stringify(payments));
        return payment;
    },
    
    updatePayment(id, updates) {
        const payments = this.getPayments();
        const index = payments.findIndex(p => p.id === id);
        if (index !== -1) {
            payments[index] = { ...payments[index], ...updates };
            localStorage.setItem(this.KEYS.PAYMENTS, JSON.stringify(payments));
            return payments[index];
        }
        return null;
    },
    
    // VOTOS (Jurado)
    getVotes() {
        return JSON.parse(localStorage.getItem(this.KEYS.VOTES) || '[]');
    },
    
    getVotesByPhoto(photoId) {
        return this.getVotes().filter(v => v.photoId === photoId);
    },
    
    getVotesByJudge(judgeId) {
        return this.getVotes().filter(v => v.judgeId === judgeId);
    },
    
    getVoteByJudgeAndPhoto(judgeId, photoId) {
        return this.getVotes().find(v => v.judgeId === judgeId && v.photoId === photoId);
    },
    
    createOrUpdateVote(vote) {
        const votes = this.getVotes();
        const existingIndex = votes.findIndex(
            v => v.judgeId === vote.judgeId && v.photoId === vote.photoId
        );
        
        if (existingIndex !== -1) {
            votes[existingIndex] = { ...votes[existingIndex], ...vote };
        } else {
            votes.push(vote);
        }
        
        localStorage.setItem(this.KEYS.VOTES, JSON.stringify(votes));
        
        // Actualizar score promedio de la foto
        this.updatePhotoScore(vote.photoId);
        
        return existingIndex !== -1 ? votes[existingIndex] : vote;
    },
    
    updatePhotoScore(photoId) {
        const votes = this.getVotesByPhoto(photoId);
        if (votes.length > 0) {
            const avgScore = votes.reduce((sum, v) => sum + v.score, 0) / votes.length;
            this.updatePhoto(photoId, { 
                averageScore: Math.round(avgScore * 10) / 10,
                voteCount: votes.length
            });
        }
    },
    
    // RANKING
    getRankingByCategory(category, limit = 10) {
        return this.getPhotos()
            .filter(p => p.category === category && p.averageScore > 0)
            .sort((a, b) => b.averageScore - a.averageScore)
            .slice(0, limit);
    },
    
    getOverallRanking(limit = 10) {
        return this.getPhotos()
            .filter(p => p.averageScore > 0)
            .sort((a, b) => b.averageScore - a.averageScore)
            .slice(0, limit);
    },
    
    // NOTIFICACIONES
    getNotifications() {
        return JSON.parse(localStorage.getItem(this.KEYS.NOTIFICATIONS) || '[]');
    },
    
    getNotificationsByUser(userId) {
        return this.getNotifications()
            .filter(n => n.userId === userId)
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    },
    
    createNotification(notification) {
        const notifications = this.getNotifications();
        notifications.push(notification);
        localStorage.setItem(this.KEYS.NOTIFICATIONS, JSON.stringify(notifications));
        return notification;
    },
    
    markNotificationAsRead(id) {
        const notifications = this.getNotifications();
        const index = notifications.findIndex(n => n.id === id);
        if (index !== -1) {
            notifications[index].read = true;
            localStorage.setItem(this.KEYS.NOTIFICATIONS, JSON.stringify(notifications));
        }
    },
    
    // UTILIDADES
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },
    
    hashPassword(password) {
        // En producción: usar bcrypt
        // Esto es solo para simulación
        return btoa(password + 'salt');
    },
    
    verifyPassword(password, hashed) {
        return this.hashPassword(password) === hashed;
    }
};

// ============================================
// SISTEMA DE AUTENTICACIÓN
// ============================================
const Auth = {
    currentUser: null,
    
    init() {
        // Verificar sesión guardada
        const session = localStorage.getItem(CONFIG.DB.KEYS.SESSION);
        if (session) {
            this.currentUser = JSON.parse(session);
            this.updateUI();
        }
    },
    
    async register(userData) {
        // Validaciones
        if (!userData.email || !userData.password || !userData.name) {
            return { success: false, error: 'Todos los campos son requeridos' };
        }
        
        if (userData.password.length < 6) {
            return { success: false, error: 'La contraseña debe tener al menos 6 caracteres' };
        }
        
        // Verificar email único
        if (DB.getUserByEmail(userData.email)) {
            return { success: false, error: 'Este email ya está registrado' };
        }
        
        // Crear usuario
        const user = DB.createUser({
            id: DB.generateId(),
            email: userData.email.toLowerCase(),
            password: DB.hashPassword(userData.password),
            name: userData.name,
            role: CONFIG.ROLES.PHOTOGRAPHER,
            country: userData.country || '',
            bio: userData.bio || '',
            avatar: userData.avatar || null,
            createdAt: new Date().toISOString(),
            isActive: true,
            emailVerified: false
        });
        
        // Enviar email de confirmación (simulado)
        Email.sendRegistrationConfirmation(user);
        
        // Auto-login
        this.setSession(user);
        
        return { success: true, user: this.sanitizeUser(user) };
    },
    
    async login(email, password) {
        const user = DB.getUserByEmail(email);
        
        if (!user || !DB.verifyPassword(password, user.password)) {
            return { success: false, error: 'Email o contraseña incorrectos' };
        }
        
        if (!user.isActive) {
            return { success: false, error: 'Cuenta desactivada. Contacte soporte.' };
        }
        
        this.setSession(user);
        
        return { success: true, user: this.sanitizeUser(user) };
    },
    
    logout() {
        this.currentUser = null;
        localStorage.removeItem(CONFIG.DB.KEYS.SESSION);
        this.updateUI();
        
        // Redirigir a home
        window.location.href = 'index.html';
    },
    
    setSession(user) {
        this.currentUser = this.sanitizeUser(user);
        localStorage.setItem(CONFIG.DB.KEYS.SESSION, JSON.stringify(this.currentUser));
        this.updateUI();
    },
    
    sanitizeUser(user) {
        // Eliminar datos sensibles
        const { password, ...safeUser } = user;
        return safeUser;
    },
    
    isLoggedIn() {
        return this.currentUser !== null;
    },
    
    isAdmin() {
        return this.currentUser?.role === CONFIG.ROLES.ADMIN;
    },
    
    isJudge() {
        return this.currentUser?.role === CONFIG.ROLES.JUDGE;
    },
    
    isPhotographer() {
        return this.currentUser?.role === CONFIG.ROLES.PHOTOGRAPHER;
    },
    
    requireAuth() {
        if (!this.isLoggedIn()) {
            window.location.href = 'pages/login.html?redirect=' + encodeURIComponent(window.location.href);
            return false;
        }
        return true;
    },
    
    requireRole(role) {
        if (!this.requireAuth()) return false;
        
        if (this.currentUser.role !== role && this.currentUser.role !== CONFIG.ROLES.ADMIN) {
            alert('No tienes permisos para acceder a esta sección');
            window.location.href = 'index.html';
            return false;
        }
        return true;
    },
    
    updateUI() {
        // Actualizar navegación según estado de login
        const navMenu = document.getElementById('navMenu');
        if (!navMenu) return;
        
        const loginLink = navMenu.querySelector('.nav-link--highlight');
        if (loginLink) {
            if (this.isLoggedIn()) {
                loginLink.textContent = 'Mi Cuenta';
                loginLink.href = 'pages/dashboard.html';
            } else {
                loginLink.textContent = 'Participar';
                loginLink.href = 'pages/login.html';
            }
        }
    }
};

// ============================================
// SISTEMA DE PAGOS (Simulado)
// Preparado para integración con Stripe/PayPal
// ============================================
const Payments = {
    // Calcular precio actual según fecha
    getCurrentPrice() {
        const now = new Date();
        const earlyBirdEnd = new Date('2024-03-31');
        const regularEnd = new Date('2024-05-31');
        
        if (now <= earlyBirdEnd) {
            return { amount: CONFIG.PAYMENT.PRICES.EARLY_BIRD, type: 'EARLY_BIRD' };
        } else if (now <= regularEnd) {
            return { amount: CONFIG.PAYMENT.PRICES.REGULAR, type: 'REGULAR' };
        } else {
            return { amount: CONFIG.PAYMENT.PRICES.LATE, type: 'LATE' };
        }
    },
    
    // Crear intención de pago (simulado)
    // En producción: llamar a Stripe API
    async createPaymentIntent(photoData) {
        const price = this.getCurrentPrice();
        
        // Crear registro de pago pendiente
        const payment = DB.createPayment({
            id: DB.generateId(),
            userId: Auth.currentUser.id,
            photoId: photoData.photoId || null,
            amount: price.amount,
            currency: CONFIG.PAYMENT.CURRENCY,
            type: price.type,
            status: CONFIG.PAYMENT_STATUS.PENDING,
            createdAt: new Date().toISOString(),
            // En producción: agregar stripePaymentIntentId
        });
        
        // SIMULACIÓN: Procesar pago automáticamente
        // En producción: redirigir a Stripe Checkout
        return this.processPayment(payment.id);
    },
    
    // Procesar pago (simulado)
    // En producción: webhook de Stripe
    async processPayment(paymentId) {
        // Simular delay de procesamiento
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        const payment = DB.getPayments().find(p => p.id === paymentId);
        if (!payment) {
            return { success: false, error: 'Pago no encontrado' };
        }
        
        // Simular éxito (95% de éxito)
        const success = Math.random() > 0.05;
        
        if (success) {
            DB.updatePayment(paymentId, {
                status: CONFIG.PAYMENT_STATUS.COMPLETED,
                paidAt: new Date().toISOString(),
                // En producción: agregar stripeChargeId
            });
            
            // Si hay foto asociada, marcar como pagada
            if (payment.photoId) {
                DB.updatePhoto(payment.photoId, { 
                    isPaid: true,
                    paidAt: new Date().toISOString()
                });
            }
            
            // Enviar confirmación
            Email.sendPaymentConfirmation(payment);
            
            return { success: true, payment };
        } else {
            DB.updatePayment(paymentId, {
                status: CONFIG.PAYMENT_STATUS.FAILED,
                error: 'Tarjeta rechazada'
            });
            
            return { success: false, error: 'Pago rechazado. Intenta con otro método.' };
        }
    },
    
    // Obtener historial de pagos del usuario
    getUserPayments() {
        if (!Auth.isLoggedIn()) return [];
        return DB.getPaymentsByUser(Auth.currentUser.id);
    },
    
    // Verificar si una foto está pagada
    isPhotoPaid(photoId) {
        const photo = DB.getPhotoById(photoId);
        return photo && photo.isPaid;
    }
};

// ============================================
// SISTEMA DE EMAIL (Simulado)
// Preparado para SendGrid/AWS SES
// ============================================
const Email = {
    // En producción: usar SendGrid API
    async send(to, template, data) {
        // Simular envío
        console.log(`📧 Email enviado a ${to}:`, template, data);
        
        // Guardar en notificaciones
        const user = DB.getUserByEmail(to);
        if (user) {
            DB.createNotification({
                id: DB.generateId(),
                userId: user.id,
                type: 'email',
                title: template,
                message: JSON.stringify(data),
                createdAt: new Date().toISOString(),
                read: false
            });
        }
        
        return { success: true };
    },
    
    sendRegistrationConfirmation(user) {
        this.send(user.email, 'registration_confirmation', {
            name: user.name,
            loginUrl: `${window.location.origin}/pages/login.html`
        });
    },
    
    sendPaymentConfirmation(payment) {
        const user = DB.getUserById(payment.userId);
        if (user) {
            this.send(user.email, 'payment_confirmation', {
                name: user.name,
                amount: payment.amount,
                currency: payment.currency,
                photoId: payment.photoId
            });
        }
    },
    
    sendPhotoApproved(photo) {
        const user = DB.getUserById(photo.userId);
        if (user) {
            this.send(user.email, 'photo_approved', {
                name: user.name,
                photoTitle: photo.title,
                category: photo.category
            });
        }
    },
    
    sendWinnerNotification(photo, position) {
        const user = DB.getUserById(photo.userId);
        if (user) {
            this.send(user.email, 'winner_notification', {
                name: user.name,
                photoTitle: photo.title,
                category: photo.category,
                position: position,
                prize: CONFIG.CATEGORIES.find(c => c.id === photo.category)?.prize
            });
        }
    }
};

// ============================================
// SISTEMA DE SUBIDA DE FOTOS
// Preparado para Cloudinary
// ============================================
const PhotoUpload = {
    // Validar archivo
    validateFile(file) {
        // Tamaño máximo
        if (file.size > CONFIG.CLOUDINARY.MAX_FILE_SIZE) {
            return { valid: false, error: 'El archivo excede 10MB' };
        }
        
        // Formato permitido
        const ext = file.name.split('.').pop().toLowerCase();
        if (!CONFIG.CLOUDINARY.ALLOWED_FORMATS.includes(ext)) {
            return { valid: false, error: 'Formato no permitido. Use JPG, PNG o TIFF' };
        }
        
        return { valid: true };
    },
    
    // Crear preview
    createPreview(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    },
    
    // Subir foto (simulado)
    // En producción: subir a Cloudinary
    async upload(file, metadata) {
        // Validar
        const validation = this.validateFile(file);
        if (!validation.valid) {
            return { success: false, error: validation.error };
        }
        
        // Simular progreso de subida
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Crear URL simulada (en producción: URL de Cloudinary)
        const mockUrl = URL.createObjectURL(file);
        
        // Crear registro de foto
        const photo = DB.createPhoto({
            id: DB.generateId(),
            userId: Auth.currentUser.id,
            title: metadata.title,
            description: metadata.description || '',
            category: metadata.category,
            imageUrl: mockUrl, // En producción: URL de Cloudinary
            thumbnailUrl: mockUrl, // En producción: versión optimizada
            originalName: file.name,
            fileSize: file.size,
            isPaid: false,
            isApproved: true, // En producción: requiere aprobación
            averageScore: 0,
            voteCount: 0,
            uploadedAt: new Date().toISOString()
        });
        
        // Crear pago pendiente
        const paymentResult = await Payments.createPaymentIntent({ photoId: photo.id });
        
        if (paymentResult.success) {
            return { 
                success: true, 
                photo,
                payment: paymentResult.payment
            };
        } else {
            // Si el pago falla, eliminar la foto
            DB.deletePhoto(photo.id);
            return { success: false, error: paymentResult.error };
        }
    }
};

// ============================================
// SISTEMA DE VOTACIÓN (Jurado)
// ============================================
const Voting = {
    // Jurado vota una foto
    async vote(photoId, score, comment = '') {
        // Validaciones
        if (!Auth.isJudge() && !Auth.isAdmin()) {
            return { success: false, error: 'Solo jurado puede votar' };
        }
        
        if (score < 1 || score > 10) {
            return { success: false, error: 'La puntuación debe ser entre 1 y 10' };
        }
        
        const photo = DB.getPhotoById(photoId);
        if (!photo) {
            return { success: false, error: 'Foto no encontrada' };
        }
        
        // Crear o actualizar voto
        const vote = DB.createOrUpdateVote({
            id: DB.generateId(),
            judgeId: Auth.currentUser.id,
            photoId: photoId,
            score: score,
            comment: comment,
            createdAt: new Date().toISOString()
        });
        
        return { success: true, vote };
    },
    
    // Obtener voto del jurado actual para una foto
    getMyVote(photoId) {
        if (!Auth.isJudge() && !Auth.isAdmin()) return null;
        return DB.getVoteByJudgeAndPhoto(Auth.currentUser.id, photoId);
    },
    
    // Obtener estadísticas de votación
    getVotingStats() {
        const photos = DB.getPhotos();
        const votes = DB.getVotes();
        
        return {
            totalPhotos: photos.length,
            totalVotes: votes.length,
            photosVoted: photos.filter(p => p.voteCount > 0).length,
            averageScore: votes.length > 0 
                ? (votes.reduce((sum, v) => sum + v.score, 0) / votes.length).toFixed(2)
                : 0
        };
    }
};

// ============================================
// PANEL DE ADMINISTRACIÓN
// ============================================
const Admin = {
    // Estadísticas generales
    getDashboardStats() {
        const users = DB.getUsers();
        const photos = DB.getPhotos();
        const payments = DB.getPayments();
        
        return {
            totalUsers: users.filter(u => u.role === CONFIG.ROLES.PHOTOGRAPHER).length,
            totalPhotos: photos.length,
            photosPaid: photos.filter(p => p.isPaid).length,
            totalRevenue: payments
                .filter(p => p.status === CONFIG.PAYMENT_STATUS.COMPLETED)
                .reduce((sum, p) => sum + p.amount, 0),
            pendingPhotos: photos.filter(p => !p.isApproved).length,
            totalVotes: DB.getVotes().length
        };
    },
    
    // Exportar datos
    exportData(type) {
        let data, filename;
        
        switch(type) {
            case 'users':
                data = DB.getUsers();
                filename = 'ipa_users.json';
                break;
            case 'photos':
                data = DB.getPhotos();
                filename = 'ipa_photos.json';
                break;
            case 'payments':
                data = DB.getPayments();
                filename = 'ipa_payments.json';
                break;
            case 'votes':
                data = DB.getVotes();
                filename = 'ipa_votes.json';
                break;
            default:
                data = {
                    users: DB.getUsers(),
                    photos: DB.getPhotos(),
                    payments: DB.getPayments(),
                    votes: DB.getVotes()
                };
                filename = 'ipa_full_export.json';
        }
        
        // Crear y descargar archivo
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
    },
    
    // Aprobar/rechazar foto
    approvePhoto(photoId, approved) {
        const photo = DB.updatePhoto(photoId, { 
            isApproved: approved,
            reviewedAt: new Date().toISOString(),
            reviewedBy: Auth.currentUser.id
        });
        
        if (approved && photo) {
            Email.sendPhotoApproved(photo);
        }
        
        return photo;
    },
    
    // Banear/desbanear usuario
    toggleUserStatus(userId) {
        const user = DB.getUserById(userId);
        if (user) {
            return DB.updateUser(userId, { isActive: !user.isActive });
        }
        return null;
    }
};

// ============================================
// INICIALIZACIÓN
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    // Inicializar base de datos
    DB.init();
    
    // Inicializar autenticación
    Auth.init();
    
    // Navegación móvil
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    
    if (navToggle && navMenu) {
        navToggle.addEventListener('click', () => {
            navToggle.classList.toggle('active');
            navMenu.classList.toggle('active');
        });
    }
    
    // Scroll effect para navbar
    window.addEventListener('scroll', () => {
        const nav = document.getElementById('nav');
        if (nav) {
            if (window.scrollY > 50) {
                nav.classList.add('scrolled');
            } else {
                nav.classList.remove('scrolled');
            }
        }
    });
    
    console.log('✓ IPA System initialized');
    console.log('📊 Database status:', {
        users: DB.getUsers().length,
        photos: DB.getPhotos().length,
        payments: DB.getPayments().length
    });
});

// Exponer APIs globales para debugging
window.IPA = {
    CONFIG,
    DB,
    Auth,
    Payments,
    Email,
    PhotoUpload,
    Voting,
    Admin
};
