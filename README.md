# ORIGIN — From Bean to Cup

Every sip has a story. ORIGIN is a cinematic specialty-coffee landing page that follows a coffee cherry from the plantation to the cup. The collection features three fictional blends.

## Run locally

Use Node.js 22 or newer.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Scroll through the journey or select **Play the film** for continuous playback from the opening to the finished cup. Pause or exit from the header. Select a chapter action to jump to its shot, or use **Play this step** to watch the chapter. In the collection, use the blend controls, scroll on desktop, or swipe on a touch screen. Select **Rotate packaging** when WebGL is available, then drag the pouch or use its turn controls. In the final beat of the brew, use **Drag to turn** or focus the same control and use the arrow keys.

After the collection, try the grind-size comparison or switch among the three brew-guide methods. Each recipe can be read one step at a time or played as a short walkthrough.

```sh
npm run lint
npm run typecheck
npm run build
npm start
```

## Deploy

Import this project as a Next.js app on Vercel. The checked-in lockfile and standard npm scripts cover installation and compilation. Set `SITE_URL` to your canonical origin if you use a custom domain or deploy outside Vercel. Vercel also provides its production project domain. When a public origin is configured, the app emits canonical, Open Graph image, and sitemap URLs for that origin.

## Project notes

- [Animation architecture](docs/animation.md)
- [Art-direction review](docs/art-direction.md)
- [Asset sources and licenses](docs/assets.md)
- [Asset replacement manifest](docs/asset-replacement.md)
- [Verification and performance](docs/verification.md)
# origin
