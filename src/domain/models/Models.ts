export type SystemType =
  | "CUBIC"
  | "TETRAGONAL"
  | "ORTHORHOMBIC"
  | "HEXAGONAL"
  | "TRIGONAL"
  | "MONOCLINIC"
  | "TRICLINIC";
export type CenteringType = "P" | "I" | "F" | "C";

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
