# Rendering audit and verification

## Causes of the softness

The previous foliage shader mixed the foreground color with a displaced copy before blending it into the shot at reduced opacity. It also had two separate resolution controllers that could drive rendering below one pixel per CSS pixel. The film layer dissolved into the page via CSS opacity, texture sampling used no mipmaps, and focus blur used the same blend across much of the frame. There were no temporal accumulation, motion blur, CSS backdrop blur or separate render-target passes.

The revised foreground uses one color sample, a cutout threshold with coverage antialiasing at the edges, and mipmapped sRGB textures with anisotropic filtering. It moves in and out through framing. The renderer uses one adaptive resolution controller with a DPR floor of 1 and a cooldown between adjustments. Subtle rack focus is constrained away from the subject. The stage ends with an in-shader wipe, and the canvas is clipped away from the entering collection. The typography remains in the DOM.

## Browser checks

- Lint, strict TypeScript, and the Next.js production build succeeded in the Desktop project.
- Captured before and after at 1440 × 900, 1280 × 800, 768 × 850, and 390 × 844. Reviewed the major sections at all four widths. Reviewed five brew checkpoints at all four widths and five checkpoints of every story chapter at 1440 and 390.
- Verified the five normalized brew states in forward, reverse, and repeated passes. Tested slow and fast wheel scrolling, serial direction changes, anchor jumps, desktop-to-mobile resize, mobile vertical touch, and horizontal blend swiping.
- Exercised direct dragging, keyboard controls and pointer capture for the cup and package. Also checked reduced motion, Escape from the mobile menu, one active WebGL canvas, and photography after simulated WebGL context loss.
- The final interaction suite reported no page exceptions, browser console errors, or failed local requests.
- Recorded a 27-second Chromium scroll-through. The exported preview is a 30 fps video, separate from the frame timing test.

## One-device profiling

Chromium used the Apple M4 Metal GPU at 1440 × 822 canvas resolution and DPR 1. Tests sampled 60 warmed-up requestAnimationFrame intervals per checkpoint. At the midpoint of the brew, the previous version measured 16.7 ms median and 16.8 ms p95. The newer version measured 16.7 ms median and 16.7 ms p95.

| Updated scene | Draw calls | Triangles | Resident textures | Main-thread work in approx. 1 sec |
| --- | ---: | ---: | ---: | ---: |
| Plantation midpoint | 10 | 42,947 | 5 | 85 ms |
| Mid-pour | 9 | 17,706 | 9 | 97 ms |
| Finished cup | 12 | 13,468 | 10 | 84 ms |

The inspected windows recorded zero layout passes and zero long tasks. GPU utilization and memory in bytes were unavailable, so texture counts are reported in place of estimated GPU memory. Safari, Firefox and physical phone GPU performance remain unmeasured.

The macro cherry and bean still use photographic plates. The licensed replacements, original cup construction and remaining macro-asset requirements are in [the asset replacement manifest](asset-replacement.md).

## Stoneware cup follow-up

Chrome screenshots at 1440 × 900 and 390 × 844 cover the empty cup, pour, settling coffee and finished cup. The browser check exercises reverse scrolling, desktop drag and keyboard rotation, and the new pour still after simulated WebGL context loss. At mid-pour the renderer reported 13 draws and 40,488 triangles at both viewport sizes. The glaze was checked at both sizes for visible striping and texture seams.

## Five-step journey follow-up

Chrome captures at 1440 × 900 and 390 × 844 cover the three action cues in each chapter. The interaction check exercises the chapter rail, reverse scrolling, starting and completing playback, interruption with a mouse wheel or touch, and the labelled stills when reduced motion is requested.

## Filmed harvest and grind follow-up

Chrome captures at 1440 × 900 and 390 × 844 cover both harvest shots, the separate seed shot, beans falling into the hopper, and grounds landing in the basket. The browser test observes decoded video frames at different scroll positions in both directions. It also exercises chapter playback and the reduced-motion stills.

## Chapter pacing and framing

Chrome captures cover the journey at 1440 × 900 and 390 × 844, with additional framing checks at 320 × 667. The browser test covers reverse seeking in the filmed inserts, chapter playback, keyboard and touch selection of individual beats, and the labelled stills when WebGL is lost or reduced motion is enabled.

## Continuous film

The desktop run played from the opening through all five chapter markers to the finished cup. Desktop and mobile tests exercised pause, resume, and exit, including keyboard and wheel interaction. The manual chapter suite covered reverse scrolling, individual beats, chapter playback, and WebGL and reduced-motion fallbacks.

## Brewing sections

Browser checks cover the grind comparison and method guide at 1440 × 900, 390 × 844, and 320 × 667. They exercise the changing flow diagram, replay, method and step selection, pausing the walkthrough, and reading the controls with reduced motion. The compact run disables WebGL to check that both sections remain usable.
