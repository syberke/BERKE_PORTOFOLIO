// Screen-space waypoints. Store each stop with its scroll position in pixels,
// then interpolate on scroll so a reverse gesture traces the very same route.
export function sample(stops, y) {
  let i = 0;
  while (i < stops.length - 2 && y > stops[i + 1].at) i++;
  const a = stops[i],
    b = stops[i + 1];
  const t = Math.min(1, Math.max(0, (y - a.at) / Math.max(1, b.at - a.at)));
  const ease = t * t * (3 - 2 * t);
  const mix = (x, y) => x + (y - x) * ease;
  return {
    x: mix(a.x, b.x),
    y: mix(a.y, b.y),
    size: mix(a.size, b.size),
    roll: mix(a.roll, b.roll),
    spin: mix(a.spin, b.spin),
  };
}

export function route(doc, viewport) {
  const { w, h, limit } = viewport;
  const small = w < 760;
  const unit = Math.min(w, h);
  const stops = [];
  const at = (scroll, x, y, size, roll, spin) => {
    const last = stops.at(-1)?.at ?? -1;
    const point = Math.max(last + 1, Math.min(limit, scroll));
    stops.push({ at: point, x, y, size, roll, spin });
  };
  const {
    anchor,
    atlas,
    work,
    pin,
    screen,
    heading,
    index,
    about,
    portrait,
    skills,
    lab,
    stage,
    journey,
    footer,
    details,
  } = doc;
  const centerSize = Math.min(unit * 0.44, w * (small ? 0.415 : 0.35));
  const side = small ? 24 : Math.min(47, w * 0.033);
  const right = w - side * 0.75;
  const workScale = small ? side : Math.min(heading.height * 0.98, w * 0.112);
  const railCenter = small ? right : w * 0.719;
  at(
    0,
    anchor.x + anchor.width / 2,
    anchor.y + anchor.height / 2,
    anchor.width,
    0,
    0,
  );
  at(atlas.y * 0.49, w * 0.51, h * 0.46, centerSize * 0.78, -33, 1.1);
  at(atlas.y, w * 0.5, screen.height * 0.54, centerSize, 9, 2.1);
  at(
    atlas.bottom - screen.height,
    w * 0.5,
    screen.height * 0.54,
    centerSize,
    -13,
    4.48,
  );
  at(
    work.y - h * 0.38,
    small ? right : w * 0.696,
    h * 0.318,
    workScale * 0.95,
    46,
    5.7,
  );
  const titleY = heading.y - pin.y + heading.height * 0.52;
  const start = work.y + Math.min(0, pin.height - h);
  at(start, railCenter, titleY, workScale, 88, 6.4);
  if (work.height > pin.height + 10)
    at(work.bottom - pin.height, railCenter, titleY, workScale, 165, 9.4);
  at(index.y - 0.56 * h, right, h * 0.47, side, 207, 10.6);
  at(about.y - 0.73 * h, right, h * 0.42, side, 243, 12.4);
  at(
    about.y - 0.19 * h,
    w * 0.887,
    h * 0.218,
    small ? 46 : unit * 0.146,
    299,
    13.1,
  );
  at(portrait.y - h * 0.67, right, h * 0.44, side, 317, 14.2);
  at(
    portrait.y + portrait.height * 0.5 - h * 0.46,
    small ? w * 0.86 : portrait.x + portrait.width,
    h * 0.46,
    small ? unit * 0.174 : unit * 0.166,
    360,
    15.6,
  );
  at(
    skills.y - h * 0.57,
    small ? right : w * 0.197,
    h * 0.53,
    side * 1.18,
    422,
    17.8,
  );
  at(
    skills.bottom - h * 0.68,
    small ? right : w * 0.204,
    h * 0.48,
    small ? side : Math.min(w * 0.175, h * 0.242),
    466,
    19.9,
  );
  at(
    lab.y - h * 0.43,
    small ? right : w * 0.5,
    h * 0.443,
    side * 1.15,
    502,
    21.8,
  );
  at(lab.y, w * 0.858, h * 0.168, small ? 50 : unit * 0.157, 573, 23.8);
  at(
    stage.y + stage.height * 0.35 - h * 0.37,
    right,
    h * 0.35,
    side,
    609,
    24.84,
  );
  at(journey.y - h * 0.64, right, h * 0.36, side, 688, 27.27);
  at(
    journey.y - h * 0.052,
    w * 0.874,
    h * 0.225,
    small ? 50 : unit * 0.179,
    710,
    28.4,
  );
  at(footer.y - h * 0.82, right, h * 0.42, side, 739, 29.6);
  at(footer.y - h * 0.45, w * 0.657, h * 0.53, side * 1.3, 780, 31.2);
  at(
    limit,
    small ? w * 0.754 : w * 0.658,
    details.bottom - limit + (small ? 12 : 0),
    small ? 50 : unit * 0.131,
    815,
    33,
  );
  // The contact block can be shorter than the screen, particularly on
  // phones. Keep the landing at the actual bottom even on a short page.
  stops[stops.length - 1].at = limit;
  for (let i = stops.length - 2; i > 0; i--) {
    stops[i].at = Math.min(
      stops[i].at,
      stops[i + 1].at - Math.min(h * 0.11, limit / stops.length),
    );
  }
  return stops;
}
