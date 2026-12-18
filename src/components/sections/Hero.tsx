import Image from "next/image";
import { Play } from "lucide-react";
import { MagneticLink } from "@/components/ui/MagneticLink";
import { JourneyRail } from "./JourneyRail";

export function Hero() {
  return (
    <section className="hero" id="top" data-stage="0" aria-labelledby="hero-title">
      <div className="hero-body shell">
        <div className="hero-copy">
          <div className="text-mask"><p className="eyebrow hero-kicker" data-intro><span />From bean to cup</p></div>
          <div className="text-mask hero-title-mask"><h1 id="hero-title" className="hero-title" data-intro>ORIGIN<span>.</span></h1></div>
          <div className="text-mask"><p className="hero-tagline" data-intro>Every sip has a story.</p></div>
          <p className="hero-description">From the earth that nurtures it to the hands that craft it. Discover coffee in its purest form.</p>
          <div className="hero-actions">
            <MagneticLink href="#origin">Begin the Journey</MagneticLink>
            <button className="hero-film" type="button" data-play-journey>
              <span><Play size={14} fill="currentColor" aria-hidden="true" /></span>
              Play the film
            </button>
          </div>
        </div>
        <figure className="hero-visual" data-hero-art>
          <div className="hero-photo">
            <Image src="/film/opening.webp" alt="The textured crease of a roasted coffee bean in extreme close-up" fill preload sizes="100vw" unoptimized />
          </div>
        </figure>
      </div>
      <JourneyRail />
    </section>
  );
}
