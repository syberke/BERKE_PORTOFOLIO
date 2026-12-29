import World from "../../components/world/World";
import "./world.css";
import "./computer.css";

export const metadata = {
  title: "Berke’s Studio · Interactive 3D Room",
  description:
    "Explore Berke’s interactive 3D studio. Boot the computer, explore the projects and play Bits.",
};
export default function WorldPage() {
  return <World />;
}
