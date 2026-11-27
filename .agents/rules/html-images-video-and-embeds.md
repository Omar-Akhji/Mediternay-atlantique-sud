---
trigger: model_decision
description: Apply when adding or optimizing <img>, <picture>, <video>, <audio>, <track>, <iframe>, <canvas>, <svg>, <model>, or media embeds.
---

# Semantic HTML: Images, `<video>`, `<audio>` & Embeds

## Images & Responsive Media (`<img>`, `<picture>`)

| Attribute | Notes |
| :--- | :--- |
| `src`, `alt` | Both required. Use `alt=""` (empty) strictly for purely decorative images. |
| `width`, `height` | Always set to prevent layout shift (CLS). |
| `loading` | `lazy` or `eager` (✅). **Never** lazy-load the LCP image. Chromium-only for `<video>`/`<audio>` (see below). |
| `decoding` | `async`, `sync`, `auto`. |
| `srcset`, `sizes` | Resolution/width candidates and layout width hint. |
| `sizes="auto"` | 🟡 Uses rendered layout width. Valid only with `loading="lazy"`. Held from Baseline due to `WebKit Bug 324661` (SVG distortion with `object-fit`, resolved upstream 28 Oct 2026, awaiting stable rollout). Write `sizes="auto, 100vw"` as a safe fallback. |
| `fetchpriority` | Set `high` on the LCP image (🆕). |
| `controls` | 🟡 Safari: spatial and panorama controls on visionOS / Safari 27. |
| `usemap`, `ismap` | Client-side and server-side image maps. |
| `elementtiming` | Registers the image with the Element Timing API. |

```html
<picture>
  <source
    type="image/avif"
    srcset="hero-480.avif 480w, hero-960.avif 960w, hero-1920.avif 1920w"
    sizes="(max-width: 600px) 100vw, 80vw"
  />
  <source
    type="image/webp"
    srcset="hero-480.webp 480w, hero-960.webp 960w, hero-1920.webp 1920w"
    sizes="(max-width: 600px) 100vw, 80vw"
  />
  <img
    src="hero-960.jpg"
    alt="Describe the image"
    width="1920"
    height="1080"
    fetchpriority="high"
    decoding="async"
  />
</picture>
```

- **Above the fold:** `loading="eager"` (default), `fetchpriority="high"`, optionally preload with matching `imagesrcset` and `imagesizes`.
- **Below the fold:** `loading="lazy"`, `decoding="async"`, and `sizes="auto, 100vw"` if layout width is not known up front.
- **Image maps:** `<map name>` plus `<area shape coords href alt>`; `shape` is `rect`, `circle`, `poly`, or `default`.

## `<video>` & `<audio>`

| Attribute | Notes |
| :--- | :--- |
| `src` or `<source>` children | Multiple formats; browser picks the first it can play. |
| `controls` | Native playback UI. |
| `autoplay` | Requires `muted` in all major browsers. |
| `loop`, `poster`, `preload` | Loop; thumbnail; `none`, `metadata`, or `auto`. |
| `playsinline` | Stay inline on iOS. |
| `loading="lazy"` | 🟡 Chromium-only (Chrome 148+). Lazy `<video>` **requires explicit `width` and `height`**, and lazy `<audio>` **requires `controls`**, or they never intersect the viewport and never load. |
| `width`, `height` | Prevent layout shift (CLS). |
| `crossorigin` | Required for canvas use. |
| `disablepictureinpicture`, `disableremoteplayback` | Opt out of Picture-in-Picture and cast. |

- `<audio>` shares these attributes except `poster`, `playsinline`, and `width`/`height`.
- `<track>`: `kind` (`subtitles`, `captions`, `descriptions`, `chapters`, `metadata`), `src` (`.vtt`), `srclang` (required for subtitles), `label`, `default`.

```html
<video controls poster="thumb.jpg" width="1280" height="720">
  <source src="video.webm" type="video/webm" />
  <source src="video.mp4" type="video/mp4" />
  <track kind="captions" src="en.vtt" srclang="en" label="English" default />
</video>
```

## `<iframe>`, Embeds & Graphics

| Element | Notes |
| :--- | :--- |
| `<iframe>` | Always add a `title` and explicit `width`/`height`. `loading="lazy"` is ✅ (Widely available since Jun 2026). `sandbox` restricts capabilities. `allow` grants Permissions Policy (camera, microphone, fullscreen). `credentialless` is 🟡 Chromium-first. |
| `<embed>`, `<object>` | Legacy plugin-style embeds; prefer `<img>`, `<video>`, `<iframe>`. |
| `<canvas>` | JS drawing surface (2D, WebGL, WebGPU). Fires `contextlost` and `contextrestored`. Always set `width`/`height`. |
| `<svg>` | Inline vector graphics, styleable with CSS. |
| `<model>` | 🟡 3D model embed, Safari 27 (iOS, iPadOS, macOS; visionOS earlier). Takes `<source>` children plus an `<img>` fallback. Attributes include `environmentmap` and `stagemode`. |
