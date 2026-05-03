const API = "http://localhost:3000/api";

// =========================
// TOKEN
// =========================
function saveToken(token) {
  localStorage.setItem("token", token);
}

function getToken() {
  return localStorage.getItem("token");
}

async function authFetch(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      ...(options.headers || {}),
      "Authorization": `Bearer ${getToken()}`
    }
  });

  // SI EL TOKEN ES INVÁLIDO
  if (res.status === 401) {
    logout();
    return null;
  }

  return res;
}


function logout() {
  localStorage.removeItem("token");
  location.reload();
}

// =========================
// LOGIN
// =========================
async function login() {
  const email = document.getElementById("loginEmail").value;
  const password = document.getElementById("loginPassword").value;

  const res = await fetch(`${API}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });

  const data = await res.json();

  if (!res.ok || !data.token) {
    alert(data.error || "Error login");
    return;
  }

  saveToken(data.token);

  showApp();
  loadProfile();
  loadPosts();
}

// =========================
// REGISTER
// =========================
async function register() {
  const username = document.getElementById("regUser").value;
  const email = document.getElementById("regEmail").value;
  const password = document.getElementById("regPass").value;

  const res = await fetch(`${API}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, email, password })
  });

  const data = await res.json();

  if (!res.ok || !data.token) {
    alert(data.error || "Error al registrar");
    return;
  }

  saveToken(data.token);

  alert("Usuario creado y logueado");

  showApp();
  loadProfile();
  loadPosts();
}

// =========================
// SHOW APP
// =========================
function showApp() {
  document.getElementById("auth").style.display = "none";
  document.getElementById("app").style.display = "block";
}

// =========================
// =========================
// PROFILE
// =========================
async function loadProfile() {
  const token = getToken();

  // si no hay token, no intentes pegarle a la API
  if (!token) {
    console.warn("No hay token");
    return;
  }

  try {
    const res = await fetch(`${API}/profile`, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`
      }
    });

    // si el token expiró o es inválido
    if (!res.ok) {
      console.error("Error profile:", res.status);
      return;
    }

    const data = await res.json();

    // seguridad extra por si la API devuelve null
    if (!data) {
      console.error("Profile vacío");
      return;
    }

    const container = document.getElementById("profile");
    if (!container) return;

    container.innerHTML = `
      <div class="profile-card">
        <div class="avatar-large">
          ${data.username ? data.username[0].toUpperCase() : "?"}
        </div>

        <h2>@${data.username || "usuario"}</h2>

        <div class="stats">
          <div><b>${data.posts || 0}</b><br>Posts</div>
          <div><b>${data.followers || 0}</b><br>Followers</div>
          <div><b>${data.following || 0}</b><br>Following</div>
        </div>
      </div>
    `;

  } catch (err) {
    console.error("Error inesperado profile:", err);
  }
}


// =========================
// CREATE POST
// =========================
async function createPost() {
  const content = document.getElementById("postContent").value;

  await fetch(`${API}/posts/transaction`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${getToken()}`
    },
    body: JSON.stringify({ content })
  });

  document.getElementById("postContent").value = "";
  loadPosts();
}

// =========================
// =========================
// LOAD POSTS
// =========================
async function loadPosts() {
  const token = getToken();
  if (!token) return;

  try {
    const res = await fetch(`${API}/posts`, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`
      }
    });

    // si falla auth o server
    if (!res.ok) {
      console.error("Error posts:", res.status);
      return;
    }

    const data = await res.json();

    const container = document.getElementById("posts");
    if (!container) return;

    container.innerHTML = "";

    // 🔥 validación CLAVE (evita tu error actual)
    if (!Array.isArray(data)) {
      console.error("Posts inválidos:", data);
      return;
    }

    let userId;
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      userId = payload.id;
    } catch (e) {
      console.error("Token inválido");
      return;
    }

    data.forEach(p => {
      const isOwner = p.user_id === userId;

      const html = `
        <div class="post">

          <div class="user">
            <div class="avatar">
              ${p.username ? p.username[0].toUpperCase() : "?"}
            </div>
            <b>@${p.username || "unknown"}</b>
          </div>

          <p id="content-${p.id}">${p.content}</p>

          <input id="edit-${p.id}" value="${p.content}" style="display:none;" />

          <small>❤️ ${p.likes_count || 0}</small>

          <br><br>

          <button onclick="likePost(${p.id})">❤️ Like</button>

          ${isOwner ? `
            <button onclick="showEdit(${p.id})">✏️ Editar</button>

            <button id="save-${p.id}" onclick="saveEdit(${p.id})" style="display:none;">
              💾 Guardar
            </button>

            <button onclick="deletePost(${p.id})">🗑️ Borrar</button>
          ` : `
            <button onclick="followUser(${p.user_id})">Seguir</button>
          `}

        </div>
      `;

      container.innerHTML += html;
    });

  } catch (err) {
    console.error("Error inesperado posts:", err);
  }
}

// =========================
// LIKE
// =========================
async function likePost(postId) {
  await fetch(`${API}/likes/${postId}`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${getToken()}`
    }
  });

  loadPosts();
}

// =========================
// EDIT
// =========================
function showEdit(id) {
  document.getElementById(`content-${id}`).style.display = "none";
  document.getElementById(`edit-${id}`).style.display = "inline";
  document.getElementById(`save-${id}`).style.display = "inline";
}

async function saveEdit(id) {
  const newContent = document.getElementById(`edit-${id}`).value;

  await fetch(`${API}/posts/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${getToken()}`
    },
    body: JSON.stringify({ content: newContent })
  });

  loadPosts();
}

// =========================
// DELETE
// =========================
async function deletePost(id) {
  if (!confirm("¿Seguro querés borrar este post?")) return;

  await fetch(`${API}/posts/${id}`, {
    method: "DELETE",
    headers: {
      "Authorization": `Bearer ${getToken()}`
    }
  });

  loadPosts();
}

// =========================
// FOLLOW
// =========================
async function followUser(id) {
  const res = await fetch(`${API}/follow/${id}`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${getToken()}`
    }
  });

  const data = await res.json();
  alert(data.message || data.error || "OK");
}

// =========================
// AUTO LOGIN
// =========================
if (getToken()) {
  showApp();
  loadProfile();
  loadPosts();
}
