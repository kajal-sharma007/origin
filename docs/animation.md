# Film and interaction architecture

ORIGIN keeps its Next.js page, accessible navigation, blend controls, and chapter copy. One persistent Three.js canvas handles the moving story and live assets. The server delivers the equivalent chapter photographs for first paint, reduced motion, and unavailable or lost WebGL.

## Camera and scene progression

GSAP ScrollTrigger measures the chapter bounds. Lenis drives smooth wheel scrolling, and direct scroll and keyboard navigation still update the same chapter clock. The camera follows centripetal world-space splines. An independent look target is resolved to a quaternion and damped between frames.

The film compositor uses perspective-aware crops, separate depth weights for foreground and landscape, optical focus shifts, moving fog, and shot-specific transitions. The compositor shares its stage with the cup and GPU particle systems. It samples adjacent clips under the same scroll position, so progressing backward reconstructs the same shot. The photo plates do not represent complete 3D reconstructions.

## Three signature sequences

- **Plantation.** The opening macro pulls back into an authored branch occlusion. The distant hills and photographed foreground foliage travel at different rates. The focus and alignment then move to a selected cherry.
- **Bean transformation.** Filmed hands select and pick the cherries, followed by a dedicated macro view of the seeds. The roast uses a heat-driven material reveal. Two grinder close-ups follow the beans into the hopper and the particles into the basket.
- **Pour.** The original Three.js stoneware cup catches the stream. A camera arc reveals the liquid level, shader-driven crema and circular ripples, and restrained splash particles. A translucent wisp shader and an underlying contact shadow integrate the geometry with the walnut studio. A final wide shot carries the cup into the packaging presentation.

On desktop the collection uses its original pinned, snapping campaign track. Touch screens and reduced motion use native horizontal snapping. Individual controls turn the live package in either direction. The WebGL render pauses when the story and package inspection are out of view or when the tab is hidden.

## Cinematic refinement

Film textures use mipmaps and anisotropic filtering. The canvas maintains a DPR floor of 1, samples frame intervals before changing resolution, and uses hysteresis to avoid frequent resize cycles. The WebGL layer clips against the end of the brew so the approaching collection stays clear during the handoff.

The foreground branch moves through the scene at full coverage where the source alpha is opaque. An antialiased alpha threshold confines softness to the leaf edges, and the photographed terraces have their own depth motion. The midground plant uses node-aware wind displacement.

The brew is sampled directly from normalized scroll. It introduces an empty matte ivory cup, follows a curved ribbon and the developing crema, then settles into a short interactive orbit. Coffee contact, the fill curve, foam, and trailing drops resolve from the same progress in either direction. Ambient steam, foliage and the fine backlit dust in the opening have their own subtle time-based movement. The pouch and cup both support grab interaction with keyboard alternatives.

The additional motion cues came from the [Brewns case study](https://www.northkind.studio/website/brewns) and [motion description](https://www.templify.digital/layer/brewns). ORIGIN uses its own stills, cup design, typography and compositions.

## Five-step playback

The chapter rail links into the full journey. Each chapter pairs three process cues with the action on screen. The film moves from the farm to a ripening cherry and then to the filmed harvest. The roasting bean changes from green to gold and brown as it expands. The grinder sequence moves from whole beans going in to fresh grounds collecting in the basket. The stoneware cup fills and the crema settles.

The **Play this step** control scrolls through one chapter and can be stopped by the control or by manual navigation. Playback and manual scrolling use the same position, so reversing the scroll reconstructs the steps. The photographic experience and the text cues remain readable with reduced motion or unavailable WebGL.

The filmed inserts use short, silent H.264 clips with nearby keyframes. The scroll position selects a frame in each paused clip. The camera cuts between complete frames, including the cut from hand-picking to the seed shot. A matching poster covers late video loads. [Footage sources and license](assets.md#filmed-harvesting-and-grinding)

The harvest and grind close-ups sit in a fixed frame beside the copy on desktop and above it on mobile. The roast cuts from the macro bean to footage of the rotating cooling tray. The grind closes with tamping before the cut to the ceramic cup. Each chapter cue doubles as a seek control and indicates progress within the current beat. Play times give the filmed chapters longer to show the action.

The opening macro has a slowly moving warm key light and responds to the cursor on a fine pointer. A bounded push inside filmed frames retains the same layout. Selected cuts dip through shadow, while the harvest-to-seeds shot still cuts between complete frames. The headline reveal follows scroll, and the desktop chapter rail shows a still for each step.

**Play the film** uses the same scroll position as the chapter player and passes through all five steps. The header shows the current chapter and provides pause, resume and exit. Manual scrolling or navigation returns control to the viewer. The active film pauses if the tab is hidden.

## Grind comparison and brew guide

After the collection, a 2D canvas illustrates comparative flow through coarse, medium and fine coffee beds. The different flow speeds are illustrative. The loop runs once per choice or replay, stops when the figure leaves the viewport, and renders a still with reduced motion. The guide transitions between three local photographs and lets visitors step through or play each recipe. The recipe cards link to their preparation sources.
