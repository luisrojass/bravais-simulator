import { useState, useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Environment, ContactShadows } from "@react-three/drei";
import { LatticeModel } from "./presentation/scene/LatticeModel";
import { GlassPanel } from "./presentation/components/GlassPanel";
import { LatticeService } from "./domain/services/LatticeService";
import type {
  LatticeParams,
  SystemType,
  CenteringType,
} from "./domain/services/LatticeService";

// Configuración válida de las 14 Redes de Bravais
const SYSTEM_CONFIG: Record<SystemType, CenteringType[]> = {
  CUBIC: ["P", "I", "F"],
  TETRAGONAL: ["P", "I"],
  ORTHORHOMBIC: ["P", "I", "F", "C"],
  HEXAGONAL: ["P"],
  TRIGONAL: ["P"], // Romboédrica
  MONOCLINIC: ["P", "C"],
  TRICLINIC: ["P"],
};

function App() {
  // Estado
  const [radius, setRadius] = useState(0.25);
  const [isRepeated, setIsRepeated] = useState(false);
  const [latticeParams, setLatticeParams] = useState<LatticeParams>({
    a: 2,
    b: 2,
    c: 2,
    alpha: 90,
    beta: 90,
    gamma: 90,
    system: "CUBIC",
    centering: "F",
  });

  // Cálculo Dinámico de Datos
  const stats = useMemo(() => {
    const { va, vb, vc } = LatticeService.calculateVectors(latticeParams);
    const volumeCell = LatticeService.calculateVolume(va, vb, vc);
    const numAtoms = LatticeService.getAtomsPerCell(latticeParams.centering);
    const volumeAtoms = numAtoms * (4 / 3) * Math.PI * Math.pow(radius, 3);
    const packingFactor = volumeAtoms / volumeCell;

    return {
      fe: packingFactor,
      n: numAtoms,
      vol: volumeCell,
    };
  }, [latticeParams, radius]);

  // Ajustamos los presets para cumplir las observaciones visuales
  const handleSystemChange = (sys: SystemType) => {
    let newParams = {
      ...latticeParams,
      system: sys,
      centering: SYSTEM_CONFIG[sys][0],
    };

    switch (sys) {
      case "CUBIC":
        newParams = {
          ...newParams,
          a: 2,
          b: 2,
          c: 2,
          alpha: 90,
          beta: 90,
          gamma: 90,
        };
        break;
      case "TETRAGONAL":
        // Lado más largo vertical (c > a)
        newParams = {
          ...newParams,
          a: 2,
          b: 2,
          c: 3.8,
          alpha: 90,
          beta: 90,
          gamma: 90,
        };
        break;
      case "ORTHORHOMBIC":
        // Lado más largo vertical (c), base rectangular (a != b)
        newParams = {
          ...newParams,
          a: 2,
          b: 3,
          c: 4.5,
          alpha: 90,
          beta: 90,
          gamma: 90,
        };
        break;
      case "HEXAGONAL":
        // Cara hexagonal (rombo) hacia arriba. c es la altura.
        // gamma 120 crea el rombo perfecto en el suelo.
        newParams = {
          ...newParams,
          a: 2,
          b: 2,
          c: 3,
          alpha: 90,
          beta: 90,
          gamma: 120,
        };
        break;
      case "TRIGONAL":
        newParams = {
          ...newParams,
          a: 2.2,
          b: 2.2,
          c: 2.2,
          alpha: 70,
          beta: 70,
          gamma: 70,
        };
        break;
      case "MONOCLINIC":
        // Lado largo vertical. Beta inclinado.
        newParams = {
          ...newParams,
          a: 2,
          b: 3,
          c: 4,
          alpha: 90,
          beta: 105,
          gamma: 90,
        };
        break;
      case "TRICLINIC":
        newParams = {
          ...newParams,
          a: 2,
          b: 2.5,
          c: 3.5,
          alpha: 75,
          beta: 80,
          gamma: 100,
        };
        break;
    }

    setLatticeParams(newParams);
  };

  return (
    <div className="w-full h-screen relative bg-slate-100 overflow-hidden">
      {/* CAPA 1: 3D (Fondo) */}
      <div className="absolute inset-0 z-0">
        <Canvas camera={{ position: [6, 4, 6], fov: 40 }} shadows>
          <color attach="background" args={["#f1f5f9"]} />
          <Environment preset="city" />

          <group position={[0, -1, 0]}>
            <LatticeModel
              params={latticeParams}
              radius={radius}
              repeat={isRepeated}
            />
            <ContactShadows
              position={[0, -0.5, 0]}
              opacity={0.4}
              scale={10}
              blur={2}
            />
          </group>

          <OrbitControls makeDefault dampingFactor={0.05} />
        </Canvas>
      </div>

      {/* CAPA 2: UI (Superpuesta) */}
      {/* IMPORTANTE: pointer-events-none aquí permite que los clicks pasen al canvas */}
      <div className="absolute inset-0 z-10 pointer-events-none p-4 md:p-6 flex flex-col justify-between">
        {/* Header / Selector de Sistema */}
        <div className="flex justify-between items-start pointer-events-auto">
          <GlassPanel className="flex gap-2 p-2">
            <select
              value={latticeParams.system}
              onChange={(e) => handleSystemChange(e.target.value as SystemType)}
              className="bg-transparent font-bold text-slate-700 outline-none cursor-pointer text-sm md:text-base"
            >
              {Object.keys(SYSTEM_CONFIG).map((sys) => (
                <option key={sys} value={sys}>
                  {sys}
                </option>
              ))}
            </select>
          </GlassPanel>

          {/* Toggle Repetir */}
          <GlassPanel
            className="p-2 flex items-end gap-2 cursor-pointer"
            onClick={() => setIsRepeated(!isRepeated)}
          >
            <div
              className={`w-3 h-3 rounded-full ${
                isRepeated ? "bg-green-500" : "bg-slate-300"
              }`}
            />
            <span className="text-xs font-semibold text-slate-600">
              Red 3x3
            </span>
          </GlassPanel>
        </div>

        {/* Panel Inferior: Controles e Info */}
        <div className="flex flex-col md:flex-row gap-4 items-end justify-between w-full pointer-events-auto">
          {/* Tarjeta de Información (Izquierda) */}
          <GlassPanel className="min-w-[180px]">
            <div className="flex flex-col gap-1">
              <span className="text-xs text-slate-400 font-bold tracking-wider">
                DATOS
              </span>
              <div className="text-2xl font-bold text-slate-800">
                {stats.n}{" "}
                <span className="text-sm font-normal text-slate-500">
                  átomos/celda
                </span>
              </div>
              <div
                className={`text-sm font-mono font-bold ${
                  stats.fe > 0.7405 ? "text-red-500" : "text-emerald-600"
                }`}
              >
                FE: {(stats.fe * 100).toFixed(1)}%
              </div>
            </div>
          </GlassPanel>

          {/* Controles Principales (Derecha) */}
          <GlassPanel className="w-full mb-16 md:mb-0 md:w-80 flex flex-col gap-4">
            {/* Centrado */}
            <div>
              <span className="text-xs text-slate-400 font-bold block mb-2">
                CENTRADO
              </span>
              <div className="flex bg-slate-100/50 p-1 rounded-xl">
                {SYSTEM_CONFIG[latticeParams.system].map((c) => (
                  <button
                    key={c}
                    onClick={() =>
                      setLatticeParams((prev) => ({ ...prev, centering: c }))
                    }
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      latticeParams.centering === c
                        ? "bg-white shadow-sm text-blue-600 scale-105"
                        : "text-slate-400 hover:text-slate-600"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {/* Slider Radio */}
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-xs text-slate-400 font-bold">
                  RADIO ATÓMICO
                </span>
                <span className="text-xs font-mono text-slate-600">
                  {radius.toFixed(2)} Å
                </span>
              </div>
              <input
                type="range"
                min="0.1"
                max="0.75"
                step="0.01"
                value={radius}
                onChange={(e) => setRadius(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
            </div>
          </GlassPanel>
        </div>
      </div>
    </div>
  );
}

export default App;
