"use client";

import { useState } from "react";

export function ShareOrigin() {
  const [status, setStatus] = useState("");
  const [address, setAddress] = useState("");

  async function share() {
    const url = new URL(window.location.href);
    url.search = "";
    url.hash = "";
    try {
      if (navigator.share) {
        await navigator.share({ title: "ORIGIN — From Bean to Cup", url: url.href });
        return;
      }
      await navigator.clipboard.writeText(url.href);
      setAddress("");
      setStatus("Link copied");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setAddress(url.href);
      setStatus("Copy the page link");
    }
  }

  return (
    <div className="footer-share">
      <button type="button" onClick={share}>Share ORIGIN</button>
      <span role="status">{status}</span>
      {address && <input readOnly value={address} aria-label="Page link" onFocus={({ currentTarget }) => currentTarget.select()} />}
    </div>
  );
}
