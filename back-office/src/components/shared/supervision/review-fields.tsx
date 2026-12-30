import type { SupervisionModule } from "@/services/bulk-supervision-service";
import {
  genderLabel,
  grammaticalCategoryLabel,
  grammaticalSubcategoryLabel,
  municipalityLabel,
  provinceLabel,
} from "@/utils/linguistic-labels";

type ReviewField = { label: string; value: string; quote?: boolean };

function getReviewFields(
  module: SupervisionModule,
  item: Record<string, any>,
): ReviewField[] {
  const fields: ReviewField[] = [];
  const push = (label: string, value: unknown, quote = false) => {
    const text = typeof value === "number" ? String(value) : value;
    if (typeof text === "string" && text.trim()) {
      fields.push({ label, value: text.trim(), quote });
    }
  };
  const pushGrammar = () => {
    push(
      "Categoria gramatical",
      grammaticalCategoryLabel(item.grammaticalCategory),
    );
    push(
      "Subcategoria",
      grammaticalSubcategoryLabel(
        item.grammaticalCategory,
        item.grammaticalSubcategory,
      ),
    );
  };

  if (module === "entries" || module === "neologisms") {
    push("Pronúncia / Acentuação", item.pronunciation);
    push("Divisão silábica", item.syllabicDivision);
    pushGrammar();
    push("1.ª definição", item.firstDefinition);
    push("2.ª definição", item.secondDefinition);
    push("3.ª definição", item.thirdDefinition);
    push("Exemplo de uso", item.usageExample, true);
    push("Etimologia", item.etymology);
    push("Datação", item.datingYear);
    push("Estrutura gramatical", item.grammaticalStructure);
  } else if (module === "toponyms") {
    push("Variação gráfica", item.graphicVariation);
    push("Província", provinceLabel(item.province));
    push("Município", municipalityLabel(item.province, item.municipality));
    push("Significado", item.meaning);
    push("Proveniência", item.toponymProvenance);
    push("História", item.toponymHistory);
  } else if (module === "anthroponyms") {
    push("Género", genderLabel(item.gender));
    push("Apelido / Linhagem", item.surname);
    push("Etimologia", item.etymology);
    push("Significado", item.meaning);
    push("Figura histórica", item.historicalFigure);
    push("Domínio histórico", item.historicalFigureDomain);
    push("Biografia", item.biography);
  } else if (module === "foreignisms") {
    push("Língua de origem", item.originalLanguage || item.origin);
    push("País de origem", item.originCountry);
    push("Equivalente em português", item.portugueseEquivalent);
    push("Definição", item.definition);
    push("Significado", item.meaning);
    push("Contexto", item.context, true);
  } else if (module === "volna") {
    push("Língua nacional", item.language);
    pushGrammar();
    push("Definição", item.definition);
    push("Exemplo de uso", item.usageExample, true);
    push("Notas", item.notes);
  }

  return fields;
}

/** Conteúdo do registo que quem revê precisa de ler antes de decidir. */
export function ReviewFields({
  module,
  item,
}: {
  module: SupervisionModule;
  item: Record<string, any>;
}) {
  const fields = getReviewFields(module, item);

  if (fields.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Este registo ainda não tem campos descritivos preenchidos.
      </p>
    );
  }

  return (
    <dl className="space-y-4">
      {fields.map((field) => (
        <div key={field.label} className="space-y-1">
          <dt className="text-xs font-semibold text-muted-foreground">
            {field.label}
          </dt>
          <dd
            className={
              field.quote
                ? "rounded-md border-l-4 border-blue-600 bg-blue-50/90 px-3 py-2 text-sm italic text-blue-950 dark:bg-blue-950/40 dark:text-blue-100"
                : "text-sm leading-relaxed text-foreground"
            }
          >
            {field.quote ? `«${field.value}»` : field.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
