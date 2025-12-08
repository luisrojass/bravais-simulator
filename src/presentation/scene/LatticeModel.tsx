import { useMemo } from "react";
import { LatticeService } from "../../domain/services/LatticeService";
// import { Sphere, Line, Instances, Instance } from "@react-three/drei";
import { Line, Instances, Instance } from "@react-three/drei";
import * as THREE from "three";

import type { LatticeParams } from "../../domain/services/LatticeService";

interface Props {
  params: LatticeParams;
  radius: number;
  repeat: boolean; // Nuevo prop
}

export function LatticeModel({ params, radius, repeat }: Props) {
  const { positions, linePoints } = useMemo(() => {
    const { va, vb, vc } = LatticeService.calculateVectors(params);
    const basis = LatticeService.getAtomicBasis(params.centering);

    const atomPositions: THREE.Vector3[] = [];
    const cellLines: THREE.Vector3[] = [];

    // Rango de repetición: Si repeat es true, va de -1 a 1, si no, solo 0
    const range = repeat ? [-1, 0, 1] : [0];

    range.forEach((i) => {
      range.forEach((j) => {
        range.forEach((k) => {
          // Desplazamiento de la celda actual
          const offsetX = i * va.x + j * vb.x + k * vc.x;
          const offsetY = i * va.y + j * vb.y + k * vc.y;
          const offsetZ = i * va.z + j * vb.z + k * vc.z;

          // 1. Calcular átomos
          basis.forEach((atom) => {
            const x =
              atom[0] * va.x + atom[1] * vb.x + atom[2] * vc.x + offsetX;
            const y =
              atom[0] * va.y + atom[1] * vb.y + atom[2] * vc.y + offsetY;
            const z =
              atom[0] * va.z + atom[1] * vb.z + atom[2] * vc.z + offsetZ;
            atomPositions.push(new THREE.Vector3(x, y, z));
          });

          // 2. Calcular caja de alambre (Solo para la celda central 0,0,0 para no ensuciar)
          if (i === 0 && j === 0 && k === 0) {
            // Vértices de la caja
            const v000 = new THREE.Vector3(0, 0, 0);
            const v100 = new THREE.Vector3(va.x, va.y, va.z);
            const v010 = new THREE.Vector3(vb.x, vb.y, vb.z);
            const v001 = new THREE.Vector3(vc.x, vc.y, vc.z);
            const v110 = new THREE.Vector3(
              va.x + vb.x,
              va.y + vb.y,
              va.z + vb.z
            );
            const v101 = new THREE.Vector3(
              va.x + vc.x,
              va.y + vc.y,
              va.z + vc.z
            );
            const v011 = new THREE.Vector3(
              vb.x + vc.x,
              vb.y + vc.y,
              vb.z + vc.z
            );
            const v111 = new THREE.Vector3(
              va.x + vb.x + vc.x,
              va.y + vb.y + vc.y,
              va.z + vb.z + vc.z
            );

            // Definir líneas (parejas de puntos)
            cellLines.push(v000, v100, v000, v010, v000, v001); // Ejes
            cellLines.push(v100, v110, v010, v110, v100, v101, v001, v101); // Caras lejanas
            cellLines.push(
              v010,
              v011,
              v001,
              v011,
              v110,
              v111,
              v101,
              v111,
              v011,
              v111
            ); // Completar
          }
        });
      });
    });

    return { positions: atomPositions, linePoints: cellLines };
  }, [params, repeat]);

  return (
    <group>
      {/* Renderizado eficiente de esferas usando Instancias */}
      <Instances range={positions.length}>
        <sphereGeometry args={[radius, 32, 32]} />
        <meshStandardMaterial color="#3b82f6" roughness={0.3} metalness={0.1} />
        {positions.map((pos, i) => (
          <Instance key={i} position={pos} />
        ))}
      </Instances>

      {/* Caja de alambre (Unit Cell) */}
      <Line
        points={linePoints}
        color="black"
        lineWidth={1.5}
        transparent
        opacity={0.5}
      />
    </group>
  );
}
