const form = document.getElementById("login");
const role = document.body.dataset.login;
const feedback = document.getElementById("feedback");
const mode = document.getElementById("mode");
let registering = false;

if (mode) mode.onclick = async () => {
  registering = !registering;
  feedback.textContent = "";
  const fields = document.getElementById("registration");
  fields.hidden = !registering;
  for (const input of fields.querySelectorAll("input, select")) input.disabled = !registering;
  form.elements.password.minLength = registering ? 12 : 1;
  form.elements.password.autocomplete = registering ? "new-password" : "current-password";
  document.querySelector("h1").textContent = registering ? "Create your account" : "Customer sign-in";
  document.getElementById("submit").textContent = registering ? "Create account" : "Sign in";
  mode.textContent = registering ? "Use an existing account" : "Create a customer account";
  if (registering && form.elements.city_id.options.length === 1) {
    try {
      const cities = await fetchData("/auth/cities");
      form.elements.city_id.replaceChildren(new Option("Choose your city", ""),
        ...cities.map(city => new Option(city.name, city.id)));
    } catch (error) { feedback.textContent = error.message; }
  }
};

form.onsubmit = async event => {
  event.preventDefault();
  const submit = document.getElementById("submit");
  submit.disabled = true;
  if (mode) mode.disabled = true;
  feedback.textContent = "";
  try {
    const credentials = {email: form.elements.email.value.trim(), password: form.elements.password.value};
    if (registering) {
      await fetchData("/auth/register", "POST", {...credentials, name: form.elements.name.value,
        city_id: Number(form.elements.city_id.value)});
      await mode.onclick();
      feedback.textContent = "Account created.";
    }
    const result = await fetchData("/auth/login/" + role, "POST", credentials);
    sessionStorage.setItem("noor-token", result.token);
    location.replace(role === "admin" ? "index.html" : "shop.html");
  } catch (error) {
    feedback.textContent += " " + error.message;
  } finally {
    submit.disabled = false;
    if (mode) mode.disabled = false;
  }
};
