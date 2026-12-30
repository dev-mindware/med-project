import { gender, grammatical_category } from "@/constants";
import { findMunicipality, findProvince } from "@/constants/toponym";

type Value = string | null | undefined;

const findCategory = (value: Value) =>
  grammatical_category.find((c) => c.value === value || c.label === value);

/** Nomes legíveis dos códigos guardados na base de dados (ex.: "noun" → "Substantivo"). */
export const grammaticalCategoryLabel = (value: Value) =>
  findCategory(value)?.label ?? value;

export const grammaticalSubcategoryLabel = (category: Value, value: Value) =>
  findCategory(category)?.subcategories?.find((s) => s.value === value)
    ?.label ?? value;

export const genderLabel = (value: Value) =>
  gender.find((g) => g.value === value)?.label ?? value;

export const provinceLabel = (value: Value) =>
  (value && findProvince(value)?.label) || value;

export const municipalityLabel = (province: Value, value: Value) =>
  (province && value && findMunicipality(province, value)?.label) || value;
