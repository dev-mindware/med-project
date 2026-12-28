import type { SupervisionModule } from "@/services/bulk-supervision-service";

export interface CompletenessResult {
  isComplete: boolean;
  missingFields: string[];
  score: number;
}

function hasText(val: unknown): boolean {
  return typeof val === "string" && val.trim().length > 0;
}

export function evaluateCompleteness(
  module: SupervisionModule,
  item: Record<string, any>
): CompletenessResult {
  const checks: Array<{ label: string; ok: boolean }> = [];

  switch (module) {
    case "entries":
      checks.push(
        { label: "1.ª Definição", ok: hasText(item.firstDefinition) },
        { label: "Divisão Silábica", ok: hasText(item.syllabicDivision) },
        { label: "Categoria Gramatical", ok: hasText(item.grammaticalCategory) },
        { label: "Exemplo de Uso", ok: hasText(item.usageExample) }
      );
      break;
    case "toponyms":
      checks.push(
        { label: "Topónimo", ok: hasText(item.toponym) },
        { label: "Província / Localização", ok: hasText(item.province) || hasText(item.municipality) },
        { label: "Significado / Etimologia", ok: hasText(item.meaning) || hasText(item.toponymHistory) || hasText(item.toponymProvenance) }
      );
      break;
    case "anthroponyms":
      checks.push(
        { label: "Nome", ok: hasText(item.name) },
        { label: "Género", ok: hasText(item.gender) },
        { label: "Significado / Etimologia", ok: hasText(item.meaning) || hasText(item.etymology) }
      );
      break;
    case "foreignisms":
      checks.push(
        { label: "Termo", ok: hasText(item.term) },
        { label: "Língua de Origem", ok: hasText(item.originalLanguage) || hasText(item.origin) },
        { label: "Definição / Significado", ok: hasText(item.definition) || hasText(item.meaning) }
      );
      break;
    case "neologisms":
      checks.push(
        { label: "Vocábulo", ok: hasText(item.entry) },
        { label: "1.ª Definição", ok: hasText(item.firstDefinition) },
        { label: "Categoria Gramatical", ok: hasText(item.grammaticalCategory) },
        { label: "Exemplo de Uso", ok: hasText(item.usageExample) }
      );
      break;
    case "volna":
      checks.push(
        { label: "Vocábulo", ok: hasText(item.term) },
        { label: "Língua Nacional", ok: hasText(item.language) },
        { label: "Definição", ok: hasText(item.definition) }
      );
      break;
  }

  const missingFields = checks.filter((c) => !c.ok).map((c) => c.label);
  const passed = checks.length - missingFields.length;
  const score = checks.length > 0 ? Math.round((passed / checks.length) * 100) : 100;

  return {
    isComplete: missingFields.length === 0,
    missingFields,
    score,
  };
}

