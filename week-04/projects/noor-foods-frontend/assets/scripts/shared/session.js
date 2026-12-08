const requiredRole = document.body.dataset.role;
const loginPage = requiredRole + "-login.html";

async function verifySession() {
  if (!sessionStorage.getItem("noor-token")) {
    location.replace(loginPage);
    return;
  }
  try {
    const account = await fetchData("/auth/me");
    if (account.role !== requiredRole) {
      location.replace(loginPage);
      return;
    }
    document.body.hidden = false;
    return account;
  } catch (error) {
    if (sessionStorage.getItem("noor-token")) {
      document.body.replaceChildren(document.createTextNode("Could not verify your session. Refresh to try again."));
      document.body.hidden = false;
    }
  }
}
const pageAccount = verifySession();
document.getElementById("logout").onclick = async () => {
  try {
    await fetchData("/auth/logout", "POST");
    sessionStorage.removeItem("noor-token");
    location.replace(loginPage);
  } catch (error) {
    alert("Sign-out failed. " + error.message);
  }
};
window.addEventListener("pageshow", event => { if (event.persisted) location.reload(); });
