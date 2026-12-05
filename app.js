
const SUPABASE_URL = "https://khyksabjfiajxaymvcpr.supabase.co";
const SUPABASE_KEY = "sb_publishable_uNQbh9RZxVhzTn17NlOxlg_TSTDmhko";

const main = document.querySelector("main");

main.innerHTML = `
<section class="card">
<h2>🐐 GREEN HOOF Admin Login</h2>
<input id="email" type="email" placeholder="Admin Email">
<input id="password" type="password" placeholder="Password">
<button id="login">Login</button>
<button id="logout">Logout</button>
<p id="status">Please login</p>
</section>

<section class="card">
<h2>Register New Goat</h2>
<input id="tag" placeholder="Goat ID e.g. GH-001">
<input id="name" placeholder="Goat Name">
<input id="breed" placeholder="Breed">
<select id="gender">
<option value="Female">Female / मादा</option>
<option value="Male">Male / नर</option>
</select>
<input id="dob" type="date">
<input id="weight" type="number" placeholder="Weight in KG">
<input id="photo" placeholder="Photo URL (optional)">
<textarea id="note" placeholder="Public note"></textarea>
<button id="save">Save Goat</button>
</section>

<section class="card">
<h2>Goat List / बकरियों की सूची</h2>
<button id="refresh">Refresh List</button>
<div id="goats"></div>
</section>
`;

const status = document.getElementById("status");
let db;
let user;

function message(text) {
  status.textContent = text;
}

const script = document.createElement("script");
script.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";

script.onload = () => {
  if (
    SUPABASE_URL.startsWith("https://") &&
    SUPABASE_KEY.startsWith("sb_publishable_")
  ) {
    db = window.supabase.createClient(
      SUPABASE_URL,
      SUPABASE_KEY
    );
    message("Database connected. Please login.");
  } else {
    message("Please add Supabase URL and Publishable Key in app.js");
  }
};

document.head.appendChild(script);

document.getElementById("login").onclick = async () => {
  if (!db) return message("Database setup pending.");

  const { data, error } = await db.auth.signInWithPassword({
    email: document.getElementById("email").value,
    password: document.getElementById("password").value
  });

  if (error) return message(error.message);

  user = data.user;
  message("Login successful!");
  loadGoats();
};

document.getElementById("logout").onclick = async () => {
  if (db) await db.auth.signOut();
  user = null;
  message("Logged out");
  document.getElementById("goats").innerHTML = "";
};

document.getElementById("save").onclick = async () => {
  if (!db || !user) return message("Please login first.");

  const goat = {
    owner_id: user.id,
    tag_id: document.getElementById("tag").value.trim(),
    name: document.getElementById("name").value.trim(),
    breed: document.getElementById("breed").value.trim(),
    gender: document.getElementById("gender").value,
    dob: document.getElementById("dob").value || null,
    weight_kg: Number(document.getElementById("weight").value) || null,
    photo_url: document.getElementById("photo").value.trim() || null,
    public_note: document.getElementById("note").value.trim() || null
  };

  const { error } = await db.from("goats").insert(goat);

  if (error) return message(error.message);

  message("Goat registered successfully!");
  loadGoats();
};

async function loadGoats() {
  if (!db || !user) return;

  const { data, error } = await db
    .from("goats")
    .select("tag_id,name,breed,gender,dob,weight_kg")
    .order("created_at", { ascending: false });

  if (error) return message(error.message);

  document.getElementById("goats").innerHTML =
    data.map(g => `
      <div style="padding:10px;border-bottom:1px solid #ddd">
        <b>${safe(g.tag_id)}</b> - ${safe(g.name || "")}<br>
        ${safe(g.breed)} | ${safe(g.gender)} |
        ${g.weight_kg ?? "-"} KG
      </div>
    `).join("") || "No goats registered yet.";
}

function safe(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}

document.getElementById("refresh").onclick = loadGoats;
