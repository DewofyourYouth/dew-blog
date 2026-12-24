// Tiny sparkle on tag hover (micro-fun, no lib)
document.addEventListener('mouseover', e => {
  if (!e.target.matches('.post-tags a, .tags a')) return;
  e.target.animate([{ transform:'scale(1)' },{ transform:'scale(1.06)' },{ transform:'scale(1)' }],
                   { duration:160, easing:'ease-out' });
});

document.addEventListener("DOMContentLoaded", () => {
  let clozes = document.querySelectorAll("li.cloze");
  for (let cloze of clozes) {
    let button = document.createElement("button")
    button.innerText = "👁️"
    button.classList.add("toggle-btn")
    cloze.appendChild(button)
    button.addEventListener("click", (ev) => {
      ev.target.parentElement.classList.toggle("reveal");
    })
    cloze.addEventListener("click", (ev) => {
      ev.stopPropagation(); // don't bubble to li
      ev.target.classList.toggle("reveal");
    });
  }
});

// Glossary tooltips (layouts/shortcodes/tooltip.html). Hover and focus open them
// in CSS; this adds tap-to-toggle, Escape to close, and keeps the card on screen.
(() => {
  const close = (except) => {
    document.querySelectorAll(".gloss.is-open").forEach((g) => {
      if (g === except) return;
      g.classList.remove("is-open");
      g.querySelector(".gloss-term").setAttribute("aria-expanded", "false");
    });
  };

  const place = (gloss) => {
    const def = gloss.querySelector(".gloss-def");
    def.style.removeProperty("--gloss-shift");
    const r = def.getBoundingClientRect();
    const pad = 12;
    let shift = 0;
    if (r.right > window.innerWidth - pad) shift = window.innerWidth - pad - r.right;
    if (r.left + shift < pad) shift = pad - r.left;
    if (shift) def.style.setProperty("--gloss-shift", `${Math.round(shift)}px`);
  };

  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".gloss-term");
    if (!btn) return close();
    const gloss = btn.parentElement;
    const open = !gloss.classList.contains("is-open");
    close(gloss);
    gloss.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", String(open));
    if (open) place(gloss);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    close();
    document.querySelectorAll(".gloss:hover, .gloss:focus-within").forEach((g) => g.classList.add("is-dismissed"));
  });

  ["mouseout", "focusout"].forEach((type) =>
    document.addEventListener(type, (e) => {
      const gloss = e.target.closest && e.target.closest(".gloss");
      if (gloss && !gloss.contains(e.relatedTarget)) gloss.classList.remove("is-dismissed");
    })
  );

  ["mouseover", "focusin"].forEach((type) =>
    document.addEventListener(type, (e) => {
      const gloss = e.target.closest && e.target.closest(".gloss");
      if (gloss) place(gloss);
    })
  );
})();

// Instagram story share (layouts/_partials/story-share.html) → GA4 `story_share`,
// same event as dailyderja. The link downloads the story card by default; where
// the browser can share files (phones), it opens the share sheet with the card
// instead and copies the post link, UTM-tagged so link-sticker visits show up as
// instagram / story in GA. The card is fetched once the button nears the
// viewport, because iOS Safari refuses navigator.share() if the tap has to wait
// on a download.
(() => {
  const btn = document.querySelector(".story-share");
  if (!btn) return;

  const track = (method) => {
    if (typeof window.gtag !== "function") return;
    window.gtag("event", "story_share", {
      share_method: method,
      page_path: location.pathname,
      transport_type: "beacon",
    });
  };

  // Desktop browsers can share files too, but their share sheets have no
  // Instagram, so share mode is for touch devices only.
  let canShare = false;
  try {
    canShare =
      !!navigator.canShare &&
      matchMedia("(pointer: coarse)").matches &&
      navigator.canShare({ files: [new File([""], "probe.jpg", { type: "image/jpeg" })] });
  } catch (err) {}

  if (!canShare) {
    btn.addEventListener("click", () => track("download"));
    return;
  }

  const label = btn.querySelector(".story-share-label");
  const status = btn.parentElement.querySelector(".story-share-status");
  const hint = btn.parentElement.querySelector(".story-share-hint");
  label.textContent = "Share to Instagram story";
  if (hint) hint.hidden = false;
  let file = null;

  const link = new URL(btn.dataset.storyUrl);
  link.search = new URLSearchParams({
    utm_source: "instagram",
    utm_medium: "story",
    utm_campaign: "story_share",
  }).toString();

  new IntersectionObserver((entries, io) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    io.disconnect();
    fetch(btn.href)
      .then((r) => r.blob())
      .then((b) => { file = new File([b], btn.getAttribute("download"), { type: "image/jpeg" }); })
      .catch(() => {});
  }, { rootMargin: "600px" }).observe(btn);

  const say = (text) => {
    if (!status) return;
    status.textContent = text;
    clearTimeout(say.t);
    say.t = setTimeout(() => (status.textContent = ""), 6000);
  };

  btn.addEventListener("click", (e) => {
    if (!file) { track("download"); return; } // not fetched yet: fall back to the download
    e.preventDefault();
    navigator.clipboard?.writeText(link.href)
      .then(() => say("Link copied. Paste it into a link sticker."))
      .catch(() => {});
    navigator.share({ files: [file] })
      .then(() => track("share"))
      .catch((err) => {
        if (err.name !== "AbortError") window.location.href = btn.href;
      });
  });
})();

// Site search: the theme links only a result's title. Let a click anywhere on the
// result, or Enter on the highlighted one, open the post too.
(() => {
  document.addEventListener("click", (e) => {
    const row = e.target.closest?.(".search-dropdown .suggestion");
    if (!row || e.target.closest("a")) return;
    row.querySelector("a[href]")?.click();
  }, true);

  document.addEventListener("autocomplete:selected", (e) => {
    const [result, , context] = e._args || [];
    if (context?.selectionMethod !== "enterKey" || !result?.uri) return;
    window.location.href = result.uri.replace(/"/g, "");
  });
})();
