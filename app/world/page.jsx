import World from "../../components/world/World";
import "./world.css";
import "./immersive.css";
import "./fieldguide.css";

import { pageMeta } from "../../data/site";

export const metadata = pageMeta(
  "/world",
  "Berke’s Studio · Interactive 3D Room",
  "Look around Berke’s 360° studio, switch between day and night, explore projects and play three games.",
);
export default function WorldPage() {
  return <World />;
}
