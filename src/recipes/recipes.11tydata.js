// Settings shared by every recipe file in this folder.
export default {
  layout: "recipe.njk",
  permalink: (data) => `/${data.page.fileSlug}/`,
};
