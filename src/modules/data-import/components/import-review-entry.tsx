import { useState } from "react";
import { Text, View } from "react-native";
import { useAppTheme } from "@/hooks/use-app-theme";
import { useLocalization } from "@/infrastructure/localization";
import type { TranslationKey } from "@/infrastructure/localization/translations/en";
import { FullScreenFormModal } from "@/components/full-screen-form-modal";
import { KeyboardAwareForm } from "@/components/keyboard-aware-form";
import { InfoModal } from "@/components/info-modal";
import { formatCurrency } from "@/utils/currency";
import type { useDataImport } from "../hooks/use-data-import";
import type { AccountMapping, CsvDocument, ImportField, ImportOptions, ImportPreviewRow, ImportTransactionType } from "../types/import.types";
import { normalizeImportName } from "../utils/csv";
import { cellValue, resolveImportType, sourceAccountNames, sourceCategories } from "../utils/import-preview";
import { formatImportDate, importAccountName, importReviewGroup } from "../utils/import-review";
import { prepareImportMappings } from "../utils/prepare-import-mappings";
import { ImportAction, ImportChip, ImportDateField, ImportInput, ImportTypePicker } from "./import-controls";
import { ImportAccountCard, ImportCategoryCard } from "./import-matching-cards";

type ImportState = ReturnType<typeof useDataImport>;
export function ImportReviewEntry({ row, state, wide = false, onUnlockPro }: { row: ImportPreviewRow; state: ImportState; wide?: boolean; onUnlockPro?: () => void }) {
  const { t } = useLocalization(), theme = useAppTheme();
  const [editing, setEditing] = useState(false), [cells, setCells] = useState(row.cells);
  const [accounts, setAccounts] = useState<Record<string, AccountMapping>>({}), [categories, setCategories] = useState<Record<string, string>>({});
  const [defaultAccount, setDefaultAccount] = useState<string | undefined>();
  const [entryType, setEntryType] = useState<string>("");
  const [more, setMore] = useState(false), [repeatHelp, setRepeatHelp] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [applyError, setApplyError] = useState<string | null>(null);
  const baseDraftOptions: ImportOptions = editing ? {
    ...state.options, rowEdits: { ...state.options.rowEdits, [row.number]: cells },
    rowTypes: ["expense", "income", "transfer"].includes(entryType) ? { ...state.options.rowTypes, [row.number]: entryType as ImportTransactionType } : state.options.rowTypes,
    accounts: { ...state.options.accounts, ...accounts }, categories: { ...state.options.categories, ...categories },
    defaultAccount: defaultAccount ?? state.options.defaultAccount,
  } : state.options;
  const draftDoc: CsvDocument | null = editing && state.file
    ? { headers: state.file.document.headers, rows: [{ number: row.number, cells }] }
    : null;
  const needsMapping = Boolean(editing && draftDoc && state.catalog && (
    sourceAccountNames(draftDoc, baseDraftOptions).some((name) => !Object.hasOwn(baseDraftOptions.accounts, normalizeImportName(name))) ||
    sourceCategories(draftDoc, baseDraftOptions).some((cat) => baseDraftOptions.categories[cat.key] === undefined)
  ));
  const draftOptions = needsMapping && draftDoc && state.catalog
    ? prepareImportMappings(draftDoc, baseDraftOptions, state.catalog)
    : baseDraftOptions;
  const draftState = { ...state, options: draftOptions,
    account: (key: string, value: Partial<AccountMapping>) => setAccounts((old) => ({ ...old, [key]: { ...draftOptions.accounts[key], ...value } })),
    category: (key: string, id: string) => setCategories((old) => ({ ...old, [key]: id })),
  };
  const get = (field: ImportField) => cellValue(editing ? cells : row.cells, draftOptions, field);
  const accountName = get("account") || draftOptions.defaultAccount;
  const accountNames = [...new Set([accountName, get("toAccount"), row.transaction?.toAccountKey ? state.accountNames.find((name) => normalizeImportName(name) === row.transaction?.toAccountKey) : ""].filter((name): name is string => !!name))];
  const category = sourceCategories({ headers: state.file?.document.headers ?? [], rows: [{ number: row.number, cells: editing ? cells : row.cells }] }, draftOptions)[0];
  const fields = Object.entries(state.options.columns).filter(([field]) => !["sourceId", "accountType", "openingBalance", "balanceDate", "creditLimit", "statementDay", "paymentDueDay", "type"].includes(field)) as [ImportField, number][];
  const basic = new Set(["date", "name", "amount", "debit", "credit"]);
  const group = importReviewGroup(row), label = row.repeated ? t("dataImport.ui.previouslyImported") : t(`dataImport.ui.${group}`);
  const resolved = resolveImportType(row.cells, state.options, row.number);
  const dirty = cells.some((value, index) => value !== row.cells[index]) || Object.keys(accounts).length > 0 || Object.keys(categories).length > 0 || defaultAccount !== undefined || (editing && entryType !== resolved);
  const textStyle = { color: theme.colors.textPrimary, fontSize: theme.typography.fontSize.sm };
  const edit = () => { setCells(row.cells); setAccounts({}); setCategories({}); setDefaultAccount(undefined); setEntryType(resolved); setMore(false); setApplyError(null); setEditing(true); };
  const apply = async () => {
    if (submitting || state.busy) return;
    setSubmitting(true);
    setApplyError(null);
    const keys = accountNames.map(normalizeImportName);
    try {
      const ok = await state.updateRow(row.number, cells, {
        accounts: Object.fromEntries(keys.filter((key) => draftOptions.accounts[key]).map((key) => [key, draftOptions.accounts[key]])),
        categories: category && draftOptions.categories[category.key] !== undefined ? { [category.key]: draftOptions.categories[category.key] } : {},
        defaultAccount: draftOptions.defaultAccount,
        type: ["expense", "income", "transfer"].includes(entryType) ? entryType as ImportTransactionType : undefined,
      });
      if (ok) {
        setEditing(false);
      } else {
        setApplyError("failed");
      }
    } catch {
      setApplyError("failed");
    } finally {
      setSubmitting(false);
    }
  };
  const field = ([name, index]: [ImportField, number]) => name === "date"
    ? <ImportDateField key={name} label={t("dataImport.fields.date")} value={cells[index] ?? ""} format={state.options.dateFormat} disabled={state.busy} onChange={(value) => setCells((old) => old.map((cell, i) => i === index ? value : cell))} />
    : <ImportInput key={name} label={t(`dataImport.fields.${name}`)} value={cells[index] ?? ""} disabled={state.busy} onChange={(value) => setCells((old) => old.map((cell, i) => i === index ? value : cell))} />;

  const isAccounts = state.options.kind === "accounts";
  const accountKey = normalizeImportName(accountName);
  const plannedAccount = isAccounts ? state.preview?.accounts.find((a) => a.key === accountKey) : undefined;
  const accountType = isAccounts ? state.catalog?.accountTypes.find((t) => t.id === (plannedAccount?.accountTypeId || draftOptions.accounts[accountKey]?.accountTypeId)) : undefined;

  const displayDate = isAccounts
    ? (plannedAccount?.balanceDate ? formatImportDate(plannedAccount.balanceDate, state.options.dateFormat) : (get("balanceDate") || t("dataImport.row", { number: row.number })))
    : (row.transaction ? formatImportDate(row.transaction.date, state.options.dateFormat) : (get("date") || t("dataImport.row", { number: row.number })));

  const displayName = isAccounts
    ? (plannedAccount?.name || get("account") || t("dataImport.row", { number: row.number }))
    : (row.transaction?.name || get("name") || t("dataImport.row", { number: row.number }));

  const displayAccount = importAccountName(accountName, draftOptions, state.catalog ?? undefined);
  const displayAccountCol = isAccounts ? (accountType?.name || displayAccount) : displayAccount;

  const rawAmount = (get("amount") || get("debit") || get("credit")).trim();
  const rawCurrency = row.transaction?.currency || get("currency") || state.options.defaultCurrency || "PHP";
  const displayAmount = isAccounts
    ? (plannedAccount
        ? formatCurrency(plannedAccount.openingBalance, plannedAccount.currency)
        : (get("openingBalance") ? `${rawCurrency} ${get("openingBalance")}`.trim() : ""))
    : (row.transaction
        ? formatCurrency(row.transaction.amount, row.transaction.currency, row.transaction.type === "income" || (row.transaction.type === "expense" && row.transaction.amount > 0))
        : (rawAmount ? `${rawCurrency} ${rawAmount}` : ""));

  return <View style={{ padding: theme.spacing.md, gap: theme.spacing.sm, backgroundColor: theme.colors.surface, borderWidth: 1,
    borderColor: group === "attention" ? theme.colors.danger : theme.colors.border, borderRadius: wide ? 0 : theme.borderRadius.large }}>
    <View style={{ flexDirection: wide ? "row" : "column", gap: theme.spacing.sm, alignItems: wide ? "center" : "stretch" }}>
      <Text style={[textStyle, wide && { flex: 1, minWidth: 0 }]}>{displayDate}</Text>
      <Text numberOfLines={2} style={[textStyle, { fontWeight: "600" }, wide && { flex: 2, minWidth: 0 }]}>{displayName}{row.companion ? ` (+${row.companion})` : ""}</Text>
      <Text style={[textStyle, wide && { flex: 1, minWidth: 0 }]}>{displayAccountCol}</Text>
      <View style={wide ? { flex: 1, minWidth: 0 } : undefined}>
        <Text style={[textStyle, { fontWeight: "600", flexShrink: 1 }]}>{displayAmount}</Text>
        {isAccounts ? (
          <Text style={{ color: theme.colors.textSecondary, flexShrink: 1 }}>
            {t("dataImport.fields.openingBalance")}{plannedAccount?.isArchived ? ` · ${t("dataImport.ui.archived")}` : ""}
          </Text>
        ) : (
          (["expense", "income", "transfer"] as const).map((type) => resolved === type ? <Text key={type} style={{ color: theme.colors.textSecondary, flexShrink: 1 }}>{t(`dataImport.types.${type}`)}</Text> : null)
        )}
      </View>
      <View style={wide ? { flex: 1.3, minWidth: 0 } : undefined}><ImportChip label={label} tone={group} /></View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: theme.spacing.sm, ...(wide ? { flex: 1.4, minWidth: 0 } : {}) }}>
        {row.repeated ? <ImportAction size="small" variant="secondary" label={t("dataImport.ui.details")} onPress={() => setRepeatHelp(true)} /> : <>
          <ImportAction size="small" variant="secondary" label={t("dataImport.wizard.editEntry")} disabled={state.busy} onPress={edit} />
          <ImportAction size="small" variant="secondary" label={t(row.skip ? "dataImport.include" : "dataImport.exclude")} disabled={state.busy} onPress={() => { if (row.skip && resolved === "exclude") edit(); else state.decision(row.number, row.skip ? undefined : "skip"); }} />
          {row.issue === "freeAccountLimit" && !row.skip && onUnlockPro && <ImportAction size="small" label={t("dataImport.wizard.unlockPro")} disabled={state.busy} onPress={onUnlockPro} />}
          {row.duplicate && !row.skip && state.options.kind === "transactions" && <ImportAction size="small" label={t("dataImport.keepDuplicate")} disabled={state.busy} onPress={() => state.decision(row.number, "import")} />}
        </>}
      </View>
    </View>
    <FullScreenFormModal visible={editing} title={t("dataImport.row", { number: row.number })} onClose={() => setEditing(false)}
      headerRight={<View />}
      onSave={apply} saveLabel={t("dataImport.ui.applyCorrections")} saveDisabled={submitting || (state.options.kind === "transactions" && !["expense", "income", "transfer"].includes(entryType))} pending={submitting || state.busy} isDirty={dirty}>
      <KeyboardAwareForm contentContainerStyle={{ padding: theme.spacing.lg, gap: theme.spacing.lg }}>
        <Text style={{ color: theme.colors.textSecondary }}>{t("dataImport.ui.draftOnly")}</Text>
        <ImportChip label={label} tone={group} />
        {(applyError || state.error) && (
          <View style={{ gap: theme.spacing.xs }}>
            <Text style={{ color: theme.colors.danger }}>{"\u2022 "}{t(`dataImport.errors.${applyError || state.error}` as TranslationKey) || t("dataImport.errors.failed")}</Text>
          </View>
        )}
        {row.issue && !row.skip && <View style={{ gap: theme.spacing.xs }}>
          <Text style={{ color: theme.colors.danger }}>{"\u2022 "}{t(`dataImport.errors.${row.issue}`)}</Text>
          <Text style={textStyle}>{"\u2022 "}{t(`dataImport.wizard.issueActions.${row.issue}`)}</Text>
          {row.issue === "freeAccountLimit" && onUnlockPro && (
            <ImportAction size="small" label={t("dataImport.wizard.unlockPro")} disabled={state.busy} onPress={() => { setEditing(false); onUnlockPro(); }} />
          )}
        </View>}
        {state.options.kind === "transactions" && <>
          <Text style={textStyle}>{t("dataImport.fields.type")}</Text>
          <ImportTypePicker value={entryType} disabled={state.busy} onChange={setEntryType} />
          {fields.filter(([name]) => basic.has(name)).map(field)}
        </>}
        {draftOptions.columns.account === undefined && <ImportInput label={t("dataImport.wizard.fallbackAccount")} value={draftOptions.defaultAccount} onChange={setDefaultAccount} disabled={state.busy} />}
        {accountNames.map((name) => <ImportAccountCard key={name} name={name} state={draftState} />)}
        {category && <ImportCategoryCard category={category} state={draftState} />}
        {state.options.kind === "transactions" && <>
          <ImportAction variant="secondary" label={t(more ? "dataImport.wizard.hideOptional" : "dataImport.wizard.showOptional")} disabled={state.busy} onPress={() => setMore(!more)} />
          {more && fields.filter(([name]) => !basic.has(name)).map(field)}
        </>}
        <ImportAction label={t("dataImport.ui.applyCorrections")} disabled={submitting || state.busy || (state.options.kind === "transactions" && !["expense", "income", "transfer"].includes(entryType))} onPress={apply} />
      </KeyboardAwareForm>
    </FullScreenFormModal>
    <InfoModal visible={repeatHelp} title={t("dataImport.ui.previouslyImported")} message={t("dataImport.ui.repeatHelp")} buttonLabel={t("dataImport.closeHelp")} onClose={() => setRepeatHelp(false)} />
  </View>;
}
