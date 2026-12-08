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

