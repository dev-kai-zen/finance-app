import React from "react";
import {
  FlexWidget,
  TextWidget,
} from "react-native-android-widget";
import { translateForLocale } from "@/infrastructure/localization";
import {
  BUDGETS_DEEP_LINK,
  WIDGET_THEME,
} from "../constants/widget.constants";
import type { FinancialWidgetSnapshot } from "../types/widget.types";
import { LockedProWidget } from "./locked-pro-widget";
import { UnavailableWidget } from "./unavailable-widget";

interface MonthlyBudgetWidgetProps {
  snapshot?: FinancialWidgetSnapshot;
}

export function MonthlyBudgetWidget({ snapshot }: MonthlyBudgetWidgetProps) {
  const locale = snapshot?.locale;
  const title = translateForLocale(locale, "widgets.monthlyBudgetTitle");

  if (!snapshot?.isPro) {
    return (
      <LockedProWidget
        locale={locale}
        title={title}
        subtitle={translateForLocale(
          locale,
          "widgets.monthlyBudgetLockedSubtitle",
        )}
      />
    );
  }

  if (snapshot.source === "unavailable") {
    return (
      <UnavailableWidget
        locale={locale}
        title={title}
        deepLink={BUDGETS_DEEP_LINK}
      />
    );
  }

  const isCached = snapshot.source === "cached";
  const month =
    snapshot?.monthLabel ?? translateForLocale(locale, "widgets.thisMonth");
  const hasActiveBudgets = snapshot?.hasActiveBudgets ?? false;
  const isBudgetExceeded = snapshot?.isBudgetExceeded ?? false;
  const hasExceededCategory = snapshot?.hasExceededCategory ?? false;
  const percentage = snapshot?.budgetPercentage ?? 0;
  const totalBudget = snapshot?.budgetTotalFormatted ?? "₱0.00";
  const totalSpent = snapshot?.budgetSpentFormatted ?? "₱0.00";
  const remaining = snapshot?.budgetRemainingFormatted ?? "₱0.00";

  const isNearLimit = percentage >= 80 && !isBudgetExceeded;

  const statusColor = isBudgetExceeded
    ? WIDGET_THEME.expenseAccent
    : hasExceededCategory || isNearLimit
      ? "#F59E0B"
      : WIDGET_THEME.incomeAccent;

  const statusBg = isBudgetExceeded
    ? "#EF444420"
    : hasExceededCategory || isNearLimit
      ? "#F59E0B20"
      : "#10B98120";

  const statusText = !hasActiveBudgets
    ? translateForLocale(locale, "widgets.budgetSet")
    : isBudgetExceeded
      ? translateForLocale(locale, "widgets.budgetOverPercent", {
          percent: percentage,
        })
      : translateForLocale(locale, "widgets.budgetUsedPercent", {
          percent: percentage,
        });

  const primaryValue = !hasActiveBudgets
    ? translateForLocale(locale, "widgets.budgetNoSet")
    : isBudgetExceeded
      ? translateForLocale(locale, "widgets.budgetOverAmount", {
          amount: remaining,
        })
      : translateForLocale(locale, "widgets.budgetLeftAmount", {
          amount: remaining,
        });

  const primaryColor = isBudgetExceeded ? WIDGET_THEME.expenseAccent : "#FFFFFF";
  const clampedPercent = Math.min(100, Math.max(hasActiveBudgets ? 4 : 0, percentage));
  const cachedBadge = translateForLocale(locale, "widgets.cachedBadge");
  const cachedSuffix = isCached
    ? translateForLocale(locale, "widgets.cachedA11ySuffix")
    : "";
  const budgetLabel = translateForLocale(locale, "widgets.budget");
  const spentLabel = translateForLocale(locale, "widgets.spent");

  return (
    <FlexWidget
      style={{
        height: "match_parent",
        width: "match_parent",
        backgroundColor: WIDGET_THEME.surface,
        borderRadius: 24,
        borderColor: WIDGET_THEME.border,
        borderWidth: 1,
        padding: 14,
        flexDirection: "column",
        justifyContent: "space-between",
      }}
      clickAction="OPEN_URI"
      clickActionData={{ uri: BUDGETS_DEEP_LINK }}
      accessibilityLabel={translateForLocale(
        locale,
        "widgets.monthlyBudgetA11y",
        {
          primaryValue,
          totalBudget,
          totalSpent,
          cachedSuffix,
        },
      )}
    >
      {/* Header: Title and Month label */}
      <FlexWidget
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          width: "match_parent",
        }}
      >
        <TextWidget
          text={title}
          style={{
            fontSize: 14,
            fontWeight: "bold",
            color: WIDGET_THEME.textPrimary,
          }}
        />

        <TextWidget
          text={isCached ? `${month} • ${cachedBadge}` : month}
          style={{
            fontSize: 11,
            fontWeight: "bold",
            color: isCached ? "#F59E0B" : WIDGET_THEME.textSecondary,
          }}
        />
      </FlexWidget>

      {/* Summary Row: Remaining / Status Amount + Health Pill */}
      <FlexWidget
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          width: "match_parent",
          marginTop: 2,
        }}
      >
        <TextWidget
          text={primaryValue}
          style={{
            fontSize: hasActiveBudgets ? 22 : 18,
            fontWeight: "bold",
            color: primaryColor,
          }}
        />

        <FlexWidget
          style={{
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: hasActiveBudgets ? statusBg : "#FFFFFF15",
            borderRadius: 12,
            paddingHorizontal: 8,
            paddingVertical: 3,
          }}
        >
          <TextWidget
            text={statusText}
            style={{
              fontSize: 11,
              fontWeight: "bold",
              color: hasActiveBudgets ? statusColor : WIDGET_THEME.textSecondary,
            }}
          />
        </FlexWidget>
      </FlexWidget>

      {/* Progress Bar Container */}
      <FlexWidget
        style={{
          height: 6,
          width: "match_parent",
          backgroundColor: WIDGET_THEME.background,
          borderRadius: 3,
          marginVertical: 4,
          flexDirection: "row",
        }}
      >
        {clampedPercent > 0 ? (
          <FlexWidget
            style={{
              height: "match_parent",
              flex: clampedPercent,
              backgroundColor: statusColor,
              borderRadius: 3,
            }}
          />
        ) : null}
        {clampedPercent < 100 ? (
          <FlexWidget
            style={{
              height: "match_parent",
              flex: 100 - clampedPercent,
            }}
          />
        ) : null}
      </FlexWidget>

      {/* Breakdown Row: Dual side-by-side Budget and Spent Cards */}
      <FlexWidget
        style={{
          flexDirection: "row",
          alignItems: "center",
          width: "match_parent",
        }}
      >
        {/* Total Budget Card */}
        <FlexWidget
          style={{
            flex: 1,
            backgroundColor: WIDGET_THEME.background,
            borderRadius: 10,
            borderLeftWidth: 3,
            borderLeftColor: WIDGET_THEME.incomeAccent,
            paddingHorizontal: 10,
            paddingVertical: 8,
            marginRight: 4,
            flexDirection: "column",
          }}
        >
          <FlexWidget
            style={{
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            <FlexWidget
              style={{
                width: 6,
                height: 6,
                borderRadius: 3,
                backgroundColor: WIDGET_THEME.incomeAccent,
                marginRight: 5,
              }}
            />
            <TextWidget
              text={budgetLabel}
              style={{
                fontSize: 11,
                fontWeight: "bold",
                color: WIDGET_THEME.textSecondary,
              }}
            />
          </FlexWidget>
          <TextWidget
            text={totalBudget}
            style={{
              fontSize: 13,
              fontWeight: "bold",
              color: WIDGET_THEME.incomeAccent,
              marginTop: 3,
            }}
          />
        </FlexWidget>

        {/* Total Spent Card */}
        <FlexWidget
          style={{
            flex: 1,
            backgroundColor: WIDGET_THEME.background,
            borderRadius: 10,
            borderLeftWidth: 3,
            borderLeftColor: isBudgetExceeded ? WIDGET_THEME.expenseAccent : statusColor,
            paddingHorizontal: 10,
            paddingVertical: 8,
            marginLeft: 4,
            flexDirection: "column",
          }}
        >
          <FlexWidget
            style={{
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            <FlexWidget
              style={{
                width: 6,
                height: 6,
                borderRadius: 3,
                backgroundColor: isBudgetExceeded ? WIDGET_THEME.expenseAccent : statusColor,
                marginRight: 5,
              }}
            />
            <TextWidget
              text={spentLabel}
              style={{
                fontSize: 11,
                fontWeight: "bold",
                color: WIDGET_THEME.textSecondary,
              }}
            />
          </FlexWidget>
          <TextWidget
            text={totalSpent}
            style={{
              fontSize: 13,
              fontWeight: "bold",
              color: isBudgetExceeded ? WIDGET_THEME.expenseAccent : "#FFFFFF",
              marginTop: 3,
            }}
          />
        </FlexWidget>
      </FlexWidget>
    </FlexWidget>
  );
}
