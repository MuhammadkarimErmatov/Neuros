var root = document.documentElement;
var themeBtn = document.getElementById("themeBtn");
var authModal = document.getElementById("authModal");
var authForm = document.getElementById("authForm");
var authTitle = document.getElementById("authTitle");
var authClose = document.getElementById("authClose");
var authStatus = document.getElementById("authStatus");
var toast = document.getElementById("toast");
var videoModal = document.getElementById("videoModal");
var videoPlayer = document.getElementById("videoPlayer");
var videoClose = document.getElementById("videoClose");
var videoButtons = document.querySelectorAll("#watchVideo, #introVideo");
var heroScreen = document.querySelector(".hero-screen");
var introPlayer = document.getElementById("introPlayer");
var openAuthButtons = document.querySelectorAll("[data-open-auth]");
var authTabButtons = document.querySelectorAll("[data-auth-tab]");
var nameField = document.getElementById("nameField");
var navActions = document.querySelector(".nav-actions");
var authMode = "signup";
var introVideoUrl = "https://www.youtube.com/embed/ysz5S6PUM-U?autoplay=1&rel=0";

function setTheme(theme) {
  root.setAttribute("data-theme", theme);
  localStorage.setItem("neuros-theme", theme);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");

  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(function () {
    toast.classList.remove("show");
  }, 2400);
}

function setAuthMode(mode) {
  authMode = mode;
  authTitle.textContent = mode === "login" ? "Log in to Neuros" : "Create your Neuros account";

  if (nameField) {
    nameField.parentElement.style.display = mode === "login" ? "none" : "grid";
    nameField.required = mode === "signup";
  }

  authTabButtons.forEach(function (button) {
    button.classList.toggle("active", button.dataset.authTab === mode);
  });

  authStatus.textContent = "";
}

function getStoredUser() {
  var savedUser = localStorage.getItem("neuros-user");
  return savedUser ? JSON.parse(savedUser) : null;
}

function saveUser(user) {
  localStorage.setItem("neuros-user", JSON.stringify(user));
  renderAuthState();
}

function logout() {
  localStorage.removeItem("neuros-user");
  renderAuthState();
  showToast("You have logged out.");
}

function renderAuthState() {
  var user = getStoredUser();
  var oldAccount = document.querySelector(".account-chip");

  if (oldAccount) {
    oldAccount.remove();
  }

  if (!user || !navActions) {
    return;
  }

  var account = document.createElement("button");
  account.className = "account-chip btn btn-light";
  account.type = "button";
  account.textContent = user.name || user.email.split("@")[0];
  account.title = "Click to log out";
  account.addEventListener("click", logout);
  navActions.appendChild(account);
}

function openVideo() {
  if (heroScreen && introPlayer) {
    heroScreen.classList.add("playing");
    heroScreen.scrollIntoView({ behavior: "smooth", block: "center" });
    introPlayer.play().catch(function () {
      showToast("Video tayyor. Play tugmasini bosing.");
    });
    return;
  }

  videoPlayer.src = introVideoUrl;
  videoModal.showModal();
}

function closeVideo() {
  videoModal.close();
  videoPlayer.src = "";
}

var savedTheme = localStorage.getItem("neuros-theme");
var prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
setTheme(savedTheme || (prefersDark ? "dark" : "light"));
renderAuthState();
setAuthMode("signup");

themeBtn.addEventListener("click", function () {
  var nextTheme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  setTheme(nextTheme);
});

openAuthButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    setAuthMode(button.textContent.toLowerCase().includes("demo") ? "login" : "signup");
    authModal.showModal();
  });
});

authClose.addEventListener("click", function () {
  authModal.close();
});

authModal.addEventListener("click", function (event) {
  if (event.target === authModal) {
    authModal.close();
  }
});

authTabButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    setAuthMode(button.dataset.authTab);
  });
});

authForm.addEventListener("submit", function (event) {
  event.preventDefault();

  if (!authForm.checkValidity()) {
    authForm.reportValidity();
    return;
  }

  var data = new FormData(authForm);
  var email = String(data.get("email")).trim();
  var name = String(data.get("name") || "").trim();
  var user = {
    email: email,
    name: name || email.split("@")[0],
    mode: authMode
  };

  saveUser(user);
  authStatus.textContent = authMode === "login" ? "Logged in successfully." : "Account created successfully.";
  showToast("Welcome, " + user.name + ".");

  window.setTimeout(function () {
    authModal.close();
    authForm.reset();
    setAuthMode("signup");
  }, 650);
});

videoButtons.forEach(function (button) {
  button.addEventListener("click", openVideo);
});

videoClose.addEventListener("click", closeVideo);

videoModal.addEventListener("click", function (event) {
  if (event.target === videoModal) {
    closeVideo();
  }
});

videoModal.addEventListener("close", function () {
  videoPlayer.src = "";
});
