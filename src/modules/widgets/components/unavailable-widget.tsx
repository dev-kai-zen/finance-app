import React from "react";
import { FlexWidget, TextWidget } from "react-native-android-widget";
import {
  translateForLocale,
  type SupportedLocale,
} from "@/infrastructure/localization";
import { WIDGET_THEME } from "../constants/widget.constants";

interface UnavailableWidgetProps {
  title: string;
  deepLink: string;
  locale?: SupportedLocale;
}

/**
 * Android home screen fallback card rendered for Pro data widgets when live
 * financial reads fail and no valid, fresh cached snapshot is available.
 * Avoids displaying misleading zero balances as observed financial totals.
 */
export function UnavailableWidget({
  title,
  deepLink,
  locale,
}: UnavailableWidgetProps) {
  const badge = translateForLocale(locale, "widgets.unavailableBadge");
  const headline = translateForLocale(locale, "widgets.unavailableTitle");
  const subtitle = translateForLocale(locale, "widgets.unavailableSubtitle");
  const cta = translateForLocale(locale, "widgets.unavailableCta");
  const a11yLabel = translateForLocale(locale, "widgets.unavailableA11y", {
    title,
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
      clickActionData={{ uri: deepLink }}
      accessibilityLabel={a11yLabel}
    >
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

        <FlexWidget
          style={{
            backgroundColor: "#F59E0B20",
            borderRadius: 8,
            paddingHorizontal: 6,
            paddingVertical: 2,
          }}
        >
          <TextWidget
            maxLines={1}
            text={badge}
            style={{
              fontSize: 10,
              fontWeight: "bold",
              color: "#F59E0B",
              adjustsFontSizeToFit: true,
            }}
          />
        </FlexWidget>
      </FlexWidget>

      <FlexWidget
        style={{
          flexDirection: "column",
          width: "match_parent",
          marginVertical: 6,
        }}
      >
        <TextWidget
          maxLines={1}
          text={headline}
          style={{
            fontSize: 14,
            fontWeight: "bold",
            color: WIDGET_THEME.textPrimary,
            adjustsFontSizeToFit: true,
          }}
        />
        <TextWidget
          maxLines={2}
          truncate="END"
          text={subtitle}
          style={{
            fontSize: 11,
            color: WIDGET_THEME.textSecondary,
            marginTop: 4,
          }}
        />
      </FlexWidget>

      <FlexWidget
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#11231E",
          borderColor: WIDGET_THEME.border,
          borderWidth: 1,
          borderRadius: 12,
          paddingVertical: 6,
          paddingHorizontal: 10,
          width: "match_parent",
        }}
      >
        <TextWidget
          maxLines={1}
          text={cta}
          style={{
            fontSize: 11,
            fontWeight: "bold",
            color: WIDGET_THEME.textSecondary,
            adjustsFontSizeToFit: true,
          }}
        />
      </FlexWidget>
    </FlexWidget>
  );
}
