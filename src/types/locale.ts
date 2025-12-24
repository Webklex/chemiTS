/**
 * Represents a localized collection of names for elements and compounds.
 */
export interface Locale {
  /** Localized names for elements, indexed by their symbol. */
  elements: Record<string, string>;
  /** Localized names for compounds, indexed by their formula. */
  compounds: Record<string, string>;
}
