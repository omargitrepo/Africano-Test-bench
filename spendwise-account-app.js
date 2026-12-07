import { SpendWiseStorage } from './spendwise-account-storage.js';

document.addEventListener("DOMContentLoaded", () => {
  const authSection = document.getElementById("authSection");
  const accountSection = document.getElementById("accountSection");

  const authForm = document.getElementById("authForm");
  const settingsForm = document.getElementById("settingsForm");

  const loginTab = document.getElementById("loginTab");
  const registerTab = document.getElementById("registerTab");

  const formTitle = document.getElementById("formTitle");
  const authSubmit = document.getElementById("authSubmit");
  const authMessage = document.getElementById("authMessage");
  const settingsMessage = document.getElementById("settingsMessage");

  let registerMode = false;

  function showMessage(element, message, error = false) {
    element.textContent = message;
    element.className = error ? "message error" : "message success";
  }

  function setMode(register) {
    registerMode = register;

    loginTab.classList.toggle("active", !register);
    registerTab.classList.toggle("active", register);

    formTitle.textContent = register ? "Create your account" : "Welcome back";
    authSubmit.textContent = register ? "Create account" : "Login";

    document.getElementById("password").autocomplete =
      register ? "new-password" : "current-password";

    authMessage.textContent = "";
  }

  function applyTheme(theme) {
    document.body.classList.toggle("dark", theme === "dark");
  }

  function showAccount(user) {
    authSection.classList.add("hidden");
    accountSection.classList.remove("hidden");

    const settings = user.settings;

    document.getElementById("welcomeName").textContent =
      settings.displayName || user.username;

    document.getElementById("displayName").value =
      settings.displayName || user.username;

    document.getElementById("currency").value =
      settings.currency || "HUF";

    document.getElementById("theme").value =
      settings.theme || "light";

    document.getElementById("weekStart").value =
      settings.weekStart || "monday";

    document.getElementById("reminders").checked =
      settings.reminders ?? true;

    applyTheme(settings.theme || "light");
  }

  function showLogin() {
    accountSection.classList.add("hidden");
    authSection.classList.remove("hidden");
    settingsMessage.textContent = "";
    applyTheme("light");
  }

  loginTab.addEventListener("click", () => setMode(false));
  registerTab.addEventListener("click", () => setMode(true));

  authForm.addEventListener("submit", async event => {
    event.preventDefault();

    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    authSubmit.disabled = true;

    try {
      if (registerMode) {
        await SpendWiseStorage.register(username, password);
        showMessage(authMessage, "Account created! You can now log in.");
        setMode(false);
        document.getElementById("password").value = "";
      } else {
        const user = await SpendWiseStorage.login(username, password);
        authForm.reset();
        showAccount(user);
      }
    } catch (error) {
      showMessage(authMessage, error.message, true);
    } finally {
      authSubmit.disabled = false;
    }
  });

  settingsForm.addEventListener("submit", event => {
    event.preventDefault();

    const settings = {
      displayName: document.getElementById("displayName").value.trim(),
      currency: document.getElementById("currency").value,
      theme: document.getElementById("theme").value,
      weekStart: document.getElementById("weekStart").value,
      reminders: document.getElementById("reminders").checked
    };

    if (!settings.displayName) {
      showMessage(settingsMessage, "Please enter a display name.", true);
      return;
    }

    try {
      SpendWiseStorage.saveSettings(settings);

      const user = SpendWiseStorage.getCurrentUser();
      showAccount(user);

      showMessage(settingsMessage, "Your settings have been saved!");
    } catch (error) {
      showMessage(settingsMessage, error.message, true);
    }
  });

  document.getElementById("logoutButton").addEventListener("click", () => {
    SpendWiseStorage.logout();
    showLogin();
  });

  const existingUser = SpendWiseStorage.getCurrentUser();

  if (existingUser) {
    showAccount(existingUser);
  } else {
    showLogin();
  }
});
