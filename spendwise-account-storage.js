
export const SpendWiseStorage = (() => {
  const USERS_KEY = "spendwise_addon_users";
  const SESSION_KEY = "spendwise_addon_session";

  function getUsers() {
    try {
      return JSON.parse(localStorage.getItem(USERS_KEY)) || {};
    } catch {
      return {};
    }
  }

  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  async function hashPassword(password, salt) {
    const encoder = new TextEncoder();

    const key = await crypto.subtle.importKey(
      "raw",
      encoder.encode(password),
      "PBKDF2",
      false,
      ["deriveBits"]
    );

    const bits = await crypto.subtle.deriveBits(
      {
        name: "PBKDF2",
        salt: encoder.encode(salt),
        iterations: 100000,
        hash: "SHA-256"
      },
      key,
      256
    );

    return Array.from(new Uint8Array(bits))
      .map(byte => byte.toString(16).padStart(2, "0"))
      .join("");
  }

  async function register(username, password) {
    const name = username.trim().toLowerCase();

    if (name.length < 3) {
      throw new Error("Username must contain at least 3 characters.");
    }

    if (password.length < 6) {
      throw new Error("Password must contain at least 6 characters.");
    }

    const users = getUsers();

    if (users[name]) {
      throw new Error("This username already exists.");
    }

    const salt = crypto.randomUUID();

    users[name] = {
      username: name,
      salt,
      passwordHash: await hashPassword(password, salt),
      settings: {
        displayName: username.trim(),
        currency: "HUF",
        theme: "light",
        weekStart: "monday",
        reminders: true
      }
    };

    saveUsers(users);
    return true;
  }

  async function login(username, password) {
    const name = username.trim().toLowerCase();
    const users = getUsers();
    const user = users[name];

    if (!user) {
      throw new Error("Incorrect username or password.");
    }

    const hash = await hashPassword(password, user.salt);

    if (hash !== user.passwordHash) {
      throw new Error("Incorrect username or password.");
    }

    localStorage.setItem(SESSION_KEY, name);
    return user;
  }

  function getCurrentUser() {
    const username = localStorage.getItem(SESSION_KEY);

    if (!username) return null;

    return getUsers()[username] || null;
  }

  function saveSettings(settings) {
    const username = localStorage.getItem(SESSION_KEY);

    if (!username) {
      throw new Error("Please log in first.");
    }

    const users = getUsers();

    if (!users[username]) {
      throw new Error("Account not found.");
    }

    users[username].settings = {
      ...users[username].settings,
      ...settings
    };

    saveUsers(users);
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
  }

  return {
    register,
    login,
    getCurrentUser,
    saveSettings,
    logout
  };
})();
