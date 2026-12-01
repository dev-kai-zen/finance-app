import type { DbContext } from "@/infrastructure/database/client";
import { queueDebouncedQuickSync } from "@/infrastructure/sync";

import { AVAILABLE_LEAD_DAYS } from "../constants/reminder-settings.constants";
import { saveReminderSettings } from "../repositories/reminder-settings.repository";
import type { ReminderSettings } from "../types/notification.types";

const TIME_24H_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

const TIME_KEYS: ReadonlyArray<keyof ReminderSettings> = [
  "dailyReminderTime",
  "monthlySummaryReminderTime",
  "creditCardsReminderTime",
  "scheduledTransactionsReminderTime",
];

const LEAD_DAY_KEYS: ReadonlyArray<
  "creditCardsLeadDays" | "scheduledTransactionsLeadDays"
> = ["creditCardsLeadDays", "scheduledTransactionsLeadDays"];

const BOOLEAN_KEYS: ReadonlyArray<keyof ReminderSettings> = [
  "dailyReminderEnabled",
  "monthlySummaryReminderEnabled",
  "creditCardsReminderEnabled",
  "creditLimitAlertsEnabled",
  "scheduledTransactionsReminderEnabled",
  "budgetThresholdAlertsEnabled",
  "savingsGoalAlertsEnabled",
];

const ALLOWED_LEAD_DAY_SET = new Set<number>(AVAILABLE_LEAD_DAYS);

export function validateReminderSettingsPatch(
  updated: Partial<ReminderSettings>,
): Partial<ReminderSettings> {
  const normalized: Partial<ReminderSettings> = {};

  for (const key of BOOLEAN_KEYS) {
    const value = updated[key];
    if (value !== undefined) {
      if (typeof value !== "boolean") {
        throw new Error(`Invalid boolean value for reminder setting "${key}".`);
      }
      (normalized as Record<string, unknown>)[key] = value;
    }
  }

  for (const key of TIME_KEYS) {
    const value = updated[key];
    if (value !== undefined) {
      if (typeof value !== "string" || !TIME_24H_REGEX.test(value)) {
        throw new Error(
          `Invalid time format for reminder setting "${key}". Expected HH:mm (24-hour).`,
        );
      }
      (normalized as Record<string, unknown>)[key] = value;
    }
  }

  for (const key of LEAD_DAY_KEYS) {
    const value = updated[key];
    if (value !== undefined) {
      if (!Array.isArray(value) || value.length === 0) {
        throw new Error(
          `Reminder setting "${key}" must include at least one lead day.`,
        );
      }
      const uniqueDays = new Set<number>();
      for (const day of value) {
        if (
          typeof day !== "number" ||
          !Number.isInteger(day) ||
          !ALLOWED_LEAD_DAY_SET.has(day)
        ) {
          throw new Error(
            `Invalid lead day "${String(day)}" for reminder setting "${key}".`,
          );
        }
        uniqueDays.add(day);
      }
      normalized[key] = Array.from(uniqueDays).sort((a, b) => a - b);
    }
  }

  return normalized;
}

export function persistReminderSettings(
  updated: Partial<ReminderSettings>,
  context?: DbContext,
): Partial<ReminderSettings> {
  const normalized = validateReminderSettingsPatch(updated);
  const keys = Object.keys(normalized);
  if (keys.length === 0) {
    return normalized;
  }
  saveReminderSettings(normalized, context);
  queueDebouncedQuickSync(keys);
  return normalized;
}
