"use strict";

const feedback = document.querySelector("#account-feedback");
const signInForm = document.querySelector("#signin-form");
const signUpForm = document.querySelector("#signup-form");
const resetRequestForm = document.querySelector("#reset-request-form");
const newPasswordForm = document.querySelector("#new-password-form");
const accountUser = document.querySelector("#account-user");
const accountEmail = document.querySelector("#account-email");
const tabs = document.querySelector("#account-tabs");

function getClient() {
  if (window.danairsSupabase) return Promise.resolve(window.danairsSupabase);
  return new Promise((resolve) => {
    window.addEventListener("danairs:supabase-ready", (event) => {
      resolve(event.detail.client);
    }, { once: true });
  });
}

const clientReady = getClient();
const accountRedirect = new URL("./account.html", window.location.href).toString();

function showMessage(message) {
  if (feedback) feedback.textContent = message;
}
function showMode(mode) {
  const isSignUp = mode === "signup";
  signInForm.hidden = mode !== "signin";
  signUpForm.hidden = !isSignUp;
  resetRequestForm.hidden = mode !== "reset";
  newPasswordForm.hidden = mode !== "new-password";
  tabs.hidden = mode === "reset" || mode === "new-password";
  tabs.querySelectorAll("button").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.mode === mode));
  });
  showMessage("");
}
function setSignedIn(user) {
  const signedIn = Boolean(user);
  accountUser.hidden = !signedIn;
  signInForm.hidden = signedIn;
  signUpForm.hidden = true;
  resetRequestForm.hidden = true;
  newPasswordForm.hidden = true;
  tabs.hidden = signedIn;
  if (signedIn) {
    accountEmail.textContent = user.email || "Signed-in customer";
    showMessage("Your account is connected.");
  }
}

tabs.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-mode]");
  if (button) showMode(button.dataset.mode);
});
document.querySelector("#forgot-open").addEventListener("click", () => showMode("reset"));
document.querySelector("#back-to-signin").addEventListener("click", () => showMode("signin"));

signInForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = new FormData(signInForm);
  const button = signInForm.querySelector('button[type="submit"]');
  button.disabled = true;
  showMessage("Signing you in…");
  try {
    const client = await clientReady;
    const { data, error } = await client.auth.signInWithPassword({
      email: String(form.get("email")).trim().toLowerCase(),
      password: String(form.get("password"))
    });
    if (error) throw error;
    setSignedIn(data.user);
  } catch (error) {
    showMessage(error.message || "We couldn't sign you in. Please try again.");
  } finally {
    button.disabled = false;
  }
});

signUpForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = new FormData(signUpForm);
  const button = signUpForm.querySelector('button[type="submit"]');
  button.disabled = true;
  showMessage("Creating your account…");
  try {
    const client = await clientReady;
    const { data, error } = await client.auth.signUp({
      email: String(form.get("email")).trim().toLowerCase(),
      password: String(form.get("password")),
      options: { emailRedirectTo: accountRedirect }
    });
    if (error) throw error;
    if (data.session) setSignedIn(data.user);
    else showMessage("Please check your email and confirm your account before signing in.");
    signUpForm.reset();
  } catch (error) {
    showMessage(error.message || "We couldn't create your account. Please try again.");
  } finally {
    button.disabled = false;
  }
});

resetRequestForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const email = String(new FormData(resetRequestForm).get("email")).trim().toLowerCase();
  const button = resetRequestForm.querySelector('button[type="submit"]');
  button.disabled = true;
  showMessage("Sending your password reset email…");
  try {
    const client = await clientReady;
    const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo: accountRedirect });
    if (error) throw error;
    showMessage("If an account exists for that email, a password reset link has been sent.");
    resetRequestForm.reset();
  } catch (error) {
    showMessage(error.message || "We couldn't send the reset email. Please try again.");
  } finally {
    button.disabled = false;
  }
});

newPasswordForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const password = String(new FormData(newPasswordForm).get("password"));
  const button = newPasswordForm.querySelector('button[type="submit"]');
  button.disabled = true;
  showMessage("Updating your password…");
  try {
    const client = await clientReady;
    const { error } = await client.auth.updateUser({ password });
    if (error) throw error;
    newPasswordForm.reset();
    showMode("signin");
    showMessage("Your password has been updated. Please sign in.");
  } catch (error) {
    showMessage(error.message || "We couldn't update your password. Please try again.");
  } finally {
    button.disabled = false;
  }
});

document.querySelector("#signout-button").addEventListener("click", async () => {
  const button = document.querySelector("#signout-button");
  button.disabled = true;
  try {
    const client = await clientReady;
    const { error } = await client.auth.signOut();
    if (error) throw error;
    accountUser.hidden = true;
    showMode("signin");
    showMessage("You have signed out.");
  } catch (error) {
    showMessage(error.message || "We couldn't sign you out. Please try again.");
  } finally {
    button.disabled = false;
  }
});

(async () => {
  const client = await clientReady;
  const { data: { user } } = await client.auth.getUser();
  setSignedIn(user);
  client.auth.onAuthStateChange((event, session) => {
    if (event === "PASSWORD_RECOVERY") showMode("new-password");
    else if (event === "SIGNED_IN") setSignedIn(session?.user);
    else if (event === "SIGNED_OUT") {
      accountUser.hidden = true;
      showMode("signin");
    }
  });
  const params = new URLSearchParams(window.location.hash.slice(1));
  if (params.get("type") === "recovery") showMode("new-password");
})();
