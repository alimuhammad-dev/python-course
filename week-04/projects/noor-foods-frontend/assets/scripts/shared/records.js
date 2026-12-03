const list = document.querySelector(".cards");
const message = document.querySelector('[role="status"]');
const template = document.querySelector("#card-template");

function createPager(path, renderCard, emptyMessage) {
  const searchForm = document.querySelector("#search-form");
  const filtersFromForm = () => {
    const params = new URLSearchParams();
    for (const [key, value] of new FormData(searchForm)) {
      if (value.trim()) params.set(key, value.trim());
    }
    return params;
  };
  let filters = filtersFromForm();
  const select = document.querySelector("#page-size");
  const previous = document.querySelector("#previous");
  const next = document.querySelector("#next");
  const saved = new URL(location.href).searchParams.get("pageSize");
  if (Array.from(select.options).some((option) => option.value === saved))
    select.value = saved;

  let offset = 0;
  let version = 0;
  let observer;
  const name = path.slice(1);

  async function load(start = offset, append = false) {
    const request = ++version;
    observer?.disconnect();
    const showAll = select.value === "all";
    previous.disabled = next.disabled = true;
    next.textContent = "Next";
    const query = new URLSearchParams(filters);
    const size = showAll ? 100 : Number(select.value);
    query.set("limit", showAll ? size : size + 1);
    query.set("offset", start);
    try {
      const rows = await fetchData(path + "?" + query);
      if (request !== version) return;
      if (showAll) {
        offset = 0;
        if (!append) list.replaceChildren();
        rows.forEach((row) => renderCard(row, filters));
        const count = list.childElementCount;
        if (rows.length === size) {
          message.textContent =
            count + " " + name + " loaded. Scroll for more.";
          observer = new IntersectionObserver(
            ([entry]) => {
              if (entry.isIntersecting && request === version)
                load(count, true);
            },
            { rootMargin: "200px" },
          );
          observer.observe(document.querySelector("#list-end"));
        } else {
          message.textContent = count
            ? "Showing all " + name + " (" + count + ")."
            : emptyMessage;
        }
        return;
      }
      if (!rows.length && start > 0) return load(Math.max(0, start - size));

      list.replaceChildren();
      const page = rows.slice(0, size);
      page.forEach((row) => renderCard(row, filters));
      offset = start;
      previous.disabled = start === 0;
      next.disabled = rows.length <= size;
      message.textContent = page.length
        ? "Showing " +
          name +
          " " +
          (start + 1) +
          " to " +
          (start + page.length) +
          "."
        : emptyMessage;
    } catch (error) {
      if (request !== version) return;
      if (!append) list.replaceChildren();
      offset = showAll ? 0 : start;
      previous.disabled = offset === 0;
      if (showAll) {
        next.textContent = "Retry";
        next.disabled = false;
      }
      message.textContent = "Could not load " + name + ". " + error.message;
    }
  }

  function updateStatusLink() {
    if (!searchForm.elements.namedItem("status")) return;
    const url = new URL(location.href);
    if (filters.has("status"))
      url.searchParams.set("status", filters.get("status"));
    else url.searchParams.delete("status");
    history.replaceState(null, "", url);
  }

  searchForm.onsubmit = (event) => {
    event.preventDefault();
    filters = filtersFromForm();
    updateStatusLink();
    load(0);
  };
  searchForm.onreset = () => {
    filters = new URLSearchParams();
    updateStatusLink();
    load(0);
  };
  select.onchange = () => {
    const url = new URL(location.href);
    url.searchParams.set("pageSize", select.value);
    history.replaceState(null, "", url);
    return load(0);
  };
  previous.onclick = () => load(Math.max(0, offset - Number(select.value)));
  next.onclick = () =>
    select.value === "all"
      ? load(list.childElementCount, true)
      : load(offset + Number(select.value));
  return load;
}

const images = {
  rice: "rice",
  flour: "flour",
  "cooking oil": "oil",
  spices: "spices",
  lentils: "lentils",
  tea: "tea",
  dairy: "dairy",
  snacks: "snacks",
  beverages: "beverages",
  household: "household",
  "frozen food": "frozen",
};

function categoryImageUrl(category) {
  if (category?.image_version) {
    return (
      apiUrl +
      "/categories/" +
      category.category_id +
      "/image?v=" +
      category.image_version
    );
  }
  return category?.image_url;
}

function categoryImage(category) {
  if (category?.photo && category.photo !== "auto") return category.photo;
  const key = category?.name.toLowerCase();
  if (Object.hasOwn(images, key)) {
    return images[key];
  }
  return "grocery";
}

function addCard({
  title,
  image,
  imageUrl,
  detail,
  key,
  status,
  tone,
  id,
  facts = [],
  editable = true,
  actions: cardActions = ["View", "Edit", "Delete"],
}) {
  const card = template.content.cloneNode(true);
  card.querySelector(".card-title").textContent = title;
  const photo = card.querySelector(".card-image");
  const libraryPhoto = "assets/images/" + image + ".jpg";
  if (imageUrl) {
    photo.referrerPolicy = "no-referrer";
    photo.addEventListener(
      "error",
      () => {
        photo.src = libraryPhoto;
      },
      { once: true },
    );
  }
  photo.src = imageUrl || libraryPhoto;
  if (detail) {
    card.querySelector(".card-detail").textContent = detail;
  }
  card.querySelector(".record-key").textContent = key;
  if (status) {
    const badge = card.querySelector(".card-status");
    badge.textContent = status;
    badge.classList.add(tone);
  }
  for (const [label, value] of facts) {
    const pair = document.createElement("div");
    const term = document.createElement("dt");
    const description = document.createElement("dd");
    term.textContent = label;
    description.textContent = value;
    pair.append(term, description);
    card.querySelector(".facts").append(pair);
  }
  const actions = card.querySelector(".actions");
  for (const action of cardActions) {
    if (action === "Edit" && !editable) continue;
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = action;
    button.className = "action-" + action.toLowerCase();
    button.setAttribute("aria-label", action + " " + title);
    button.onclick = () => openRecord(action, id, title);
    actions.append(button);
  }

  list.append(card);
}

const dialog = document.querySelector("dialog");
const recordForm = document.querySelector("#record-form");
const fields = recordForm.querySelector("fieldset");
const confirmButton = document.querySelector("#confirm");
const closeButton = document.querySelector("#close-dialog");
const description = document.querySelector("#dialog-description");
const dialogError = dialog.querySelector('[role="alert"]');
let dialogVersion = 0;
let saveRecord;

function setOptions(select, options) {
  select.replaceChildren(new Option("Select an option", ""));
  for (const [value, label] of options) select.add(new Option(label, value));
}

async function openRecord(action, id, title) {
  const version = ++dialogVersion;
  const path = id == null ? resource.path : resource.path + "/" + id;
  const command = resource.commands?.[action];
  const editing = action === "Edit";
  const formMode = action === "Add" || editing;
  recordForm.reset();
  for (const input of fields.elements) {
    input.disabled = false;
    input.closest("label").hidden = false;
  }
  saveRecord = null;
  fields.hidden = true;
  fields.disabled = !formMode;
  dialogError.textContent = "";
  description.textContent = "Loading...";
  closeButton.textContent = "Close";
  confirmButton.hidden = true;
  document.querySelector("#dialog-title").textContent =
    action + " " + resource.name;
  dialog.showModal();
  try {
    const row =
      id != null && !command && action !== "Delete"
        ? await fetchData(path)
        : {};
    if (version !== dialogVersion) return;
    description.textContent = "";
    if (formMode) {
      const configure = await resource.prepare(editing, row);
      if (version !== dialogVersion) return;
      configure?.();
      for (const input of fields.elements) {
        if (row[input.name] == null) continue;
        if (input.type === "checkbox") input.checked = row[input.name];
        else input.value = row[input.name];
      }
      fields.hidden = false;
    } else if (command) {
      description.textContent = command.prompt(title);
    } else {
      description.textContent =
        action === "View"
          ? resource.details(row)
          : 'Permanently delete "' + title + '"?' + (resource.deleteNote || "");
    }
    if (action !== "View") {
      confirmButton.hidden = false;
      confirmButton.textContent = formMode ? "Save" : action;
      closeButton.textContent = "Cancel";
      saveRecord = async () => {
        if (command) return command.save(path);
        if (action === "Delete") return fetchData(path, "DELETE");
        const payload = {};
        for (const input of fields.elements) {
          if (!input.name || input.disabled || input.type === "search")
            continue;
          const value =
            input.type === "checkbox" ? input.checked : input.value.trim();
          if (!editing || String(row[input.name]) !== String(value))
            payload[input.name] = value;
        }
        if (resource.preparePayload) await resource.preparePayload(payload);
        if (editing && !Object.keys(payload).length) return;
        await fetchData(path, editing ? "PATCH" : "POST", payload);
      };
    }
    if (formMode) fields.querySelector(":is(input, select):enabled")?.focus();
  } catch (error) {
    description.textContent = "";
    dialogError.textContent = error.message;
  }
}

closeButton.onclick = () => dialog.close();
dialog.onclose = () => {
  dialogVersion++;
};
dialog.oncancel = (event) => {
  if (confirmButton.disabled) event.preventDefault();
};
document.querySelector("#create").onclick = () => openRecord("Add");
recordForm.onsubmit = async (event) => {
  event.preventDefault();
  if (!saveRecord || confirmButton.disabled) return;
  closeButton.disabled = confirmButton.disabled = true;
  dialogError.textContent = "";
  try {
    const pending = saveRecord();
    fields.disabled = true;
    await pending;
    dialog.close();
    await resource.reload();
  } catch (error) {
    dialogError.textContent = error.message;
  } finally {
    fields.disabled = fields.hidden;
    closeButton.disabled = confirmButton.disabled = false;
  }
};
