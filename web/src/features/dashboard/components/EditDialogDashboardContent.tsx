/* eslint-disable @typescript-eslint/no-deprecated -- Legacy UI usage retained during migration to design-system components. */
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { api } from "@/src/utils/api";
import {
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogBody,
} from "@/src/components/ui/dialog";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { Label } from "@/src/components/ui/label";
import { Textarea } from "@/src/components/ui/textarea";
import { showErrorToast } from "@/src/features/notifications/showErrorToast";
import { classifyTrpcToastError } from "@/src/utils/trpcErrorClassification";

interface EditDialogDashboardContentProps {
  closeDialog: () => void;
  projectId: string;
  dashboardId: string;
  initialName: string;
  initialDescription: string;
}

export function EditDialogDashboardContent({
  closeDialog,
  projectId,
  dashboardId,
  initialName,
  initialDescription,
}: EditDialogDashboardContentProps) {
  const { t } = useTranslation("dashboards");
  const [name, setName] = useState(initialName);
  const [description, setDescription] = useState(initialDescription);
  const utils = api.useUtils();

  const updateDashboard = api.dashboard.updateDashboardMetadata.useMutation({
    onSuccess: () => {
      utils.dashboard.invalidate();
      closeDialog();
    },
    onError: (e) => {
      showErrorToast(
        t("edit.updateFailed", { defaultValue: "Failed to update dashboard" }),
        e.message,
        classifyTrpcToastError(e, "dashboard.update"),
      );
    },
  });

  const handleSave = () => {
    if (!name.trim()) {
      showErrorToast(
        t("validationError", { defaultValue: "Validation error" }),
        t("dashboardNameRequired", {
          defaultValue: "Dashboard name is required",
        }),
        {
          operation: "dashboard.update",
          errorOrigin: "frontend",
          errorCategory: "user_input",
        },
      );
      return;
    }

    updateDashboard.mutate({
      projectId,
      dashboardId,
      name: name.trim(),
      description: description.trim(),
    });
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>
          {t("edit.title", { defaultValue: "Edit Dashboard" })}
        </DialogTitle>
      </DialogHeader>
      <DialogBody>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="name">
              {t("edit.name", { defaultValue: "Name" })}
            </Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("edit.namePlaceholder", {
                defaultValue: "Dashboard name",
              })}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="description">
              {t("edit.description", { defaultValue: "Description" })}
            </Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t("edit.descriptionPlaceholder", {
                defaultValue: "Dashboard description",
              })}
              rows={3}
            />
          </div>
        </div>
      </DialogBody>
      <DialogFooter>
        <div className="flex gap-2">
          <Button onClick={closeDialog} variant="outline" type="button">
            {t("edit.cancel", { defaultValue: "Cancel" })}
          </Button>
          <Button
            onClick={handleSave}
            type="button"
            loading={updateDashboard.isPending}
          >
            {t("edit.save", { defaultValue: "Save Changes" })}
          </Button>
        </div>
      </DialogFooter>
    </>
  );
}
