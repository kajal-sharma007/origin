import Image from "next/image";
import { Play, Square } from "lucide-react";
import { chapters } from "@/config/story";
import { BrewMotion } from "@/components/ui/ProductMotion";
import { AnimatedHeading } from "@/components/ui/AnimatedHeading";

export function Chapters() {
  return chapters.map((chapter, index) => (
    <section className={`chapter chapter--${chapter.theme}`} id={chapter.id} data-stage={index + 1} key={chapter.id} aria-labelledby={`label-${chapter.id}`}>
      <div className="chapter-sticky chapter-background">
        <figure className="chapter-photo">
          <Image src={chapter.image} alt={chapter.alt} fill sizes="100vw" />
        </figure>
        <div className="chapter-veil" />
      </div>
      <div className="chapter-sticky chapter-foreground">
        <div className="chapter-content shell">
          <div className="chapter-copy">
            <p id={`label-${chapter.id}`} className="eyebrow chapter-kicker"><span />{chapter.number} / {chapter.name}</p>
            <AnimatedHeading lines={chapter.title} />
            <p className="chapter-description">{chapter.description}</p>
            <div className="chapter-process">
              <ol className="process-beats" aria-label={`${chapter.name} sequence`}>
                {chapter.beats.map(([, beat, position]) => (
                  <li key={beat}><button type="button" data-beat-position={position} disabled>{beat}</button></li>
                ))}
              </ol>
              <button type="button" className="chapter-play" data-play-step>
                <span className="chapter-play-start"><Play size={13} aria-hidden />Play this step</span>
                <span className="chapter-play-stop"><Square size={12} aria-hidden />Stop playback</span>
              </button>
            </div>
          </div>
          {chapter.id === "brew" && <BrewMotion />}
        </div>
      </div>
    </section>
  ));
}
