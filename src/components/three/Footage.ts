import { VideoTexture } from "three";
import { unit } from "@/lib/motion";

const footageRate = 24;

export class Footage {
  private readonly video: HTMLVideoElement;
  private readonly texture: VideoTexture;
  private requestedFrame = 0;

  constructor(url: string) {
    this.video = document.createElement("video");
    this.video.muted = true;
    this.video.playsInline = true;
    this.video.preload = "auto";
    this.texture = new VideoTexture(this.video);
    this.video.src = url;
  }

  sample(progress: number) {
    const video = this.video;
    if (video.readyState < video.HAVE_METADATA || !Number.isFinite(video.duration) || video.error) return null;
    // Ask for the centre of the nearest encoded frame so seeks resolve identically in both directions.
    const last = Math.max(0, Math.round(video.duration * footageRate) - 1);
    const targetFrame = Math.round(unit(progress) * last);
    if (!video.seeking && targetFrame !== this.requestedFrame) {
      this.requestedFrame = targetFrame;
      video.currentTime = (this.requestedFrame + .5) / footageRate;
    }
    // Keep the last uploaded frame visible during a seek, or the poster if the clip has yet to decode.
    return this.texture.version > 0 || video.readyState >= video.HAVE_CURRENT_DATA ? this.texture : null;
  }

  dispose() {
    this.texture.dispose();
    this.video.removeAttribute("src");
    this.video.load();
  }
}
