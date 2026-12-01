import type { ImportCatalog, ImportField, ImportOptions } from "../types/import.types";
import {
  parseImportAmount,
  parseImportBillingDay,
  parseImportCreditLimit,
  parseImportDate,
} from "./csv";
import type { TranslationKey } from "@/infrastructure/localization/translations/en";

export interface ColumnSampleValidationResult {
  warningKey: TranslationKey;
  warningParams?: Record<string, string | number>;
  suggestedFormat?: "ymd" | "dmy" | "mdy";
  suggestedDecimal?: "." | ",";
}

const DATE_LIKE_REGEX = /^\d{1,4}[-/.]\d{1,2}[-/.]\d{1,4}/;
const NUMBER_LIKE_REGEX = /^[+-]?[\$€£¥₱₹]?\s*\d+(?:[.,]\d+)*\s*[\$€£¥₱₹]?$/;

/**
 * Validates the first row sample of a mapped CSV column against the authoritative
 * import parsers. Returns null if the sample is accepted by the parser, or a
 * warning result describing the mismatch.
 */
export function validateColumnSample(
  field: ImportField,
  sample: string,
  options: ImportOptions,
  catalog?: ImportCatalog | null,
  sampleCurrency?: string,
): ColumnSampleValidationResult | null {
  const trimmed = sample.trim();
  if (!trimmed) return null;

  if (field === "date" || field === "balanceDate") {
    try {
      parseImportDate(trimmed, options.dateFormat);
      return null;
    } catch {
      // Find whether it parses with another supported date format
      const inferred = (["ymd", "dmy", "mdy"] as const).find((format) => {
        try {
          parseImportDate(trimmed, format);
          return true;
        } catch {
          return false;
        }
      });

      const formatLabel = options.dateFormat === "ymd" ? "YYYY-MM-DD" : options.dateFormat === "dmy" ? "DD/MM/YYYY" : "MM/DD/YYYY";

      return {
        warningKey: "dataImport.wizard.formatMismatchDate",
        warningParams: { format: formatLabel, value: trimmed.slice(0, 50) },
        suggestedFormat: inferred,
      };
    }
  }

  if (
    field === "amount" ||
    field === "debit" ||
    field === "credit" ||
    field === "creditLimit" ||
    field === "openingBalance"
  ) {
    if ((field === "debit" || field === "credit") && trimmed.startsWith("-")) {
      return {
        warningKey: "dataImport.wizard.formatMismatchDebitCredit",
        warningParams: { value: trimmed.slice(0, 50) },
      };
    }
    if (field === "creditLimit" && trimmed.startsWith("-")) {
      return {
        warningKey: "dataImport.wizard.formatMismatchCreditLimit",
        warningParams: { value: trimmed.slice(0, 50) },
      };
    }

    const normalizedSampleCurrency = sampleCurrency?.trim().toUpperCase();
    const currency =
      (normalizedSampleCurrency && /^[A-Z]{3}$/.test(normalizedSampleCurrency)
        ? normalizedSampleCurrency
        : undefined) ?? (options.defaultCurrency || "PHP");

    const parseNumeric = (decimal: "." | ","): number =>
      field === "creditLimit"
        ? parseImportCreditLimit(trimmed, currency, decimal)
        : parseImportAmount(trimmed, currency, decimal);

    try {
      const parsed = parseNumeric(options.decimal);
      if (field === "amount" && parsed === 0) {
        return {
          warningKey: "dataImport.wizard.formatMismatchAmount",
          warningParams: { value: trimmed.slice(0, 50) },
        };
      }
      return null;
    } catch {
      const opposite: "." | "," = options.decimal === "." ? "," : ".";
      try {
        const oppositeParsed = parseNumeric(opposite);
        if (field !== "amount" || oppositeParsed !== 0) {
          return {
            warningKey: "dataImport.wizard.formatMismatchDecimal",
            warningParams: { char: opposite },
            suggestedDecimal: opposite,
          };
        }
      } catch {
        // Neither decimal format parses cleanly under the strict parser.
      }
    }

    return {
      warningKey:
        field === "creditLimit"
          ? "dataImport.wizard.formatMismatchCreditLimit"
          : "dataImport.wizard.formatMismatchAmount",
      warningParams: { value: trimmed.slice(0, 50) },
    };
  }

  if (field === "statementDay" || field === "paymentDueDay") {
    try {
      parseImportBillingDay(trimmed);
      return null;
    } catch {
      return {
        warningKey: "dataImport.wizard.formatMismatchBillingDay",
        warningParams: { value: trimmed.slice(0, 50) },
      };
    }
  }

  if (field === "time") {
    try {
      parseImportDate("2026-01-01", "ymd", trimmed);
      return null;
    } catch {
      return {
        warningKey: "dataImport.wizard.formatMismatchTime",
        warningParams: { value: trimmed.slice(0, 50) },
      };
    }
  }

  if (field === "currency") {
    const code = trimmed.toUpperCase();
    if (catalog?.currencies && catalog.currencies.length > 0) {
      if (catalog.currencies.includes(code)) return null;
      if (/^[A-Z]{3}$/.test(code)) {
        return {
          warningKey: "dataImport.wizard.formatMismatchCurrencyInactive",
          warningParams: { value: code },
        };
      }
      return {
        warningKey: "dataImport.wizard.formatMismatchCurrency",
        warningParams: { value: trimmed.slice(0, 50) },
      };
    }
    if (/^[A-Z]{3}$/.test(code)) return null;
    return {
      warningKey: "dataImport.wizard.formatMismatchCurrency",
      warningParams: { value: trimmed.slice(0, 50) },
    };
  }

  if (field === "type") {
    if (NUMBER_LIKE_REGEX.test(trimmed) || DATE_LIKE_REGEX.test(trimmed)) {
      return {
        warningKey: "dataImport.wizard.formatMismatchType",
        warningParams: { value: trimmed.slice(0, 50) },
      };
    }
    return null;
  }

  if (field === "account" || field === "toAccount") {
    if (NUMBER_LIKE_REGEX.test(trimmed) || DATE_LIKE_REGEX.test(trimmed)) {
      return {
        warningKey: "dataImport.wizard.formatMismatchAccount",
        warningParams: { value: trimmed.slice(0, 50) },
      };
    }
    return null;
  }

  if (field === "category" || field === "subcategory") {
    if (NUMBER_LIKE_REGEX.test(trimmed) || DATE_LIKE_REGEX.test(trimmed)) {
      return {
        warningKey: "dataImport.wizard.formatMismatchCategory",
        warningParams: { value: trimmed.slice(0, 50) },
      };
    }
    return null;
  }

  return null;
}

