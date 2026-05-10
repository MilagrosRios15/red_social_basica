# Mini Red Social Básica - Programación III

##  Descripción
API REST desarrollada con Node.js, Express y PostgreSQL.  
Permite registrar usuarios, iniciar sesión con JWT, crear publicaciones, dar likes y seguir usuarios.

---

##  Instalación

### 1. Clonar repositorio

```bash
git clone https://github.com/MilagrosRios15/red_social_basica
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

Ejemplo de configuración del archivo `.env`:

```env
DB_USER=postgres
DB_PASSWORD=tu_contraseña
DB_HOST=localhost
DB_PORT=5432
DB_NAME=tu_base_de_datos
JWT_SECRET=tu_clave_secreta

```

### 5. Ejecutar database.sql

Importar el archivo `database.sql` en PostgreSQL para crear tablas, triggers y procedimientos almacenados.

### 6. Ejecutar servidor

```bash
npm run dev
```

Servidor disponible en:

```bash
http://localhost:3000
```

---

## Procedimiento almacenado

Se implementó el procedimiento almacenado `create_post`, utilizado para insertar publicaciones
 desde la API mediante `CALL create_post()`.

---

##  Trigger

Se implementó el trigger `clean_user_data`, que normaliza automáticamente 
el email y el username antes de guardar el usuario en la base de datos.

---

##  Transacción

Se implementó una transacción en la funcionalidad de follow utilizando `BEGIN`, `COMMIT` y `ROLLBACK`, garantizando la integridad de los datos en caso de errores.

---

##  Preguntas conceptuales

### 1. ¿Qué es un servidor web y cómo funciona request-response?
Un servidor web recibe solicitudes del cliente y devuelve respuestas. 
El cliente envía una request, el servidor la procesa y responde con datos o resultados.

---

### 2. ¿Qué es Express?
Express es un framework de Node.js que facilita la creación de rutas, 
middlewares y endpoints de manera organizada.

---

### 3. ¿Qué es un JWT?
JWT es un token de autenticación que permite validar usuarios sin guardar sesiones en el servidor.

---

### 4. ¿Qué ventaja tiene un procedimiento almacenado?
Centraliza la lógica SQL en la base de datos, mejorando reutilización, organización y mantenimiento.

---

### 5. ¿Por qué son importantes las transacciones?
Permiten ejecutar varias operaciones como una sola unidad. 
Si algo falla, se hace ROLLBACK para evitar inconsistencias.

---

### 6. ¿Qué es un trigger?
Un trigger es una función automática que se ejecuta ante eventos 
como INSERT o UPDATE. En este proyecto normaliza automáticamente 
los datos del usuario antes de guardarlos.
