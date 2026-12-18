import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/components/sections/Hero";
import { Chapters } from "@/components/sections/Chapters";
import { Collection } from "@/components/sections/Collection";
import { GrindSize } from "@/components/sections/GrindSize";
import { BrewGuide } from "@/components/sections/BrewGuide";
import { Closing, Philosophy } from "@/components/sections/Editorial";
import { Experience } from "@/components/animations/Experience";

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Chapters />
        <Collection />
        <GrindSize />
        <BrewGuide />
        <Philosophy />
        <Closing />
        <Experience />
      </main>
      <Footer />
    </>
  );
}
