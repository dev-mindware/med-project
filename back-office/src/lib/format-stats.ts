/**
 * Formatação de estatísticas para pt-PT.
 * Regra de produto: qualquer indicador percentual é sempre apresentado com o símbolo "%".
 */

const LOCALE = "pt-PT";

/** Número completo, com separador de milhares (ex.: 145 921). Nunca abreviado. */
export function formatNumber(value: number, maximumFractionDigits = 0): string {
  if (!Number.isFinite(value)) return "—";
  // useGrouping "always": em pt-PT, 1840 não seria agrupado por omissão (grupos só a partir de 5 dígitos).
  return value.toLocaleString(LOCALE, { maximumFractionDigits, useGrouping: "always" });
}

/** Percentagem já em escala 0–100 (ex.: 58,3 → "58,3%"). */
export function formatPercent(value: number, fractionDigits = 1): string {
  if (!Number.isFinite(value)) return "—";
  const text = value.toLocaleString(LOCALE, {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });
  return `${text}%`;
}

/** Quota de `part` em `total`, em escala 0–100. */
export function shareOf(part: number, total: number): number {
  return total > 0 ? (part / total) * 100 : 0;
}

/**
 * Normaliza um indicador de conformidade para a escala 0–100.
 * A API pode devolver fracções (0–1) ou percentagens (0–100): valores até 1 são tratados como fracção.
 */
export function toPercentScale(value: number): number {
  return value <= 1 ? value * 100 : value;
}

/** Rótulos de cartões da API que representam percentagens. */
const PERCENT_LABEL = /conformidade|taxa|percentag|rácio|racio|%/i;

export function isPercentLabel(label: string): boolean {
  return PERCENT_LABEL.test(label);
}
