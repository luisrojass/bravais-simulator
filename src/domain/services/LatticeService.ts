export type SystemType =
  | "CUBIC"
  | "TETRAGONAL"
  | "ORTHORHOMBIC"
  | "HEXAGONAL"
  | "TRIGONAL"
  | "MONOCLINIC"
  | "TRICLINIC";
export type CenteringType = "P" | "I" | "F" | "C";

export interface LatticeParams {
  a: number;
  b: number;
  c: number;
  alpha: number;
  beta: number;
  gamma: number;
  system: SystemType;
  centering: CenteringType;
}

export class LatticeService {
  private static toRad(deg: number) {
    return deg * (Math.PI / 180);
  }

  // Genera los vectores base (x, y, z) a partir de los parámetros a,b,c, ángulos
  static calculateVectors(p: LatticeParams) {
    const { a, b, c, alpha, beta, gamma } = p;

    // Vector A: Alineado con eje X
    const va = { x: a, y: 0, z: 0 };

    // Vector B: En el plano XY
    const gRad = this.toRad(gamma);
    const vb = {
      x: b * Math.cos(gRad),
      y: b * Math.sin(gRad),
      z: 0,
    };

    // Vector C: General (Trigonometría esférica)
    const aRad = this.toRad(alpha);
    const bRad = this.toRad(beta);

    const cx = c * Math.cos(bRad);
    const cy =
      (c * (Math.cos(aRad) - Math.cos(bRad) * Math.cos(gRad))) / Math.sin(gRad);
    const cz = Math.sqrt(c ** 2 - cx ** 2 - cy ** 2);

    const vc = { x: cx, y: cy, z: cz };

    return { va, vb, vc };
  }

  // Obtiene posiciones atómicas fraccionarias (0 a 1)
  static getAtomicBasis(centering: CenteringType): number[][] {
    const base = [[0, 0, 0]]; // Primitiva (vértices)

    if (centering === "I") base.push([0.5, 0.5, 0.5]); // Cuerpo
    if (centering === "F")
      base.push([0.5, 0.5, 0], [0.5, 0, 0.5], [0, 0.5, 0.5]); // Caras
    if (centering === "C") base.push([0.5, 0.5, 0], [0.5, 0.5, 0]); // Base C

    return base;
  }

  static getAtomsPerCell(centering: CenteringType): number {
    switch (centering) {
      case "P":
        return 1;
      case "I":
        return 2;
      case "C":
        return 2;
      case "F":
        return 4;
      default:
        return 1;
    }
  }

  // Producto mixto de vectores (Volumen del paralelepípedo)
  static calculateVolume(
    va: { x: number; y: number; z: number },
    vb: { x: number; y: number; z: number },
    vc: { x: number; y: number; z: number }
  ): number {
    // V = a . (b x c)
    const crossX = vb.y * vc.z - vb.z * vc.y;
    const crossY = vb.z * vc.x - vb.x * vc.z;
    const crossZ = vb.x * vc.y - vb.y * vc.x;

    return Math.abs(va.x * crossX + va.y * crossY + va.z * crossZ);
  }
}
