
/**
 * Represents a chemical compound.
 */
export interface Compound {
  /**
   * The chemical formula of the compound.
   */
  formula: string;

  /**
   * The name of the compound.
   */
  name: string;

  /**
   * The density of the compound in g/cm³.
   */
  density?: number;

  /**
   * The physical state of the compound at standard conditions.
   */
  state: 'liquid' | 'gas' | 'solid';

  /**
   * The melting point of the compound in degrees Celsius.
   */
  melting_point?: number | null;

  /**
   * The boiling point of the compound in degrees Celsius.
   */
  boiling_point?: number | null;
}

/**
 * A record of common chemical compounds, indexed by their formula.
 */
export const COMPOUNDS: Record<string, Compound> = {
  H2O: {
    name: "water",
    formula: "H₂O",
    density: 1.0,
    state: "liquid",
    melting_point: 0.0,
    boiling_point: 100.0,
  },
  CO2: {
    name: "carbon dioxide",
    formula: "CO₂",
    density: 1.977,
    state: "gas",
  },
  CaCO3: {
    name: "calcium carbonate",
    formula: "CaCO₃",
    density: 2.71,
    state: "solid",
    melting_point: 1339.0,
  },
  NACL: {
    name: "sodium chloride",
    formula: "NaCl",
    density: 2.16,
    state: "solid",
    melting_point: 801.0,
    boiling_point: 1413.0,
  },
  H2SO4: {
    name: "sulfuric acid",
    formula: "H₂SO₄",
    density: 1.84,
    state: "liquid",
    melting_point: 10.0,
    boiling_point: 337.0,
  },
  MgSO4: {
    name: "magnesium sulfate",
    formula: "MgSO₄",
    density: 2.66,
    state: "solid",
    melting_point: 1124.0,
  },
  MgSO4_7H2O: {
    name: "magnesium sulfate heptahydrate",
    formula: "MgSO₄·7H₂O",
    density: 1.68,
    state: "solid",
  },
  CH4: {
    name: "methane",
    formula: "CH₄",
    density: 0.000656,
    state: "gas",
  },
  NH3: {
    name: "ammonia",
    formula: "NH₃",
    density: 0.000769,
    state: "liquid",
  },
  C2H5OH: {
    name: "ethanol",
    formula: "C₂H₅OH",
    density: 0.789,
    state: "liquid",
    boiling_point: 78.37,
  },
  H2: {
    name: "hydrogen gas",
    formula: "H₂",
    density: 0.00008988,
    state: "gas",
  },
  O2: {
    name: "oxygen gas",
    formula: "O₂",
    density: 0.001429,
    state: "gas",
  },
  NaCl: {
    name: "sodium chloride",
    formula: "NaCl",
    density: 2.16,
    state: "solid",
    melting_point: 801.0,
    boiling_point: 1413.0,
  },
  KMnO4: {
    name: "potassium permanganate",
    formula: "KMnO₄",
    density: 2.70,
    state: "solid",
    melting_point: 240.0,
  },
  C6H12O6: {
    name: "glucose",
    formula: "C₆H₁₂O₆",
    density: 1.54,
    state: "solid",
    melting_point: 146.0,
  },
  SO2: {
    formula: 'SO2',
    name: 'Sulfur dioxide',
    density: 0.64,
    state: 'gas',
  },
  HCl: {
    formula: 'HCl',
    name: 'Hydrochloric acid',
    density: 0.71,
    state: 'liquid',
  },
};