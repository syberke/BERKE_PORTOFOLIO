import { EffectComposer, Bloom } from "@react-three/postprocessing";

export default function Finish() {
  return (
    <EffectComposer multisampling={0}>
      <Bloom intensity={0.32} luminanceThreshold={0.73} mipmapBlur levels={3} />
    </EffectComposer>
  );
}
