
# Aplicación de Reservas de Citas (Node.js + Express + MySQL)

Incluye:
- Login/registro con **JWT** en **cookie httpOnly**.
- Manejo de sesión y roles (**cliente** y **admin**).
- **MySQL** con tablas `usuarios`, `disponibilidad`, `citas`.
- Validación **frontend** (HTML5/Bootstrap) y **backend** (express-validator).
- Vistas simples: `index.html` (login/registro), `dashboard.html` (cliente), `admin.html` (admin).

## Requisitos
- Node.js 18+
- MySQL 8+

## Configuración
1. Crear DB y tablas:
   ```sql
   SOURCE schema.sql;
   ```
2. Copiar `.env.example` a `.env` y ajustar variables.
3. Instalar dependencias:
   ```bash
   npm install
   ```
4. Ejecutar:
   ```bash
   npm start
   ```
5. Abrir: http://localhost:3000

## Flujo
- Regístrate (elige rol cliente/admin). También puedes crear un usuario admin directamente en la DB si prefieres.
- Inicia sesión:
  - **Cliente:** ve `dashboard.html`, consulta disponibilidad por fecha y reserva/cancela citas.
  - **Admin:** ve `admin.html`, crea disponibilidades en bloque y revisa todas las citas.

## Notas
- El JWT expira en `JWT_EXPIRES` (por defecto 2h). La cookie se limpia en logout.
- En producción usa `COOKIE_SECURE=true` y **HTTPS**.
- Simplificación: no hay correos ni recordatorios aún (se pueden añadir).

## Seguridad
- Contraseñas con **bcrypt**.
- Validación de entradas.
- Prevención de overbooking con actualización condicional del slot.
