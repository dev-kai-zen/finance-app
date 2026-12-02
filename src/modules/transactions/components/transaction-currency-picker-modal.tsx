import { useLocalization } from "@/infrastructure/localization";
import { CurrencyPickerModal } from "@/modules/currencies";

export function TransactionCurrencyPickerModal({
  visible,
  selectedCode,
  onClose,
  onSelect,
}: {
  visible: boolean;
  selectedCode: string;
  onClose: () => void;
  onSelect: (code: string) => void;
}) {
  const { t } = useLocalization();

  return (
    <CurrencyPickerModal
      selectedCode={selectedCode}
      subtitle={t("currency.transactionPickerSubtitle")}
      title={t("currency.transactionPickerTitle")}
      visible={visible}
      onClose={onClose}
      onSelect={onSelect}
    />
  );
}
