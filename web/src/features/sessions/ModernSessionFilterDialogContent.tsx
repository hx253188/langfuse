/* eslint-disable @typescript-eslint/no-deprecated -- Legacy UI usage retained during migration to design-system components. */
import { type FilterState } from "@langfuse/shared";
import { type FilterBuilderColumn } from "@/src/components/design-system/ControlledFilterBuilderEditor/ControlledFilterBuilderEditor";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/src/components/ui/button";
import {
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import { FilterBuilderEditor } from "@/src/components/design-system/FilterBuilderEditor/FilterBuilderEditor";
import { ScopedPopoverLayer } from "@/src/context/LayerContext/ScopedPopoverLayer";

export type ModernSessionFilterDialogViewActions =
  | { type: "none" }
  | {
      type: "create";
      onCreate: (filters: FilterState) => void;
    }
  | {
      type: "update";
      viewName: string;
      isUpdating: boolean;
      onCreate: (filters: FilterState) => void;
      onUpdate: (filters: FilterState) => void;
    };

type ModernSessionFilterDialogContentProps = {
  initialFilters: FilterState;
  filterColumns: FilterBuilderColumn[];
  viewActions: ModernSessionFilterDialogViewActions;
  onCancel: () => void;
  onApplyFilters: (filters: FilterState) => void;
};

export function ModernSessionFilterDialogContent({
  initialFilters,
  filterColumns,
  viewActions,
  onCancel,
  onApplyFilters,
}: ModernSessionFilterDialogContentProps) {
  const { t } = useTranslation("sessions");
  const [filters, setFilters] = useState(initialFilters);

  return (
    <DialogContent size="lg">
      <DialogHeader>
        <DialogTitle>
          {t("filters.filterObservationsTitle", {
            defaultValue: "Filter observations",
          })}
        </DialogTitle>
      </DialogHeader>
      <DialogBody className="overflow-y-auto">
        <ScopedPopoverLayer>
          <FilterBuilderEditor
            columns={filterColumns}
            value={filters}
            onChange={setFilters}
          />
        </ScopedPopoverLayer>
      </DialogBody>
      <DialogFooter>
        <Button variant="outline" onClick={onCancel}>
          {t("filters.cancel", { defaultValue: "Cancel" })}
        </Button>
        {viewActions.type !== "none" ? (
          <Button
            variant="outline"
            onClick={() => viewActions.onCreate(filters)}
          >
            {t("filters.saveAsNewView", { defaultValue: "Save as new view" })}
          </Button>
        ) : null}
        {viewActions.type === "update" ? (
          <Button
            variant="outline"
            loading={viewActions.isUpdating}
            onClick={() => viewActions.onUpdate(filters)}
          >
            {t("filters.updateView", {
              defaultValue: 'Update "{{name}}"',
              name: viewActions.viewName,
            })}
          </Button>
        ) : null}
        <Button onClick={() => onApplyFilters(filters)}>
          {t("filters.applyFilters", { defaultValue: "Apply filters" })}
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}
