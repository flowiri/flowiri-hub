## Development

Start the site and the TinaCMS backend together (CMS at http://localhost:4321/admin/index.html):

```
node scripts/copy-excalidraw-assets.mjs && npx tinacms dev -c "astro dev --ignore-lock"
```

Run it as a long-lived foreground process. Do not use `astro dev --background`: `tinacms dev` exits as soon as its child command returns, which takes the CMS backend down. `--ignore-lock` keeps Astro in the foreground when it detects an AI agent.

`npm run build:local` builds the CMS and the site without TinaCloud credentials.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
