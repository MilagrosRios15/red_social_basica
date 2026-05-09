# Social MediaAPI - Node.js + PostgreSQL

## 📌 Descripción
API REST desarrollada con Node.js, Express y PostgreSQL.  
Permite registrar usuarios, iniciar sesión con JWT, crear publicaciones, 
dar likes y seguir usuarios.

---

## 🚀 Instalación

### 1. Clonar repositorio

```bash
git clone URL_DEL_REPOSITORIO
```

### 2. Entrar al proyecto

```bash
cd MINI_RED_SOCIAL
```

### 3. Instalar dependencias

```bash
npm install
```

### 4. Crear archivo `.env`

```env
DB_USER=postgres
DB_PASSWORD=tu_password
DB_HOST=localhost
DB_PORT=5432
DB_NAME=nombre_base_de_datos
JWT_SECRET=secretkey
```

### 5. Ejecutar database.sql

Importar el archivo `database.sql` en PostgreSQL para crear tablas, triggers y procedimientos.

### 6. Ejecutar servidor

```bash
npm run dev
```

Servidor:
```bash
http://localhost:3000
```

---

# 🧠 Procedimiento almacenado

Se implementó `create_post`, utilizado para insertar publicaciones desde la API mediante `CALL create_post()`.

---

# 🔔 Trigger

Se implementó `clean_user_data`, que normaliza email y username automáticamente antes de guardar usuarios.

---

# 🔄 Transacción

Se implementó una transacción en la funcionalidad de follow utilizando `BEGIN`, `COMMIT` y `ROLLBACK`.

---

# Preguntas Conceptuales

## 1. ¿Qué es un servidor web y cómo funciona request-response?

Un servidor web recibe solicitudes del cliente y devuelve respuestas.  
El cliente envía una request, el servidor la procesa y responde con datos o resultados.

---

## 2. ¿Qué es Express?

Express es un framework de Node.js que facilita la creación de rutas, middlewares y endpoints de manera organizada.

---

## 3. ¿Qué es un JWT?

JWT es un token de autenticación que permite validar usuarios sin guardar sesiones en el servidor.

---

## 4. ¿Qué ventaja tiene un procedimiento almacenado?

Centraliza lógica SQL en la base de datos y mejora reutilización y mantenimiento.

---

## 5. ¿Por qué son importantes las transacciones?

Permiten ejecutar operaciones como una sola unidad.  
Si algo falla, ROLLBACK evita inconsistencias en la base de datos.

---

## 6. ¿Qué es un trigger?

Un trigger es una función automática que se ejecuta ante eventos como INSERT o UPDATE.  
En este proyecto normaliza email y username antes de guardar usuarios.