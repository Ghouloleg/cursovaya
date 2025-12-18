const API = location.origin + "/api";
const DEFAULT_CHAT_NAME = "Общий";

let token = localStorage.getItem("token");
let user = JSON.parse(localStorage.getItem("user") || "null");
let ws = null;

let chatId = null;

const authSection = document.getElementById("auth");
const appSection = document.getElementById("app");

const authForm = document.getElementById("auth-form");
const authError = document.getElementById("auth-error");

const whoami = document.getElementById("whoami");
const logoutBtn = document.getElementById("logout");

const messagesEl = document.getElementById("messages");
const sendForm = document.getElementById("send");
const textEl = document.getElementById("text");

function showAuth() {
  authSection.classList.remove("hidden");
  appSection.classList.add("hidden");
  authError.textContent = "";
  renderWhoami();
}

function showApp() {
  authSection.classList.add("hidden");
  appSection.classList.remove("hidden");
  renderWhoami();
}

function renderWhoami() {
  whoami.textContent = user ? `Вы: ${user.name}` : "";
}

function authHeaders() {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function api(path, opts = {}) {
  const res = await fetch(API + path, {
    ...opts,
    headers: {
      ...(opts.headers || {}),
      ...authHeaders(),
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || JSON.stringify(data) || `HTTP ${res.status}`);
  return data;
}
async function ensureDefaultChat() {
  const chats = await api("/chats");
  let c = chats.find((x) => x.name === DEFAULT_CHAT_NAME);
  if (!c) {
    c = await api("/chats", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: DEFAULT_CHAT_NAME }),
    });
  }

  chatId = c.id;
}
authForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const action = e.submitter?.dataset?.action;
  authError.textContent = "";

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const name = document.getElementById("name").value.trim();

  try {
    const body = { email, password };
    if (action === "register") body.name = name || "User";

    const data = await api(`/auth/${action}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    token = data.token;
    user = data.user;
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));

    showApp();
    await ensureDefaultChat();
    await loadMessages();
    connectWS();
  } catch (err) {
    authError.textContent = err.message;
  }
});

logoutBtn.addEventListener("click", () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  token = null;
  user = null;
  chatId = null;
  if (ws) ws.close();
  ws = null;
  showAuth();
});

async function fetchMe() {
  const data = await api("/auth/me");
  user = data.user;
  localStorage.setItem("user", JSON.stringify(user));
}
async function loadMessages() {
  if (!chatId) return;
  const msgs = await api(`/chats/${chatId}/messages`);
  renderMessages(msgs);
}

function renderMessages(msgs) {
  messagesEl.innerHTML = "";
  msgs.forEach(renderMessage);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function renderMessage(m) {
  const wrap = document.createElement("div");
  wrap.className = "msg";
  wrap.dataset.id = String(m.id);

  const meta = document.createElement("div");
  meta.className = "meta";
  const author = m.user_name ? m.user_name : `user#${m.user_id}`;
  meta.innerHTML = `<span>${author}</span><span>${new Date(m.created_at).toLocaleString()}</span>`;

  const text = document.createElement("div");
  text.className = "text";
  text.textContent = m.text;

  const actions = document.createElement("div");
  actions.className = "actions";
  if (user && Number(m.user_id) === Number(user.id)) {
    const btnEdit = document.createElement("button");
    btnEdit.type = "button";
    btnEdit.textContent = "Редактировать";
    btnEdit.onclick = async () => {
      const next = prompt("Новый текст:", m.text);
      if (next === null) return;

      const updated = await api(`/chats/${m.chat_id}/messages/${m.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: next }),
      });

      const card = messagesEl.querySelector(`.msg[data-id="${m.id}"] .text`);
      if (card) card.textContent = updated.text;
    };

    const btnDel = document.createElement("button");
    btnDel.type = "button";
    btnDel.textContent = "Удалить";
    btnDel.onclick = async () => {
      if (!confirm("Удалить сообщение?")) return;
      await api(`/chats/${m.chat_id}/messages/${m.id}`, { method: "DELETE" });
      const card = messagesEl.querySelector(`.msg[data-id="${m.id}"]`);
      if (card) card.remove();
    };

    actions.appendChild(btnEdit);
    actions.appendChild(btnDel);
  }

  wrap.appendChild(meta);
  wrap.appendChild(text);
  if (actions.childNodes.length) wrap.appendChild(actions);
  messagesEl.appendChild(wrap);
}

sendForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!chatId) return;
  const text = textEl.value.trim();
  if (!text) return;

  const msg = await api(`/chats/${chatId}/messages`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });

  textEl.value = "";
  const exists = messagesEl.querySelector(`.msg[data-id="${msg.id}"]`);
  if (!exists) renderMessage(msg);

  messagesEl.scrollTop = messagesEl.scrollHeight;
});
function connectWS() {
  if (!token) return;
  if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) return;

  const proto = location.protocol === "https:" ? "wss" : "ws";
  ws = new WebSocket(`${proto}://${location.host}?token=${encodeURIComponent(token)}`);

  ws.onopen = () => {
    if (chatId) ws.send(JSON.stringify({ type: "join", chatId }));
  };

  ws.onclose = () => {};
  ws.onerror = () => {};

  ws.onmessage = (ev) => {
    try {
      const data = JSON.parse(ev.data);

      if (data.type === "message:new" && data.message) {
        if (Number(data.chatId) !== Number(chatId)) return;
        const exists = messagesEl.querySelector(`.msg[data-id="${data.message.id}"]`);
        if (!exists) {
          renderMessage(data.message);
          messagesEl.scrollTop = messagesEl.scrollHeight;
        }
      }

      if (data.type === "message:update" && data.message) {
        if (Number(data.chatId) !== Number(chatId)) return;
        const card = messagesEl.querySelector(`.msg[data-id="${data.message.id}"] .text`);
        if (card) card.textContent = data.message.text;
      }

      if (data.type === "message:delete" && data.messageId) {
        if (Number(data.chatId) !== Number(chatId)) return;
        const card = messagesEl.querySelector(`.msg[data-id="${data.messageId}"]`);
        if (card) card.remove();
      }
    } catch {}
  };
}
(async function init() {
  if (!token) return showAuth();

  try {
    await fetchMe();
    showApp();
    await ensureDefaultChat();
    await loadMessages();
    connectWS();
  } catch {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    token = null;
    user = null;
    showAuth();
  }
})();
