import World from "../../components/world/World";
import "./world.css";
import "./immersive.css";
import "./fieldguide.css";

export const metadata = {
  title: "Berke’s Studio · Interactive 3D Room",
  description:
    "Look around Berke’s 360° studio, switch between day and night, explore projects and play three games.",
};
export default function WorldPage() {
  return <World />;
}
