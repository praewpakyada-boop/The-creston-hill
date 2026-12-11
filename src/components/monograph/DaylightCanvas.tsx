import { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrthographicCamera } from '@react-three/drei';
import { Color } from 'three';

/** Abstract planes only: never a representation of a residence. Opt-in, on-demand rendering. */
export default function DaylightCanvas() {
  const [lost, setLost] = useState(false);
  if (lost) return null; // The still composition remains underneath.
  return (
    <Canvas frameloop="demand" dpr={[1, 1.5]} gl={{ antialias: false, alpha: true, powerPreference: 'low-power' }}
      fallback={null} style={{ position: 'absolute', inset: 0 }}
      onCreated={({ gl }) => gl.domElement.addEventListener('webglcontextlost', () => setLost(true), { once: true })}>
      <OrthographicCamera makeDefault position={[0, 0, 8]} zoom={65} />
      <ambientLight intensity={1.1} />
      <directionalLight position={[3, 4, 5]} intensity={2} />
      {[-1.8, 0, 1.8].map((x, index) => (
        <mesh key={x} position={[x, (index - 1) * 0.35, index * -0.3]} rotation={[0.12, -0.28, -0.12]}>
          <boxGeometry args={[1.3, 3.1, 0.12]} />
          <meshStandardMaterial color={new Color(['#D8D0C5', '#EFE7DC', '#C4AD8A'][index])} roughness={0.85} metalness={0} />
        </mesh>
      ))}
    </Canvas>
  );
}
