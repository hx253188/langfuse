import { useTranslation } from "react-i18next";
import { Button } from "@/src/components/design-system/Button/Button";

export function SessionFiltersBanner({
  onEdit,
  onClear,
  onSave,
  message,
}: {
  onEdit: () => void;
  onClear?: () => void;
  onSave?: () => void;
  message: string;
}) {
  const { t } = useTranslation("sessions");
  return (
    <div
      role="status"
      className="bg-muted/40 text-muted-foreground flex shrink-0 flex-wrap items-center gap-2 border-b py-1 pr-2 pl-4 text-sm"
    >
      <span className="min-w-56 flex-1">{message}</span>
      <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
        <Button
          variant="ghost"
          size="sm"
          text={t("filters.editFilters", { defaultValue: "Edit filters" })}
          onClick={onEdit}
        />
        {onClear && (
          <Button
            variant="ghost"
            size="sm"
            text={t("filters.clearFilters", {
              defaultValue: "Clear filters",
            })}
            onClick={onClear}
          />
        )}
        {onSave && (
          <Button
            variant="ghost"
            size="sm"
            text={t("filters.saveView", { defaultValue: "Save view" })}
            onClick={onSave}
          />
        )}
      </div>
    </div>
  );
}
