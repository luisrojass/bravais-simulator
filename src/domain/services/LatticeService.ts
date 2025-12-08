export type SystemType =
  | "CUBIC"
  | "TETRAGONAL"
  | "ORTHORHOMBIC"
  | "HEXAGONAL"
  | "TRIGONAL"
  | "MONOCLINIC"
  | "TRICLINIC";
export type CenteringType = "P" | "I" | "F" | "C";

// NUEVO: Tipo de átomo para coloreado
export type AtomType = "CORNER" | "BODY" | "FACE" | "BASE";

export interface AtomData {
  fractionalPos: number[];
  type: AtomType;
}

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

  // Helper para crear datos de átomo
  private static createAtom(pos: number[], type: AtomType): AtomData {
    return { fractionalPos: pos, type };
  }

  // Orientación "Y-Up": a y b en plano XZ (suelo), c es altura (Y)
  static calculateVectors(p: LatticeParams) {
    const { a, b, c, alpha, beta, gamma } = p;

    const va = { x: a, y: 0, z: 0 };

    const gRad = this.toRad(gamma);
    const vb = {
      x: b * Math.cos(gRad),
      y: 0,
      z: b * Math.sin(gRad),
    };

    const aRad = this.toRad(alpha);
    const bRad = this.toRad(beta);
    const gSin = Math.sin(gRad);

    // Proyecciones para c (Altura Y, inclinaciones en X/Z)
    const cx = c * Math.cos(bRad);
    // Fórmula general para cz en base a los 3 ángulos
    const cz = (c * (Math.cos(aRad) - Math.cos(bRad) * Math.cos(gRad))) / gSin;
    const cy = Math.sqrt(c ** 2 - cx ** 2 - cz ** 2);

    const vc = { x: cx, y: cy, z: cz };

    return { va, vb, vc };
  }

  // Devuelve TODOS los átomos visuales de UNA celda (para vista simple y padding)
  static getVisualCellPositions(centering: CenteringType): AtomData[] {
    const corners = [
      [0, 0, 0],
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
      [1, 1, 0],
      [1, 0, 1],
      [0, 1, 1],
      [1, 1, 1],
    ].map((pos) => this.createAtom(pos, "CORNER"));

    let extra: AtomData[] = [];

    if (centering === "I") {
      extra = [this.createAtom([0.5, 0.5, 0.5], "BODY")];
    } else if (centering === "F") {
      extra = [
        [0.5, 0.5, 0],
        [0.5, 0.5, 1], // Base/Techo (Y)
        [0.5, 0, 0.5],
        [0.5, 1, 0.5], // Frente/Fondo (Z)
        [0, 0.5, 0.5],
        [1, 0.5, 0.5], // Izq/Der (X)
      ].map((pos) => this.createAtom(pos, "FACE"));
    } else if (centering === "C") {
      // Base C (Suelo y Techo en orientación Y-up)
      extra = [
        [0.5, 0.5, 0],
        [0.5, 0.5, 1],
      ].map((pos) => this.createAtom(pos, "BASE"));
    }

    return [...corners, ...extra];
  }

  // Base matemática mínima (para repetición sin superposiciones)
  static getAtomicBasis(centering: CenteringType): AtomData[] {
    const base: AtomData[] = [this.createAtom([0, 0, 0], "CORNER")];

    if (centering === "I") base.push(this.createAtom([0.5, 0.5, 0.5], "BODY"));
    if (centering === "F") {
      base.push(
        this.createAtom([0.5, 0.5, 0], "FACE"),
        this.createAtom([0.5, 0, 0.5], "FACE"),
        this.createAtom([0, 0.5, 0.5], "FACE")
      );
    }
    if (centering === "C") base.push(this.createAtom([0.5, 0.5, 0], "BASE"));

    return base;
  }

  static getAtomsPerCell(centering: CenteringType): number {
    if (centering === "I" || centering === "C") return 2;
    if (centering === "F") return 4;
    return 1;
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
