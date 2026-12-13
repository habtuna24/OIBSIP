// Front-end demo only: anyone using this browser can read or change localStorage.
// A real system must check passwords on a server.
const USERS = "oib-users";
const SESSION = "oib-session";

function getUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS)) || {};
  } catch {
    return {};
  }
}

// Hash with PBKDF2 (SHA-256) and a random salt, so plain passwords are never stored
async function hashPassword(password, saltHex) {
  const salt = new Uint8Array(saltHex.match(/../g).map((h) => parseInt(h, 16)));
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations: 100000 },
    key,
    256
  );
  return toHex(new Uint8Array(bits));
}

function toHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function show(text, isSuccess) {
  const el = document.getElementById("message");
  if (!el) return;
  el.textContent = text;
  el.classList.toggle("success", Boolean(isSuccess));
}

function readForm() {
  return {
    name: document.getElementById("username").value.trim().toLowerCase(),
    password: document.getElementById("password").value
  };
}

// Show / hide password buttons
document.querySelectorAll(".toggle").forEach((btn) => {
  btn.addEventListener("click", () => {
    const input = document.getElementById(btn.dataset.target);
    if (!input) return;
    const showing = input.type === "text";
    input.type = showing ? "password" : "text";
    btn.textContent = showing ? "Show" : "Hide";
    btn.setAttribute("aria-label", showing ? "Show password" : "Hide password");
  });
});

const registerForm = document.getElementById("registerForm");
if (registerForm) {
  registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const { name, password } = readForm();
    if (!name || !password) return show("Please fill in both fields.");
    if (password.length < 8 || !/\d/.test(password)) {
      return show("Password needs at least 8 characters and 1 number.");
    }
    const users = getUsers();
    if (Object.hasOwn(users, name)) return show("That user already exists.");
    try {
      const salt = toHex(crypto.getRandomValues(new Uint8Array(16)));
      users[name] = { salt, hash: await hashPassword(password, salt) };
      localStorage.setItem(USERS, JSON.stringify(users));
      show("Account created. Redirecting…", true);
      setTimeout(() => { location.href = "index.html"; }, 600);
    } catch {
      show("This browser blocked the security or storage features. Try Chrome or Firefox.");
    }
  });
}

const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const { name, password } = readForm();
    if (!name || !password) return show("Please fill in both fields.");
    const users = getUsers();
    try {
      const user = Object.hasOwn(users, name) ? users[name] : null;
      // Same message either way, so we never reveal which field was wrong
      if (!user || (await hashPassword(password, user.salt)) !== user.hash) {
        return show("Incorrect username or password.");
      }
      sessionStorage.setItem(SESSION, name);
      show("Logged in. Redirecting…", true);
      setTimeout(() => { location.href = "dashboard.html"; }, 400);
    } catch {
      show("This browser blocked the security or storage features. Try Chrome or Firefox.");
    }
  });
}

const dashboard = document.getElementById("dashboard");
if (dashboard) {
  // pageshow also runs when the Back button restores the page
  window.addEventListener("pageshow", () => {
    const name = sessionStorage.getItem(SESSION);
    if (!name || !Object.hasOwn(getUsers(), name)) {
      location.replace("index.html");
      return;
    }
    document.getElementById("who").textContent = name;
    dashboard.hidden = false;
  });
  document.getElementById("logout").addEventListener("click", () => {
    sessionStorage.removeItem(SESSION);
    location.replace("index.html");
  });
}
