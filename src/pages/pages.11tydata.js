// Settings shared by every page file in this folder.
export default {
  layout: "page.njk",
  permalink: (data) => `/${data.page.fileSlug}/`,
};
