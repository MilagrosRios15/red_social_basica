-- ==========================================================
-- LIMPIEZA (opcional para reiniciar base)
-- ==========================================================
DROP TABLE IF EXISTS likes CASCADE;
DROP TABLE IF EXISTS followers CASCADE;
DROP TABLE IF EXISTS posts CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- ==========================================================
-- TABLA USERS (con validaciones)
-- ==========================================================
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CHECK (char_length(username) >= 3),
    CHECK (position('@' in email) > 1)
);

-- ==========================================================
-- TABLA POSTS
-- ==========================================================
CREATE TABLE posts (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    likes_count INT DEFAULT 0,

    CHECK (char_length(content) > 0)
);

-- ==========================================================
-- TABLA FOLLOWERS
-- ==========================================================
CREATE TABLE followers (
    id SERIAL PRIMARY KEY,
    follower_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    following_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,

    UNIQUE(follower_id, following_id),
    CHECK (follower_id <> following_id)
);

-- ==========================================================
-- TABLA LIKES
-- ==========================================================
CREATE TABLE likes (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    post_id INT NOT NULL REFERENCES posts(id) ON DELETE CASCADE,

    UNIQUE(user_id, post_id)
);

-- ==========================================================
-- 5.1 PROCEDIMIENTO ALMACENADO
-- ==========================================================

CREATE OR REPLACE PROCEDURE create_post(
    p_user_id INT,
    p_content TEXT
)
LANGUAGE plpgsql
AS $$
BEGIN
    INSERT INTO posts (user_id, content)
    VALUES (p_user_id, p_content);
END;
$$;

-- ==========================================================
-- 5.2 TRIGGER
-- ==========================================================

-- FUNCIÓN DEL TRIGGER
CREATE OR REPLACE FUNCTION normalize_user_data()
RETURNS TRIGGER AS $$
BEGIN
    NEW.email = LOWER(TRIM(NEW.email));
    NEW.username = TRIM(NEW.username);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- TRIGGER
CREATE TRIGGER clean_user_data
BEFORE INSERT OR UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION normalize_user_data();

