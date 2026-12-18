import Image from "next/image";
import { Leaf, Flame, HandHeart } from "lucide-react";
import { AnimatedHeading } from "@/components/ui/AnimatedHeading";
import { MagneticLink } from "@/components/ui/MagneticLink";

export function Philosophy() {
  return (
    <section className="philosophy section-paper" id="philosophy" data-stage="10">
      <div className="shell philosophy-grid">
        <figure className="philosophy-photo" data-clip>
          <Image src="/images/coffee-harvest.webp" alt="Hands gathering fresh coffee cherries in a woven basket" fill sizes="(max-width: 767px) 90vw, 52vw" />
          <figcaption>Ripe coffee cherries at harvest</figcaption>
        </figure>
        <div className="philosophy-copy">
          <p className="eyebrow section-kicker"><span />Our philosophy</p>
          <AnimatedHeading lines={["Good coffee.", "Better beginnings."]} />
          <p>We believe exceptional coffee starts with respect for the land, the people, and the process.</p>
          <ul className="values">
            <li><Leaf size={18} aria-hidden="true" />Responsibly sourced</li>
            <li><Flame size={18} aria-hidden="true" />Thoughtfully roasted</li>
            <li><HandHeart size={18} aria-hidden="true" />Crafted with care</li>
          </ul>
        </div>
      </div>
    </section>
  );
}

export function Closing() {
  return (
    <section className="closing section-paper" id="ritual" data-stage="11">
      <div className="closing-photo">
        <Image src="/film/ivory-finish.webp" alt="A finished cup of steaming coffee beside a bag of beans in warm sunlight" fill sizes="100vw" />
      </div>
      <div className="closing-inner shell">
        <div className="closing-copy">
          <AnimatedHeading lines={["The journey ends.", "Your ritual begins."]} />
          <MagneticLink href="#collection">Explore Our Coffee</MagneticLink>
        </div>
      </div>
    </section>
  );
}
