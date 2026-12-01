import React from "react";
import {
  FlexWidget,
  TextWidget,
} from "react-native-android-widget";
import { translateForLocale } from "@/infrastructure/localization";
import {
  DASHBOARD_DEEP_LINK,
  WIDGET_THEME,
} from "../constants/widget.constants";
import type { FinancialWidgetSnapshot } from "../types/widget.types";
import { LockedProWidget } from "./locked-pro-widget";
import { UnavailableWidget } from "./unavailable-widget";

interface NetWorthWidgetProps {
  snapshot?: FinancialWidgetSnapshot;
}

export function NetWorthWidget({ snapshot }: NetWorthWidgetProps) {
  const locale = snapshot?.locale;
  const title = translateForLocale(locale, "widgets.netWorthTitle");

  if (!snapshot?.isPro) {
    return (
      <LockedProWidget
        locale={locale}
        title={title}
        subtitle={translateForLocale(locale, "widgets.netWorthLockedSubtitle")}
      />
    );
  }

  if (snapshot.source === "unavailable") {
    return (
      <UnavailableWidget
        locale={locale}
        title={title}
        deepLink={DASHBOARD_DEEP_LINK}
      />
    );
  }

  const isCached = snapshot.source === "cached";
  const isMasked = Boolean(snapshot.isPrivacyMasked);
  const maskValue = (value: string) => (isMasked ? "••••••" : value);
  const netWorth = maskValue(snapshot?.netWorthFormatted ?? "₱0.00");
  const assets = maskValue(snapshot?.totalAssetsFormatted ?? "₱0.00");
  const liabilities = maskValue(snapshot?.totalLiabilitiesFormatted ?? "₱0.00");
  const changePct = snapshot?.netWorthChangePercentage;

  const isPositiveChange = !isMasked && changePct !== null && changePct !== undefined && changePct > 0;
  const isNegativeChange = !isMasked && changePct !== null && changePct !== undefined && changePct < 0;

  const trendText = isMasked
    ? "•••"
    : changePct === null || changePct === undefined
      ? translateForLocale(locale, "widgets.netWorthOverall")
      : isPositiveChange
        ? `▲ +${changePct}%`
        : isNegativeChange
          ? `▼ ${changePct}%`
          : "0.0%";

  const trendColor = isPositiveChange
    ? WIDGET_THEME.incomeAccent
    : isNegativeChange
      ? WIDGET_THEME.expenseAccent
      : WIDGET_THEME.textSecondary;

  const trendBg = isNegativeChange ? "#EF444420" : "#10B98120";
  const cachedBadge = translateForLocale(locale, "widgets.cachedBadge");
  const cachedSuffix = isCached
    ? translateForLocale(locale, "widgets.cachedA11ySuffix")
    : "";
  const assetsLabel = translateForLocale(locale, "widgets.assets");
  const liabilitiesLabel = translateForLocale(locale, "widgets.liabilities");
  const a11yLabel = isMasked
    ? translateForLocale(locale, "widgets.privacyMaskedA11y", {
        title,
        cachedSuffix,
      })
    : translateForLocale(locale, "widgets.netWorthA11y", {
        netWorth,
        assets,
        liabilities,
        cachedSuffix,
      });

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
      clickActionData={{ uri: DASHBOARD_DEEP_LINK }}
      accessibilityLabel={a11yLabel}
    >
      {/* Header: Clean title matching collapsed dashboard card */}
      <FlexWidget
        style={{
          flexDirection: "row",
          alignItems: "center",
          width: "match_parent",
        }}
      >
        <FlexWidget style={{ flex: 1, marginRight: 6 }}>
          <TextWidget
            maxLines={1}
            truncate="END"
            text={title}
            style={{
              fontSize: 14,
              fontWeight: "bold",
              color: WIDGET_THEME.textPrimary,
            }}
          />
        </FlexWidget>

        {isCached ? (
          <TextWidget
            maxLines={1}
            text={cachedBadge}
            style={{
              fontSize: 11,
              fontWeight: "bold",
              color: "#F59E0B",
              adjustsFontSizeToFit: true,
            }}
          />
        ) : null}
      </FlexWidget>

      {/* Summary Row: Net Worth Amount + Trend Pill */}
      <FlexWidget
        style={{
          flexDirection: "row",
          alignItems: "center",
          width: "match_parent",
          marginVertical: 4,
        }}
      >
        <FlexWidget style={{ flex: 1, marginRight: 8 }}>
          <TextWidget
            maxLines={1}
            text={netWorth}
            style={{
              fontSize: 22,
              fontWeight: "bold",
              color: "#FFFFFF",
              adjustsFontSizeToFit: true,
            }}
          />
        </FlexWidget>

        <FlexWidget
          style={{
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: trendBg,
            borderRadius: 12,
            paddingHorizontal: 8,
            paddingVertical: 3,
          }}
        >
          <TextWidget
            maxLines={1}
            text={trendText}
            style={{
              fontSize: 11,
              fontWeight: "bold",
              color: trendColor,
              adjustsFontSizeToFit: true,
            }}
          />
        </FlexWidget>
      </FlexWidget>

      {/* Breakdown Row: Dual side-by-side Assets and Liabilities Cards */}
      <FlexWidget
        style={{
          flexDirection: "row",
          alignItems: "center",
          width: "match_parent",
        }}
      >
        {/* Assets Card */}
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
              maxLines={1}
              truncate="END"
              text={assetsLabel}
              style={{
                fontSize: 11,
                fontWeight: "bold",
                color: WIDGET_THEME.textSecondary,
              }}
            />
          </FlexWidget>
          <TextWidget
            maxLines={1}
            text={assets}
            style={{
              fontSize: 13,
              fontWeight: "bold",
              color: WIDGET_THEME.incomeAccent,
              marginTop: 3,
              adjustsFontSizeToFit: true,
            }}
          />
        </FlexWidget>

        {/* Liabilities Card */}
        <FlexWidget
          style={{
            flex: 1,
            backgroundColor: WIDGET_THEME.background,
            borderRadius: 10,
            borderLeftWidth: 3,
            borderLeftColor: WIDGET_THEME.expenseAccent,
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
                backgroundColor: WIDGET_THEME.expenseAccent,
                marginRight: 5,
              }}
            />
            <TextWidget
              maxLines={1}
              truncate="END"
              text={liabilitiesLabel}
              style={{
                fontSize: 11,
                fontWeight: "bold",
                color: WIDGET_THEME.textSecondary,
              }}
            />
          </FlexWidget>
          <TextWidget
            maxLines={1}
            text={liabilities}
            style={{
              fontSize: 13,
              fontWeight: "bold",
              color: WIDGET_THEME.expenseAccent,
              marginTop: 3,
              adjustsFontSizeToFit: true,
            }}
          />
        </FlexWidget>
      </FlexWidget>
    </FlexWidget>
  );
}
