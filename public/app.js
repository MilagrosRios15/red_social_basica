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

function logout() {
  localStorage.removeItem("token");

  const navbar = document.querySelector(".navbar");
  if (navbar) navbar.style.display = "none";

  location.reload();
}

// =========================
// VISTAS
// =========================
function showFeed() {
  document.getElementById("feed").style.display = "block";
  document.getElementById("profile").style.display = "none";
  loadPosts();
}

function showProfileView() {
  document.getElementById("feed").style.display = "none";
  document.getElementById("profile").style.display = "block";
  loadProfile();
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
  showFeed();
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
  showApp();
  showFeed();
}

// =========================
// SHOW APP
// =========================
function showApp() {
  document.getElementById("auth").style.display = "none";
  document.getElementById("app").style.display = "block";

  const navbar = document.querySelector(".navbar");
  if (navbar) navbar.style.display = "flex";
}

// =========================
// PROFILE
// =========================
async function loadProfile() {
  const token = getToken();
  if (!token) return;

  const headers = { Authorization: `Bearer ${token}` };

  const profileRes = await fetch(`${API}/profile`, { headers });
  const profile = await profileRes.json();

  const followersRes = await fetch(`${API}/profile/followers`, { headers });
  const followers = await followersRes.json();

  const followingRes = await fetch(`${API}/profile/following`, { headers });
  const following = await followingRes.json();

  const postsRes = await fetch(`${API}/posts`, { headers });
  const posts = await postsRes.json();

  const myPosts = posts
    .filter(p => p.user_id === profile.id)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  document.getElementById("profile").innerHTML = `
    <h2>@${profile.username}</h2>

    <div class="stats">
      <div><b>${profile.posts}</b><br>Posts</div>
      <div><b>${profile.followers}</b><br>Followers</div>
      <div><b>${profile.following}</b><br>Following</div>
    </div>

    <hr>

    <h3>Mis posts</h3>
    ${myPosts.map(p => `
      <div class="post">
        <p>${p.content}</p>
        <small>❤️ ${p.likes_count || 0}</small>
      </div>
    `).join("")}

    <hr>

    <h3>Seguidores</h3>
    <ul>
      ${followers.map(f => `<li>@${f.username}</li>`).join("")}
    </ul>

    <h3>Siguiendo</h3>
    <ul>
      ${following.map(f => `<li>@${f.username}</li>`).join("")}
    </ul>
  `;
}

// =========================
// CREATE POST
// =========================
async function createPost() {
  const content = document.getElementById("postContent").value;

  await fetch(`${API}/posts`, {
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
// LOAD POSTS (CON AVATAR)
// =========================
async function loadPosts() {
  const res = await fetch(`${API}/posts`, {
    headers: { Authorization: `Bearer ${getToken()}` }
  });

  const data = await res.json();

  const container = document.getElementById("posts");
  container.innerHTML = "";

  let userId;
  try {
    userId = JSON.parse(atob(getToken().split(".")[1])).id;
  } catch {}

  data.forEach(p => {
    const isOwner = p.user_id === userId;
    const initial = p.username ? p.username[0].toUpperCase() : "?";

    container.innerHTML += `
      <div class="post">

        <div class="user">
          <div class="avatar">${initial}</div>
          <b>@${p.username}</b>
        </div>

        <p id="text-${p.id}">${p.content}</p>

        <textarea id="edit-${p.id}" style="display:none; width:100%;">${p.content}</textarea>

        <small>❤️ ${p.likes_count || 0}</small>

        <br><br>

        <button onclick="likePost(${p.id})">Like</button>

        ${isOwner ? `
          <button onclick="enableEdit(${p.id})">Editar</button>
          <button onclick="saveEdit(${p.id})">Guardar</button>
          <button onclick="cancelEdit(${p.id})">Cancelar</button>
          <button onclick="deletePost(${p.id})">Borrar</button>
        ` : `
          <button onclick="followUser(${p.user_id})">Seguir</button>
        `}
      </div>
    `;
  });
}

// =========================
// EDIT
// =========================
function enableEdit(id) {
  document.getElementById(`text-${id}`).style.display = "none";
  document.getElementById(`edit-${id}`).style.display = "block";
}

function cancelEdit(id) {
  const text = document.getElementById(`text-${id}`);
  const textarea = document.getElementById(`edit-${id}`);

  textarea.value = text.innerText;

  text.style.display = "block";
  textarea.style.display = "none";
}

async function saveEdit(id) {
  const textarea = document.getElementById(`edit-${id}`);
  const text = document.getElementById(`text-${id}`);

  await fetch(`${API}/posts/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${getToken()}`
    },
    body: JSON.stringify({ content: textarea.value })
  });

  text.innerText = textarea.value;

  text.style.display = "block";
  textarea.style.display = "none";
}

// =========================
// LIKE
// =========================
async function likePost(id) {
  await fetch(`${API}/likes/${id}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${getToken()}` }
  });

  loadPosts();
}

// =========================
// DELETE
// =========================
async function deletePost(id) {
  await fetch(`${API}/posts/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${getToken()}` }
  });

  loadPosts();
}

// =========================
// FOLLOW
// =========================
async function followUser(id) {
  await fetch(`${API}/follow/${id}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${getToken()}` }
  });

  alert("Ahora sigues a este usuario");
}

// =========================
// TOGGLE AUTH
// =========================
function toggleAuth() {
  const login = document.getElementById("loginBox");
  const register = document.getElementById("registerBox");

  if (login.style.display === "none") {
    login.style.display = "block";
    register.style.display = "none";
  } else {
    login.style.display = "none";
    register.style.display = "block";
  }
}

// =========================
// AUTO LOGIN
// =========================
if (getToken()) {
  showApp();
  showFeed();
}

