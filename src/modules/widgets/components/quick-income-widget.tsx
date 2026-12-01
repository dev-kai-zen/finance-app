import React from "react";
import {
  FlexWidget,
  ImageWidget,
  TextWidget,
} from "react-native-android-widget";
import {
  translateForLocale,
  type SupportedLocale,
} from "@/infrastructure/localization";
import {
  QUICK_INCOME_DEEP_LINK,
  WIDGET_THEME,
} from "../constants/widget.constants";

interface QuickIncomeWidgetProps {
  locale?: SupportedLocale;
}

export function QuickIncomeWidget({ locale }: QuickIncomeWidgetProps = {}) {
  const incomeLabel = translateForLocale(locale, "widgets.income");
  const a11yLabel = translateForLocale(locale, "widgets.quickIncomeA11y");

  return (
    <FlexWidget
      style={{
        height: "match_parent",
        width: "match_parent",
        backgroundColor: WIDGET_THEME.background,
        borderRadius: 20,
        paddingHorizontal: 6,
        paddingVertical: 8,
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        borderColor: WIDGET_THEME.border,
        borderWidth: 1,
      }}
      clickAction="OPEN_URI"
      clickActionData={{ uri: QUICK_INCOME_DEEP_LINK }}
      accessibilityLabel={a11yLabel}
    >
      <ImageWidget
        image={require("../../../../assets/kaizen-finance-app-logo.png")}
        imageWidth={40}
        imageHeight={40}
        radius={10}
      />

      <FlexWidget
        style={{
          backgroundColor: WIDGET_THEME.incomeAccent,
          borderRadius: 6,
          paddingHorizontal: 6,
          paddingVertical: 2,
          alignItems: "center",
          justifyContent: "center",
          marginTop: 6,
        }}
      >
        <TextWidget
          maxLines={1}
          text={incomeLabel}
          style={{
            fontSize: 10,
            fontWeight: "bold",
            color: "#FFFFFF",
            adjustsFontSizeToFit: true,
          }}
        />
      </FlexWidget>
    </FlexWidget>
  );
}
