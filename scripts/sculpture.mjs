import { Vector3, BufferGeometry, Float32BufferAttribute } from "three";
import { Document, NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { meshopt } from "@gltf-transform/functions";
import { MeshoptEncoder } from "meshoptimizer";

// A single continuous ribbon. Parameterize a trefoil, then sweep a twisted,
// softly triangular profile along its tangent. Both seams share vertices.
const { PI, cos, sin } = Math;
const path = (t) =>
  new Vector3(
    sin(t) + 2 * sin(2 * t),
    cos(t) - 2 * cos(2 * t),
    -1.07 * sin(3 * t),
  );
const rings = 256,
  sides = 48;
const positions = [],
  triangles = [];
const id = (i, j) => (i % rings) * sides + (j % sides);
for (let i = 0; i < rings; i++) {
  const t = (2 * PI * i) / rings;
  const center = path(t);
  const tangent = path(t + 0.001)
    .sub(path(t - 0.001))
    .normalize();
  const side = new Vector3(tangent.y, -tangent.x, 0).normalize();
  const up = tangent.clone().cross(side);
  for (let j = 0; j < sides; j++) {
    const a = (2 * PI * j) / sides;
    const r = 0.837 + 0.094 * cos(3 * a + 5 * t) + 0.081 * sin(4 * t - a);
    const p = center
      .clone()
      .addScaledVector(side, r * cos(a))
      .addScaledVector(up, r * sin(a));
    positions.push(...p.toArray());
    triangles.push(
      id(i, j),
      id(i, j + 1),
      id(i + 1, j),
      id(i + 1, j),
      id(i, j + 1),
      id(i + 1, j + 1),
    );
  }
}
const g = new BufferGeometry();
g.setAttribute("position", new Float32BufferAttribute(positions, 3));
g.setIndex(triangles);
g.rotateZ(-0.42);
g.rotateX(0.17);
g.center();
g.computeBoundingSphere();
g.scale(...Array(3).fill(1 / g.boundingSphere.radius));
g.computeVertexNormals();
const doc = new Document();
const buffer = doc.createBuffer();
const attr = (array, type = "VEC3") =>
  doc.createAccessor().setType(type).setArray(array).setBuffer(buffer);
const prim = doc
  .createPrimitive()
  .setAttribute("POSITION", attr(g.attributes.position.array))
  .setAttribute("NORMAL", attr(g.attributes.normal.array))
  .setIndices(attr(g.index.array, "SCALAR"));
const object = doc
  .createNode("Continuous")
  .setMesh(doc.createMesh().addPrimitive(prim));
doc.createScene().addChild(object);
await MeshoptEncoder.ready;
await doc.transform(
  meshopt({
    encoder: MeshoptEncoder,
    level: "high",
    quantizePosition: 14,
    quantizeNormal: 12,
  }),
);
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ "meshopt.encoder": MeshoptEncoder });
await io.write("public/media/continuous.glb", doc);
g.dispose();
