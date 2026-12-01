import React from "react";
import {
  FlexWidget,
  TextWidget,
} from "react-native-android-widget";
import {
  translateForLocale,
  type SupportedLocale,
} from "@/infrastructure/localization";
import {
  QUICK_EXPENSE_DEEP_LINK,
  QUICK_INCOME_DEEP_LINK,
  QUICK_TRANSFER_DEEP_LINK,
  WIDGET_THEME,
} from "../constants/widget.constants";

interface TripleActionWidgetProps {
  locale?: SupportedLocale;
}

export function TripleActionWidget({ locale }: TripleActionWidgetProps = {}) {
  const a11yLabel = translateForLocale(locale, "widgets.tripleActionA11y");
  const expenseLabel = translateForLocale(locale, "widgets.expense");
  const incomeLabel = translateForLocale(locale, "widgets.income");
  const transferLabel = translateForLocale(locale, "widgets.transfer");
  const expenseA11y = translateForLocale(locale, "widgets.recordExpenseA11y");
  const incomeA11y = translateForLocale(locale, "widgets.recordIncomeA11y");
  const transferA11y = translateForLocale(locale, "widgets.recordTransferA11y");

  return (
    <FlexWidget
      style={{
        height: "match_parent",
        width: "match_parent",
        backgroundColor: WIDGET_THEME.background,
        borderRadius: 20,
        borderColor: WIDGET_THEME.border,
        borderWidth: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        padding: 6,
      }}
      accessibilityLabel={a11yLabel}
    >
      {/* Expense Action Button */}
      <FlexWidget
        style={{
          flex: 1,
          height: "match_parent",
          backgroundColor: WIDGET_THEME.surface,
          borderRadius: 14,
          borderColor: WIDGET_THEME.border,
          borderWidth: 1,
          marginRight: 3,
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          paddingVertical: 4,
          paddingHorizontal: 2,
        }}
        clickAction="OPEN_URI"
        clickActionData={{ uri: QUICK_EXPENSE_DEEP_LINK }}
        accessibilityLabel={expenseA11y}
      >
        <FlexWidget
          style={{
            width: 22,
            height: 22,
            borderRadius: 11,
            backgroundColor: WIDGET_THEME.expenseAccent,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <TextWidget
            text="−"
            style={{
              fontSize: 14,
              fontWeight: "bold",
              color: "#FFFFFF",
            }}
          />
        </FlexWidget>

        <TextWidget
          maxLines={1}
          text={expenseLabel}
          style={{
            fontSize: 10,
            fontWeight: "bold",
            color: "#FFFFFF",
            marginTop: 4,
            adjustsFontSizeToFit: true,
          }}
        />
      </FlexWidget>

      {/* Income Action Button */}
      <FlexWidget
        style={{
          flex: 1,
          height: "match_parent",
          backgroundColor: WIDGET_THEME.surface,
          borderRadius: 14,
          borderColor: WIDGET_THEME.border,
          borderWidth: 1,
          marginHorizontal: 2,
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          paddingVertical: 4,
          paddingHorizontal: 2,
        }}
        clickAction="OPEN_URI"
        clickActionData={{ uri: QUICK_INCOME_DEEP_LINK }}
        accessibilityLabel={incomeA11y}
      >
        <FlexWidget
          style={{
            width: 22,
            height: 22,
            borderRadius: 11,
            backgroundColor: WIDGET_THEME.incomeAccent,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <TextWidget
            text="+"
            style={{
              fontSize: 14,
              fontWeight: "bold",
              color: "#FFFFFF",
            }}
          />
        </FlexWidget>

        <TextWidget
          maxLines={1}
          text={incomeLabel}
          style={{
            fontSize: 10,
            fontWeight: "bold",
            color: "#FFFFFF",
            marginTop: 4,
            adjustsFontSizeToFit: true,
          }}
        />
      </FlexWidget>

      {/* Transfer Action Button */}
      <FlexWidget
        style={{
          flex: 1,
          height: "match_parent",
          backgroundColor: WIDGET_THEME.surface,
          borderRadius: 14,
          borderColor: WIDGET_THEME.border,
          borderWidth: 1,
          marginLeft: 3,
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          paddingVertical: 4,
          paddingHorizontal: 2,
        }}
        clickAction="OPEN_URI"
        clickActionData={{ uri: QUICK_TRANSFER_DEEP_LINK }}
        accessibilityLabel={transferA11y}
      >
        <FlexWidget
          style={{
            width: 22,
            height: 22,
            borderRadius: 11,
            backgroundColor: WIDGET_THEME.transferAccent,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <TextWidget
            text="⇄"
            style={{
              fontSize: 14,
              fontWeight: "bold",
              color: "#FFFFFF",
            }}
          />
        </FlexWidget>

        <TextWidget
          maxLines={1}
          text={transferLabel}
          style={{
            fontSize: 10,
            fontWeight: "bold",
            color: "#FFFFFF",
            marginTop: 4,
            adjustsFontSizeToFit: true,
          }}
        />
      </FlexWidget>
    </FlexWidget>
  );
}
