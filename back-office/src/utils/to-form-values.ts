/**
 * Prepara um registo guardado para o formulário de edição. A API devolve `null`
 * nos campos vazios e os schemas só aceitam o campo em falta: sem isto, a
 * validação recusa guardar qualquer registo com um campo opcional vazio.
 */
export function toFormValues<T extends object>(record: T): T {
  return Object.fromEntries(
    Object.entries(record).filter(([, value]) => value !== null),
  ) as T;
}

/** Campo numérico opcional: vazio fica por preencher, em vez de `NaN`, que a validação recusa. */
export function toOptionalNumber(value: unknown): number | undefined {
  return value === "" || value === null || value === undefined
    ? undefined
    : Number(value);
}
