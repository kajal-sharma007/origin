# ORIGIN asset replacement manifest

The live build uses local assets. The licensed 3D files are Meshopt-compressed GLBs. Embedded texture maps were resized and encoded as WebP. The studio environment is a 512 × 256 Radiance HDR derivative. No external CDN is needed at runtime.

| Shot or asset | Production use and source | Remaining requirement |
| --- | --- | --- |
| Plantation | The film layers the terrace photograph, mist and animated foreground foliage. The earlier *Coffea arabica* GLB is kept as a source asset. [Open 3D Models, CC BY 4.0](https://open3dmodel.org/models/plants-drinks-spices-fibres/) |
| Cherry and green seed | A generated cherry close-up establishes ripeness. Two live-action takes show selection and picking, followed by a separate macro cut to the exposed seeds. [Filmed harvest credits](assets.md#filmed-harvesting-and-grinding) |
| Whole roasted bean | The roast close-up uses a generated macro plate, with a heat-driven color shift and a small expansion at first crack. |
| Coffee grounds | Live-action close-ups show beans falling into the hopper, freshly ground coffee collecting in a portafilter, and a barista tamping it level. [Filmed grind credits](assets.md#filmed-harvesting-and-grinding) |
| Ceramic cup and saucer | The live model has an irregular kiln-fired lip, a rounded double-wall bowl, a bare clay foot and a hand-shaped loop handle. The glaze uses a triplanar mineral texture with local changes in roughness and relief. A filtered key light adds self-shadowing and grounds the saucer on the walnut surface. The WebGL fallback uses a matching ImageGen pour still. The Khronos ceramic remains available in the source bundle as an alternate model. [Khronos alternate and license](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/DiffuseTransmissionTeacup) |
| Coffee pouch | Mint’s 18,714-triangle folded pouch replaced the box-based model. The source wrinkles are retained, and ORIGIN’s labels are projected onto a recolored matte surface. [Mint, CC0](https://mint.gg/free-3d-models/blank-coffee-bag) |
| Studio lighting | A downsampled Studio Country Hall HDRI provides window-shaped reflections on the cup and pouch. [Poly Haven, CC0](https://polyhaven.com/a/studio_country_hall) |
| Liquid and steam | The live render uses a curved, time-varying ribbon mesh, a rising surface contained by the bowl, impact-driven radial waves, meniscus shading, microbubble crema, instanced droplets and a single flow-noise steam volume approximation. The fallback is the corresponding finished-pour photograph. | A close-up offline fluid simulation, matched to the ceramic model, could supply a photometrically calibrated sequence. No claim is made that the live liquid or whole campaign is photorealistic. |

## Included licenses

- *Coffea arabica* by Open 3D Models (open3dmodel.org), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes include root removal, mesh simplification and compression, altered shading, and runtime wind deformation.
- The teacup and saucer by Poly Haven and Eric Chadwick and the pouch by Mint use [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).
- The HDRI by Poly Haven uses [CC0 1.0](https://polyhaven.com/license).
- The new photographic plates were made using built-in ImageGen. Their paths and prompts are listed in [the image credits](assets.md).
