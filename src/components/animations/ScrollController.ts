import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { journeyPlayback } from "@/config/film";
import { chapters } from "@/config/story";
import { motion, moveTo, publishMotion, smooth, unit } from "@/lib/motion";

export function startScrollController() {
  gsap.registerPlugin(ScrollTrigger);
  const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-stage]"));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const pointer = matchMedia("(hover: hover) and (pointer: fine)");
  const progress = document.querySelector<HTMLElement>(".journey-progress");
  let bounds: { start: number; end: number; element: HTMLElement }[] = [];
  let activeSection: HTMLElement | undefined;
  const stages = ["Prologue", "Origin", "Harvest", "Roast", "Grind", "Brew"];
  const chapterLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>(".chapter-nav-set:not(.chapter-nav-repeat) a"));
  const repeatedLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>(".chapter-nav-repeat a"));
  let lastScroll = Number.NaN;
  let lastStage = -1;
  let lastBeat = -1;
  let endOfStory = 1;
  let cupState = "";
  let playback: gsap.core.Tween | gsap.core.Timeline | undefined;
  let playing: HTMLElement | undefined;
  const beatItems = sections.map(element => Array.from(element.querySelectorAll(".process-beats li")));
  const beatButtons = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-beat-position]"));
  const currentChapter = document.querySelector<HTMLElement>(".masthead-chapter");
  const filmControls = document.querySelector<HTMLElement>("[data-film-controls]");
  const filmChapter = filmControls?.querySelector<HTMLElement>("[data-film-chapter]");
  const filmToggle = filmControls?.querySelector<HTMLButtonElement>("[data-toggle-journey]");
  const root = document.documentElement;

  function measure() {
    bounds = sections.map(element => {
      const rect = element.getBoundingClientRect();
      const start = rect.top + scrollY;
      return { start, end: start + rect.height, element };
    });
    endOfStory = bounds.find(bound => bound.element.id === "brew")?.end ?? 1;
    lastScroll = Number.NaN;
    lastBeat = -1;
    sample();
  }

  function sample() {
    const y = scrollY;
    if (y === lastScroll) return;
    lastScroll = y;
    const midpoint = y + innerHeight * .5;
    const section = bounds.findLast(bound => midpoint >= bound.start) ?? bounds[0];
    if (!section) return;
    const stage = Number(section.element.dataset.stage);
    const span = Math.max(section.end - section.start, 1);
    const within = unit((midpoint - section.start) / span);
    const local = stage === 0 ? unit(scrollY / Math.max(section.end - innerHeight * .48, 1)) : within;
    const phase = stage + smooth(.72, 1, within) * .5 - (1 - smooth(0, .2, within)) * .5;
    const storyStage = stage >= 1 && stage <= 5;

    motion.stage = stage;
    motion.local = local;
    motion.filmBottom = stage === 5 ? Math.max(0,innerHeight-endOfStory+y) : 0;
    motion.phase = Math.max(phase, 0);

    if (activeSection !== section.element) {
      activeSection = section.element;
      const night = stage <= 5;
      document.documentElement.dataset.siteTone = night ? "night" : "paper";
      if (currentChapter) currentChapter.textContent = night ? stages[stage] : "";
      if (filmChapter) filmChapter.textContent = night ? stages[stage] : "";
      chapterLinks.forEach((link,index) => {
        if (stage === index+1) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
      repeatedLinks.forEach((link, index) => link.toggleAttribute("data-current", stage === index + 1));
    }
    if (stage === 5) {
      const timing = local < .16 ? "arrival" : local < .30 ? "rim" : local < .67 ? "pour" : local < .752 ? "settle" : "finish";
      if (timing !== cupState) {
        cupState = timing;
        section.element.dataset.cup = timing;
      }
    }
    if (storyStage) {
      const chapter = chapters[stage - 1];
      const beat = chapter.beats.findLastIndex(([start]) => within >= start);
      if (lastBeat !== beat || lastStage !== stage) {
        if (lastStage !== stage) beatItems[lastStage]?.forEach(item => item.removeAttribute("aria-current"));
        beatItems[stage].forEach((item, index) => {
          if (!reduced.matches && index === beat) item.setAttribute("aria-current", "step");
          else item.removeAttribute("aria-current");
        });
        lastBeat = beat;
      }
      const start = chapter.beats[beat][0];
      const until = chapter.beats[beat + 1]?.[0] ?? 1;
      section.element.style.setProperty("--beat-fill", String(.14 + .86 * unit((within - start) / (until - start))));
    } else if (lastStage !== stage) {
      beatItems[lastStage]?.forEach(item => item.removeAttribute("aria-current"));
    }
    lastStage = stage;
    if (storyStage && !reduced.matches && document.documentElement.dataset.webgl !== "ready") {
      const shift = stage === 1 ? (within - .5) * -5 : (within - .5) * -2;
      section.element.style.setProperty("--plate-shift", `${shift.toFixed(2)}%`);
      section.element.style.setProperty("--plate-scale", String(1.036 + (stage === 1 ? within * .076 : within * .027)));
    }
    progress?.style.setProperty("--journey-progress", stage > 5 ? "0" : String(unit(y / Math.max(endOfStory - innerHeight * .52, 1))));
    publishMotion();
  }

  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    const lenis = new Lenis({ autoRaf: false, smoothWheel: true, syncTouch: false, lerp: .145 });
    motion.lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (seconds: number) => lenis.raf(seconds * 1000);
    gsap.ticker.add(tick);

    const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
    intro.from(".hero-kicker", { opacity: 0, x: -14, duration: .58 });
    intro.from("#hero-title", { yPercent: 103, duration: .98 }, .10);
    intro.from(".hero-tagline", { yPercent: 72, opacity: 0, duration: .72 }, .35);
    intro.from(".hero-description, .hero-actions", { opacity: 0, y: 12, duration: .55, stagger: .085 }, .52);
    intro.from(".chapter-nav-viewport", { opacity: 0, duration: .48 }, .67);
    gsap.to("[data-hero-art]", {
      yPercent: 6, scale: 1.048, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
    });
    chapters.forEach(({ id }) => {
      const chapter = document.getElementById(id);
      const copy = chapter?.querySelector(".chapter-copy");
      if (!chapter || !copy) return;
      // Leave the copy out of the shot while adjacent chapters trade screen space.
      const visibility = gsap.timeline({
        scrollTrigger: { trigger: chapter, start: "top 31%", end: "bottom 49%", scrub: true },
      });
      visibility.fromTo(copy, { opacity: 0 }, { opacity: 1, duration: .115, ease: "none" });
      visibility.to(copy, { opacity: 0, duration: .095, ease: "none" }, .905);
      gsap.from(chapter.querySelectorAll("[data-reveal]"), {
        yPercent: 65, stagger: .1, ease: "power2.out",
        scrollTrigger: { trigger: chapter, start: "top 32%", end: "top 11%", scrub: true },
      });
    });
    gsap.fromTo(".closing-photo img", { scale: 1.13 }, {
      scale: 1, ease: "none",
      scrollTrigger: { trigger: ".closing", start: "top bottom", end: "center 47%", scrub: true },
    });
    gsap.fromTo(".brew-guide-photo", { clipPath: "inset(7% 5% 5% 5%)" }, {
      clipPath: "inset(0)", ease: "none",
      scrollTrigger: { trigger: ".brew-guide-photo", start: "top 95%", end: "top 43%", scrub: true },
    });
    gsap.from("[data-clip]", {
      clipPath: "inset(10% 16% 9% 0%)", ease: "none",
      scrollTrigger: { trigger: ".philosophy", start: "top 95%", end: "top 37%", scrub: true },
    });
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      if (motion.lenis === lenis) motion.lenis = null;
    };
  });

  function stopPlayback() {
    playback?.kill();
    playback = undefined;
    if (playing) delete playing.dataset.playing;
    playing = undefined;
    if (!root.dataset.filmMode) return;
    delete root.dataset.filmMode;
    filmToggle?.setAttribute("aria-label", "Pause the film");
    if (filmControls?.contains(document.activeElement) && activeSection) {
      activeSection.tabIndex = -1;
      activeSection.focus({ preventScroll: true });
    }
  }

  function scrollToFrame(y: number) {
    if (motion.lenis) motion.lenis.scrollTo(y, { immediate: true, force: true });
    else window.scrollTo({ top: y, behavior: "instant" });
    sample();
  }

  function filmPosition(chapter: { start: number; end: number }, position: number) {
    return chapter.start + (chapter.end - chapter.start) * position - innerHeight * .5;
  }

  function playJourney() {
    if (reduced.matches || root.dataset.webgl !== "ready") return;
    stopPlayback();
    const cursor = { y: 0 };
    const timeline = gsap.timeline({ paused: true, onUpdate: () => scrollToFrame(cursor.y), onComplete: stopPlayback });
    journeyPlayback.forEach(([id, position, duration]) => {
      const section = bounds.find(bound => bound.element.id === id);
      if (!section) return;
      const y = id === "top" ? (section.end - innerHeight * .48) * position : filmPosition(section, position);
      timeline.to(cursor, { y: Math.max(0, y), duration, ease: "sine.inOut" });
    });
    root.dataset.filmMode = "playing";
    playback = timeline;
    scrollToFrame(0);
    filmToggle?.focus({ preventScroll: true });
    timeline.play();
  }

  function pauseJourney(paused: boolean) {
    if (!root.dataset.filmMode || !playback) return;
    playback.paused(paused);
    root.dataset.filmMode = paused ? "paused" : "playing";
    filmToggle?.setAttribute("aria-label", paused ? "Resume the film" : "Pause the film");
  }

  function playStep(element: HTMLElement) {
    const alreadyPlaying = playing === element;
    stopPlayback();
    if (alreadyPlaying || reduced.matches) return;
    const section = bounds.find(bound => bound.element === element);
    const chapter = chapters.find(item => item.id === element.id);
    if (!section || !chapter) return;
    const header = document.querySelector(".site-header")?.getBoundingClientRect().height ?? 0;
    const [start, finish, duration] = chapter.playback;
    const from = Math.max(section.start - header, filmPosition(section, start));
    const end = filmPosition(section, finish);
    const cursor = { y: from };
    playing = element;
    element.dataset.playing = "true";
    scrollToFrame(from);
    playback = gsap.to(cursor, { y: end, duration, ease: "sine.inOut", onUpdate: () => scrollToFrame(cursor.y), onComplete: stopPlayback });
  }

  function navigate(event: MouseEvent) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!(event.target instanceof Element)) return;
    if (event.target.closest("[data-play-journey]")) {
      playJourney();
      return;
    }
    if (event.target.closest("[data-toggle-journey]")) {
      pauseJourney(root.dataset.filmMode === "playing");
      return;
    }
    if (event.target.closest("[data-exit-journey]")) {
      stopPlayback();
      return;
    }
    const beat = event.target.closest<HTMLButtonElement>("[data-beat-position]");
    if (beat && !beat.disabled) {
      const section = bounds.find(bound => bound.element === beat.closest(".chapter"));
      if (!section) return;
      stopPlayback();
      moveTo(filmPosition(section, Number(beat.dataset.beatPosition)));
      return;
    }
    const button = event.target.closest("[data-play-step]");
    const step = button?.closest<HTMLElement>(".chapter");
    if (step) {
      playStep(step);
      return;
    }
    const link = event.target.closest<HTMLAnchorElement>('a[href^="#"]');
    const hash = link?.getAttribute("href");
    if (!hash || hash === "#main") return;
    const target = document.getElementById(hash.slice(1));
    if (!target) return;
    stopPlayback();
    event.preventDefault();
    if (location.hash !== hash) history.pushState(null, "", hash);
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
    moveTo(hash === "#top" ? 0 : target);
  }

  function onPointer(event: PointerEvent) {
    if (!pointer.matches || reduced.matches) return;
    motion.x = event.clientX / innerWidth * 2 - 1;
    motion.y = 1 - event.clientY / innerHeight * 2;
  }

  function hideCursor() {
    motion.x = 0;
    motion.y = 0;
  }

  function interruptPointer(event: Event) {
    if (event.target instanceof Element && event.target.closest("[data-play-step], [data-play-journey], [data-film-controls]")) return;
    stopPlayback();
  }

  function interruptKey(event: KeyboardEvent) {
    if (["Escape", "PageDown", "PageUp", "Home", "End", "ArrowUp", "ArrowDown"].includes(event.key)
      || (event.key === " " && !(event.target instanceof HTMLButtonElement))) stopPlayback();
  }

  function changeMotionPreference() {
    stopPlayback();
    updateFilm();
  }

  function updateFilm() {
    if (document.documentElement.dataset.webgl === "fallback") stopPlayback();
    const canSeek = !reduced.matches && document.documentElement.dataset.webgl === "ready";
    beatButtons.forEach(button => { button.disabled = !canSeek; });
    measure();
  }

  function pauseInBackground() {
    if (document.hidden && root.dataset.filmMode === "playing") pauseJourney(true);
  }

  const trigger = ScrollTrigger.create({ start: 0, end: "max", onUpdate: sample, onRefresh: measure, refreshPriority: -10 });
  document.addEventListener("click", navigate);
  document.addEventListener("visibilitychange", pauseInBackground);
  window.addEventListener("pointermove", onPointer, { passive: true });
  window.addEventListener("wheel", stopPlayback, { passive: true });
  window.addEventListener("pointerdown", interruptPointer, { passive: true });
  window.addEventListener("keydown", interruptKey);
  window.addEventListener("popstate", stopPlayback);
  document.documentElement.addEventListener("pointerleave", hideCursor);
  window.addEventListener("origin:webgl", updateFilm);
  reduced.addEventListener("change", changeMotionPreference);
  document.documentElement.dataset.processReady = "true";
  updateFilm();
  return () => {
    stopPlayback();
    beatButtons.forEach(button => { button.disabled = true; });
    delete document.documentElement.dataset.processReady;
    mm.revert();
    trigger.kill();
    document.removeEventListener("click", navigate);
    document.removeEventListener("visibilitychange", pauseInBackground);
    window.removeEventListener("pointermove", onPointer);
    window.removeEventListener("wheel", stopPlayback);
    window.removeEventListener("pointerdown", interruptPointer);
    window.removeEventListener("keydown", interruptKey);
    window.removeEventListener("popstate", stopPlayback);
    document.documentElement.removeEventListener("pointerleave", hideCursor);
    window.removeEventListener("origin:webgl", updateFilm);
    reduced.removeEventListener("change", changeMotionPreference);
  };
}
