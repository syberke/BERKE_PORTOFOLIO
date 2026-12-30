import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { Maximize, Minimize } from "lucide-react";
import Dialog from "../motion/Dialog";
import { documentation as prints } from "../../data/documentation";
import {
  focusTransform,
  printPose,
  swipeStep,
  wrap,
} from "../motion/flight.mjs";

const motionQuery = "(prefers-reduced-motion: reduce)";

// The modal is in the top layer. Recompute the destination on exit, since
// the device may have rotated or the visitor may have chosen another frame.
function fly(film, card, print, leaving) {
  if (matchMedia(motionQuery).matches || !film.animate) return null;
  const source = card.querySelector(".tunnel-picture").getBoundingClientRect();
  const target = film.getBoundingClientRect();
  if (!target.height || !target.width) return null;
  const visible =
    source.width > 0 &&
    source.right > 0 &&
    source.left < window.innerWidth &&
    source.bottom > 0 &&
    source.top < window.innerHeight;
  const { x, y, scale } = focusTransform(
    source,
    target,
    print.width / print.height,
  );
  const from = visible
    ? { transform: `translate3d(${x}px,${y}px,0) scale(${scale})` }
    : { transform: "scale(.97)", opacity: 0 };
  const to = { transform: "translate3d(0,0,0) scale(1)", opacity: 1 };
  return film.animate(leaving ? [to, from] : [from, to], {
    duration: leaving ? 325 : 480,
    fill: leaving ? "forwards" : "none",
    easing: leaving
      ? "cubic-bezier(.52,0,.22,1)"
      : "cubic-bezier(.18,.76,.18,1)",
  });
}

export default function PrintViewer({ start, trigger, close, previewSizes }) {
  const [i, pick] = useState(start);
  const [screen, changeScreen] = useState(null);
  const rail = useRef(null),
    stage = useRef(null),
    scroller = useRef(null),
    film = useRef(null),
    active = useRef(start),
    swipe = useRef(null),
    flight = useRef(null),
    closing = useRef(false);

  const gotoFrame = useCallback((index, animate = false) => {
    const area = scroller.current;
    const n = wrap(index, prints.length);
    const smooth =
      animate &&
      Math.abs(n - active.current) === 1 &&
      !matchMedia(motionQuery).matches;
    area.scrollTo({
      top: area.children[n].offsetTop,
      behavior: smooth ? "smooth" : "instant",
    });
    if (!smooth) {
      active.current = n;
      pick(n);
    }
  }, []);

  function leave() {
    if (closing.current) return;
    closing.current = true;
    const index = active.current;
    const card = trigger.parentElement.querySelectorAll(".tunnel-card")[index];
    let animation = flight.current;
    if (index === start && animation?.playState === "running") {
      animation.reverse();
    } else {
      animation?.cancel();
      animation = fly(film.current, card, prints[index], true);
    }
    if (!animation) return close();
    film.current.closest("dialog").dataset.leaving = "true";
    flight.current = animation;
    animation.onfinish = close;
  }

  useEffect(() => {
    const area = scroller.current,
      trail = film.current,
      dialog = trail.closest("dialog"),
      list = rail.current,
      reduce = matchMedia(motionQuery);
    let raf = 0;
    function paint() {
      raf = 0;
      const height = area.clientHeight;
      if (!height) return;
      const offset = Math.min(
        prints.length - 1,
        Math.max(
          0,
          area.scrollTop / (area.getBoundingClientRect().height || height),
        ),
      );
      const frame = Math.round(offset);
      if (active.current !== frame) {
        active.current = frame;
        pick(frame);
      }
      for (let j = 0; j < trail.children.length; j++) {
        const node = trail.children[j];
        const delta = Math.abs(j - offset);
        if (delta >= 1 || (reduce.matches && j !== frame)) {
          node.style.visibility = "hidden";
          continue;
        }
        const pose = printPose(
          j,
          offset + 1,
          prints.length,
          area.clientWidth < height,
          reduce.matches,
        );
        node.style.opacity = String(
          reduce.matches ? 1 : pose.opacity * Math.min(1, (1 - delta) * 3),
        );
        node.style.visibility = "visible";
        node.style.transform = `translate3d(${pose.x}%,${pose.y}%,${pose.z}px) rotateY(${pose.yaw}deg) rotate(${pose.roll}deg) scale(${pose.scale})`;
      }
    }
    function request() {
      if (!raf) raf = requestAnimationFrame(paint);
    }
    function restore() {
      if (!area.clientHeight) return;
      area.scrollTo({
        top: area.children[active.current].offsetTop,
        behavior: "instant",
      });
      request();
    }
    // Handle keys from the native dialog's initial Close focus, too.
    function keydown(event) {
      if (event.metaKey || event.altKey || event.ctrlKey || closing.current)
        return;
      const next = {
        ArrowRight: active.current + 1,
        ArrowDown: active.current + 1,
        ArrowLeft: active.current - 1,
        ArrowUp: active.current - 1,
        Home: 0,
        End: prints.length - 1,
      }[event.key];
      if (typeof next !== "number") return;
      event.preventDefault();
      gotoFrame(next);
      if (list.contains(document.activeElement))
        list.children[active.current].focus({ preventScroll: true });
    }
    const size = new ResizeObserver(restore);
    const screenChange = () =>
      changeScreen(
        document.fullscreenEnabled ? !!document.fullscreenElement : null,
      );
    restore();
    flight.current = fly(trail, trigger, prints[start], false);
    size.observe(area);
    area.addEventListener("scroll", request, { passive: true });
    dialog.addEventListener("keydown", keydown);
    reduce.addEventListener("change", request);
    document.addEventListener("fullscreenchange", screenChange);
    screenChange();
    return () => {
      size.disconnect();
      cancelAnimationFrame(raf);
      flight.current?.cancel();
      area.removeEventListener("scroll", request);
      dialog.removeEventListener("keydown", keydown);
      reduce.removeEventListener("change", request);
      document.removeEventListener("fullscreenchange", screenChange);
    };
  }, [start, trigger, gotoFrame]);

  const print = prints[i];
  useEffect(() => {
    // Hide the duplicate only, preserving the trigger for measuring and focus.
    const source = trigger.parentElement.querySelectorAll(".tunnel-card")[i];
    source.setAttribute("data-projected", "");
    const list = rail.current,
      active = list.children[i];
    const reveal = () => {
      list.scrollLeft =
        active.offsetLeft - (list.clientWidth - active.clientWidth) / 2;
    };
    reveal();
    const size = new ResizeObserver(reveal);
    size.observe(list);
    return () => {
      source.removeAttribute("data-projected");
      size.disconnect();
    };
  }, [i, trigger]);

  return (
    <Dialog title="Photo viewer" onClose={leave} variant="print-view">
      <div className="print-stage" ref={stage}>
        <div className="print-caption" aria-live="polite" aria-atomic="true">
          <h3>{print.title}</h3>
          <p>{print.label}</p>
        </div>
        {screen !== null && (
          <button
            type="button"
            className="print-full"
            aria-label={screen ? "Exit full screen" : "Full screen"}
            onClick={async () => {
              try {
                if (document.fullscreenElement) await document.exitFullscreen();
                else await stage.current.requestFullscreen();
              } catch {
                changeScreen(null);
              }
            }}
          >
            {screen ? <Minimize size={19} /> : <Maximize size={19} />}
          </button>
        )}
        <div className="print-flight" ref={film}>
          {prints.map(({ src, alt }, j) => (
            <div
              className="exposure"
              key={src}
              aria-hidden={i !== j}
              style={{ visibility: j === start ? "visible" : "hidden" }}
            >
              {Math.abs(i - j) <= 1 && (
                <Image
                  src={src}
                  alt={alt}
                  fill
                  sizes={previewSizes}
                  loading="eager"
                />
              )}
              {i === j && (
                <Image
                  src={src}
                  alt=""
                  className="print-original"
                  fill
                  unoptimized
                  loading="eager"
                  onLoad={(e) => {
                    e.currentTarget.dataset.ready = "true";
                  }}
                />
              )}
            </div>
          ))}
        </div>
        <div
          ref={scroller}
          className="print-large"
          data-lenis-prevent
          role="group"
          aria-label="Scroll or swipe through photos"
          tabIndex={-1}
          onPointerDown={(e) => {
            swipe.current = e.isPrimary ? [e.clientX, e.clientY] : null;
          }}
          onPointerCancel={() => {
            swipe.current = null;
          }}
          onPointerUp={(e) => {
            if (!swipe.current) return;
            const [x, y] = swipe.current;
            swipe.current = null;
            const step = swipeStep(e.clientX - x, e.clientY - y);
            if (step) gotoFrame(active.current + step, true);
          }}
        >
          {prints.map(({ src }) => (
            <div key={src} className="print-stop" />
          ))}
        </div>
        <div
          className="print-strip"
          ref={rail}
          data-lenis-prevent
          role="group"
          aria-label="Choose a photo with the arrow keys"
        >
          {prints.map((img, j) => (
            <button
              type="button"
              key={img.src}
              aria-label={img.title}
              aria-pressed={i === j}
              tabIndex={i === j ? 0 : -1}
              onClick={() => gotoFrame(j)}
            >
              <Image src={img.src} fill sizes="72px" alt="" />
            </button>
          ))}
        </div>
      </div>
    </Dialog>
  );
}
