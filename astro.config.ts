import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";
import expressiveCode from "astro-expressive-code";
import spectre from "./package/src";
import { spectreDark } from "./src/ec-theme";

// https://astro.build/config
const config = defineConfig({
	site: "https://verybigsilver.github.io",
	output: "static",
	integrations: [
		expressiveCode({
			themes: [spectreDark],
		}),
		mdx(),
		sitemap(),
		spectre({
			name: "VeryBigsilver",
			themeColor: "#42F2FF",
			openGraph: {
				home: {
					title: "VeryBigsilver",
				},
				blog: {
					title: "Blog",
				},
				projects: {
					title: "Projects",
				},
			},
		}),
	],
});

export default config;
