const photoSelect = fields.elements.photo;
for (const [label, photo] of Object.entries(images)) {
  photoSelect.add(new Option(label[0].toUpperCase() + label.slice(1), photo));
}

const resource = {
  name: "category",
  path: "/categories",
  prepare(editing, row) {
    return () => {
      document.querySelector("#remove-photo").closest("label").hidden =
        !row.image_version;
    };
  },
  async preparePayload(payload) {
    const file = document.querySelector("#photo-file").files[0];
    if (file) {
      if (!file.size || file.size > 2 * 1024 * 1024)
        throw new Error("Choose a nonempty photo up to 2 MB.");
      payload.upload = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(",")[1]);
        reader.onerror = () => reject(new Error("Could not read that photo."));
        reader.readAsDataURL(file);
      });
    } else if (document.querySelector("#remove-photo").checked) {
      payload.upload = "";
    }
  },
  details: (row) =>
    [
      row.name,
      "Category ID: " + row.category_id,
      row.description,
      row.image_version && "Uploaded photo saved in database",
      row.image_url && "Image link: " + row.image_url,
      "Photo: " +
        Array.from(photoSelect.options).find(
          (option) => option.value === row.photo,
        )?.text,
    ]
      .filter(Boolean)
      .join("\n"),
  reload: loadCategories,
};

async function loadCategories() {
  try {
    const categories = await fetchData(resource.path);
    list.replaceChildren();
    for (const category of categories) {
      addCard({
        title: category.name,
        image: categoryImage(category),
        imageUrl: categoryImageUrl(category),
        detail: category.description,
        key: "Category #" + category.category_id,
        id: category.category_id,
      });
    }
    message.textContent = categories.length ? "" : "No categories yet.";
  } catch (error) {
    message.textContent = "Could not load categories. " + error.message;
  }
}

loadCategories();
