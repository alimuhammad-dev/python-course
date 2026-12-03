const photoSelect = fields.elements.photo;
for (const [label, photo] of Object.entries(images)) {
  photoSelect.add(new Option(label[0].toUpperCase() + label.slice(1), photo));
}

const resource = {
  name: "category",
  path: "/categories",
  prepare() {},
  details: (row) =>
    [
      row.name,
      "Category ID: " + row.category_id,
      row.description,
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
        imageUrl: category.image_url,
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
