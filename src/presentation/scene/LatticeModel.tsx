import { useMemo } from "react";
import {
  LatticeService,
  type LatticeParams,
  type AtomType,
  type AtomData,
} from "../../domain/services/LatticeService";
import { Instances, Instance, Line } from "@react-three/drei";
import * as THREE from "three";

interface Props {
  params: LatticeParams;
  radius: number;
  repeat: boolean;
}

// Paleta de colores según tipo de átomo
const ATOM_COLORS: Record<AtomType, string> = {
  CORNER: "#3b82f6", // Azul (Primitivo/Vértice)
  BODY: "#ef4444", // Rojo (Cuerpo)
  FACE: "#22c55e", // Verde (Caras)
  BASE: "#eab308", // Amarillo (Base C)
};

// Estructura de datos para renderizar una instancia
interface AtomInstanceData {
  vec: THREE.Vector3;
  color: string;
}

export function LatticeModel({ params, radius, repeat }: Props) {
  const { atomInstances, linePoints } = useMemo(() => {
    const { va, vb, vc } = LatticeService.calculateVectors(params);

    // Selección de base de átomos
    let basis: AtomData[];
    if (repeat) {
      // Repetición: usar base matemática mínima
      basis = LatticeService.getAtomicBasis(params.centering);
    } else {
      // Celda única: usar visualización completa
      basis = LatticeService.getVisualCellPositions(params.centering);
    }

    const atomInstances: AtomInstanceData[] = [];
    const cellLines: THREE.Vector3[] = [];

    // Vértices locales de una celda para el alambre
    const localVerts = [
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(va.x, va.y, va.z),
      new THREE.Vector3(vb.x, vb.y, vb.z),
      new THREE.Vector3(vc.x, vc.y, vc.z),
      new THREE.Vector3(va.x + vb.x, va.y + vb.y, va.z + vb.z),
      new THREE.Vector3(va.x + vc.x, va.y + vc.y, va.z + vc.z),
      new THREE.Vector3(vb.x + vc.x, vb.y + vc.y, vb.z + vc.z),
      new THREE.Vector3(
        va.x + vb.x + vc.x,
        va.y + vb.y + vc.y,
        va.z + vb.z + vc.z
      ),
    ];

    const rangeMin = repeat ? -1 : 0;
    const rangeMax = repeat ? 1 : 0;

    // Helper: Convierte coord. fraccionaria a absoluta con offset
    const toCartesian = (frac: number[], offset: THREE.Vector3) => {
      return new THREE.Vector3(
        frac[0] * va.x + frac[1] * vb.x + frac[2] * vc.x + offset.x,
        frac[0] * va.y + frac[1] * vb.y + frac[2] * vc.y + offset.y,
        frac[0] * va.z + frac[1] * vb.z + frac[2] * vc.z + offset.z
      );
    };

    // Helper para generar una caja de alambre en una posición
    const addWireframe = (offset: THREE.Vector3, rotationY: number = 0) => {
      // Recalculamos vértices exactos basados en u,v,w
      const v000 = toCartesian([0, 0, 0], new THREE.Vector3(0, 0, 0));
      const v100 = toCartesian([1, 0, 0], new THREE.Vector3(0, 0, 0)); // A
      const v010 = toCartesian([0, 1, 0], new THREE.Vector3(0, 0, 0)); // B
      const v001 = toCartesian([0, 0, 1], new THREE.Vector3(0, 0, 0)); // C (Altura)
      const v110 = toCartesian([1, 1, 0], new THREE.Vector3(0, 0, 0));
      const v101 = toCartesian([1, 0, 1], new THREE.Vector3(0, 0, 0));
      const v011 = toCartesian([0, 1, 1], new THREE.Vector3(0, 0, 0));
      const v111 = toCartesian([1, 1, 1], new THREE.Vector3(0, 0, 0));

      const boxVerts = [v000, v100, v010, v001, v110, v101, v011, v111];

      // Aplicar Rotación y Offset si es necesario (Para Hexagonal)
      if (rotationY !== 0) {
        const euler = new THREE.Euler(0, rotationY, 0);
        boxVerts.forEach((v) => v.applyEuler(euler).add(offset));
      } else {
        boxVerts.forEach((v) => v.add(offset));
      }

      // Añadir líneas
      const [p0, p1, p2, p3, p4, p5, p6, p7] = boxVerts;
      // Base (u,v plane -> p0, p1, p2, p4)
      cellLines.push(p0, p1, p0, p2, p1, p4, p2, p4);
      // Techo (w=1 -> p3, p5, p6, p7)
      cellLines.push(p3, p5, p3, p6, p5, p7, p6, p7);
      // Pilares (w axis)
      cellLines.push(p0, p3, p1, p5, p2, p6, p4, p7);
    };

    // CASO ESPECIAL: REPETICIÓN HEXAGONAL
    if (params.system === 'HEXAGONAL' && repeat) {
      // Repetimos rotando 0, 120, 240 grados para formar el hexágono
      const rotations = [0, 120 * (Math.PI/180), 240 * (Math.PI/180)];
      // Repetimos verticalmente 3 capas
      const heightRange = [-1, 0, 1]; 

      // Usamos la celda visual completa para asegurar que se vea cerrada
      const visualAtoms = LatticeService.getVisualCellPositions(params.centering);

      heightRange.forEach(k => {
        rotations.forEach(rot => {
          // Altura offset (solo en eje Y vertical)
          // vc apunta arriba, pero puede estar inclinado.
          // Para stacking hexagonal simple asumimos c vertical o seguimos vector c.
          // El vector c ya está calculado en vc.
          const layerOffset = new THREE.Vector3(k*vc.x, k*vc.y, k*vc.z);

          // Agregar Alambre
          addWireframe(layerOffset, rot);

          // Agregar Átomos
          visualAtoms.forEach(atomData => {
            const [u, v, w] = atomData.fractionalPos;
            // Posición local sin offset
            const rawPos = toCartesian([u, v, w], new THREE.Vector3(0,0,0));
            // Rotar
            rawPos.applyAxisAngle(new THREE.Vector3(0,1,0), rot);
            // Trasladar capa vertical
            rawPos.add(layerOffset);

            atomInstances.push({ vec: rawPos, color: ATOM_COLORS[atomData.type] });
          });
        });
      });

    }

    // CASO NORMAL: REPETICIÓN LINEAL
    else {
      for (let i = rangeMin; i <= rangeMax; i++) {
      for (let j = rangeMin; j <= rangeMax; j++) {
        for (let k = rangeMin; k <= rangeMax; k++) {
          // Offset de la celda actual
          const offset = new THREE.Vector3(
            i * va.x + j * vb.x + k * vc.x,
            i * va.y + j * vb.y + k * vc.y,
            i * va.z + j * vb.z + k * vc.z
          );

          // 1. GENERAR ÁTOMOS DEL MOTIVO (Basis)
          basis.forEach((atom) => {
            atomInstances.push({
              vec: toCartesian(atom.fractionalPos, offset),
              color: ATOM_COLORS[atom.type],
            });
          });

          // 2. GENERAR ALAMBRE DE LA CELDA
          const v = localVerts.map((vec) => vec.clone().add(offset));
          cellLines.push(
            v[0],
            v[1],
            v[0],
            v[2],
            v[0],
            v[3], // Ejes base
            v[1],
            v[4],
            v[2],
            v[4], // Completar suelo
            v[3],
            v[5],
            v[3],
            v[6], // Ejes techo
            v[5],
            v[7],
            v[6],
            v[7], // Completar techo
            v[1],
            v[5],
            v[2],
            v[6],
            v[4],
            v[7] // Pilares verticales
          );

          // 3. PADDING INTELIGENTE (Cierre de bordes en repetición)
          if (repeat) {
            // Usamos la definición visual completa para encontrar átomos de borde
            const fullVisualBasis = LatticeService.getVisualCellPositions(
              params.centering
            );

            fullVisualBasis.forEach((atom) => {
              const [fx, fy, fz] = atom.fractionalPos; // fy es altura, fz es profundidad
              const isCorner = atom.type === "CORNER";

              // Regla: Si el átomo está en una cara "cero" y estamos en la última celda
              // de ese eje, lo replicamos en la cara "uno" para cerrar la estructura.

              // Padding X+ (Derecha)
              if (i === rangeMax && fx === 0) {
                // Lógica para no duplicar esquinas innecesariamente
                const replicate =
                  !isCorner ||
                  ((fy === 0 || j === rangeMax) &&
                    (fz === 0 || k === rangeMax));
                if (replicate) {
                  atomInstances.push({
                    vec: toCartesian([1, fy, fz], offset), // Mover a X=1
                    color: ATOM_COLORS[atom.type],
                  });
                }
              }

              // Padding Y+ (Techo/Altura)
              if (j === rangeMax && fy === 0) {
                const replicate =
                  !isCorner ||
                  ((fx === 0 || i === rangeMax) &&
                    (fz === 0 || k === rangeMax));
                if (replicate) {
                  atomInstances.push({
                    vec: toCartesian([fx, 1, fz], offset), // Mover a Y=1
                    color: ATOM_COLORS[atom.type],
                  });
                }
              }

              // Padding Z+ (Fondo/Profundidad)
              if (k === rangeMax && fz === 0) {
                const replicate =
                  !isCorner ||
                  ((fx === 0 || i === rangeMax) &&
                    (fy === 0 || j === rangeMax));
                if (replicate) {
                  atomInstances.push({
                    vec: toCartesian([fx, fy, 1], offset), // Mover a Z=1
                    color: ATOM_COLORS[atom.type],
                  });
                }
              }
            });
          }
        }
      }
    }
    }

    return { atomInstances, linePoints: cellLines };
  }, [params, repeat]);

  return (
    <group>
      {/* Renderizado eficiente con Instancias coloreadas */}
      <Instances range={atomInstances.length}>
        <sphereGeometry args={[radius, 32, 32]} />
        {/* Material blanco base para permitir tintado por instancia */}
        <meshPhysicalMaterial
          color="white"
          roughness={0.2}
          metalness={0.1}
          clearcoat={1}
        />
        {atomInstances.map((data, i) => (
          <Instance key={i} position={data.vec} color={data.color} />
        ))}
      </Instances>

      {/* Malla de alambre para todas las celdas */}
      <Line
        points={linePoints}
        color="#334155"
        lineWidth={1.5}
        segments={true}
        transparent
        opacity={0.4}
      />
    </group>
  );
}
