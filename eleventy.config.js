import { HtmlBasePlugin } from "@11ty/eleventy";
import markdownIt from "markdown-it";

const markdown = markdownIt({ html: true, typographer: true });

const slug = (text) =>
  String(text)
    .toLowerCase()
    .replace(/&/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const plainText = (markdownText) =>
  String(markdownText ?? "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^#+\s.*$/gm, "")
    .replace(/[*_`>]/g, "")
    .replace(/\s+/g, " ")
    .trim();

// Groups recipes under each value of a list field ("categories" or "tags").
const groupBy = (recipes, field) => {
  const groups = new Map();
  for (const recipe of recipes) {
    for (const name of recipe.data[field] ?? []) {
      const key = slug(name);
      if (!groups.has(key)) {
        groups.set(key, { name, slug: key, recipes: [] });
      }
      groups.get(key).recipes.push(recipe);
    }
  }
  return [...groups.values()].sort((a, b) => a.name.localeCompare(b.name));
};

export default function (eleventyConfig) {
  eleventyConfig.addPlugin(HtmlBasePlugin);
  eleventyConfig.setLibrary("md", markdown);

  eleventyConfig.addPassthroughCopy("src/images");
  eleventyConfig.addPassthroughCopy("src/css");
  eleventyConfig.addPassthroughCopy("src/js");
  eleventyConfig.addPassthroughCopy({ "src/static": "/" });

  const newestFirst = (collectionApi) => collectionApi.getFilteredByGlob("src/recipes/*.md").sort((a, b) => b.date - a.date);

  eleventyConfig.addCollection("allRecipes", newestFirst);
  eleventyConfig.addCollection("featuredRecipes", (collectionApi) => newestFirst(collectionApi).filter((recipe) => recipe.data.featured));
  eleventyConfig.addCollection("byCategory", (collectionApi) => groupBy(newestFirst(collectionApi), "categories"));
  eleventyConfig.addCollection("byTag", (collectionApi) => groupBy(newestFirst(collectionApi), "tags"));

  eleventyConfig.addFilter("slug", slug);
  eleventyConfig.addFilter("md", (text) => markdown.render(String(text ?? "")));
  eleventyConfig.addFilter("mdInline", (text) => markdown.renderInline(String(text ?? "")));
  eleventyConfig.addFilter("plainText", plainText);
  eleventyConfig.addFilter("niceDate", (date) =>
    new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
  );
  eleventyConfig.addFilter("isoDate", (date) => new Date(date).toISOString().slice(0, 10));
  eleventyConfig.addFilter("limit", (list, count) => list.slice(0, count));
  eleventyConfig.addFilter("json", (value) => JSON.stringify(value));

  // The short teaser shown on recipe cards: the "description" field if a
  // recipe has one, otherwise the opening of its intro text.
  eleventyConfig.addFilter("teaser", (recipe, length = 150) => {
    const text = recipe.data.description || plainText(recipe.rawInput) || plainText(recipe.data.summary);
    if (text.length <= length) {
      return text;
    }
    return text.slice(0, text.lastIndexOf(" ", length)) + " …";
  });

  // The time shown beside a recipe in lists: its total, if it has one.
  eleventyConfig.addFilter("headlineTime", (times) => times?.Total ?? "");

  // Structured data that lets search engines show the recipe properly.
  eleventyConfig.addFilter("recipeSchema", (recipe, site) => {
    const schema = {
      "@context": "https://schema.org",
      "@type": "Recipe",
      name: recipe.title,
      description: plainText(recipe.summary || recipe.description || ""),
      author: { "@type": "Person", name: site.author },
      datePublished: new Date(recipe.date).toISOString().slice(0, 10),
      keywords: (recipe.tags ?? []).join(", "),
      recipeIngredient: (recipe.ingredients ?? [])
        .filter((ingredient) => !ingredient.heading)
        .map((ingredient) => `${ingredient.qty ?? ""} ${ingredient.item ?? ingredient}`.trim()),
      recipeInstructions: (recipe.method ?? [])
        .filter((step) => !step.heading)
        .map((step) => ({ "@type": "HowToStep", text: plainText(step) })),
    };
    if (recipe.image) {
      schema.image = `${site.url}/images/${recipe.image}`;
    }
    if (recipe.serves || recipe.makes) {
      schema.recipeYield = String(recipe.serves || recipe.makes);
    }
    return JSON.stringify(schema, null, 2).replace(/</g, "\\u003c");
  });

  return {
    dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
    pathPrefix: process.env.PATH_PREFIX || "/",
    markdownTemplateEngine: false,
    htmlTemplateEngine: "njk",
  };
}
