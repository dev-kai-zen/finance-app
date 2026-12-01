import React from "react";
import { FlexWidget, TextWidget } from "react-native-android-widget";
import { WIDGET_THEME } from "../constants/widget.constants";

interface UnavailableWidgetProps {
  title: string;
  deepLink: string;
}

/**
 * Android home screen fallback card rendered for Pro data widgets when live
 * financial reads fail and no valid, fresh cached snapshot is available.
 * Avoids displaying misleading zero balances as observed financial totals.
 */
export function UnavailableWidget({ title, deepLink }: UnavailableWidgetProps) {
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
      accessibilityLabel={`${title}: Data temporarily unavailable. Tap to open app and refresh.`}
    >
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

        <FlexWidget
          style={{
            backgroundColor: "#F59E0B20",
            borderRadius: 8,
            paddingHorizontal: 6,
            paddingVertical: 2,
          }}
        >
          <TextWidget
            text="Unavailable"
            style={{
              fontSize: 10,
              fontWeight: "bold",
              color: "#F59E0B",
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
          text="Data temporarily unavailable"
          style={{
            fontSize: 14,
            fontWeight: "bold",
            color: WIDGET_THEME.textPrimary,
          }}
        />
        <TextWidget
          text="Tap to open app and refresh your latest balances."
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
          text="Tap to refresh"
          style={{
            fontSize: 11,
            fontWeight: "bold",
            color: WIDGET_THEME.textSecondary,
          }}
        />
      </FlexWidget>
    </FlexWidget>
  );
}
