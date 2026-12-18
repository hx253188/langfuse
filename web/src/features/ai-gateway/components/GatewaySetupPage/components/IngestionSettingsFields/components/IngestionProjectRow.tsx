import type { ChangeEvent } from "react";
import { useGatewayTranslation } from "@/src/features/ai-gateway/hooks/useGatewayTranslation";

import { Input } from "@/src/components/design-system/fields/Input/Input";
import { SelectInput } from "@/src/components/design-system/fields/SelectInput/SelectInput";
import type {
  GatewayIngestionSettings,
  GatewayProject,
} from "@/src/features/ai-gateway/components/GatewaySetupPage/types/gatewaySetup";

export type IngestionProjectRowProps = {
  settings: GatewayIngestionSettings;
  projects: GatewayProject[];
  onChange: (settings: GatewayIngestionSettings) => void;
};

/**
 * Reads as one sentence: "Record in a [new] project named [ai-gateway]" or
 * "Record in the [existing] project [langfuse-docs]".
 */
export function IngestionProjectRow({
  settings,
  projects,
  onChange,
}: IngestionProjectRowProps) {
  const { t } = useGatewayTranslation();
  const targetOptions = [
    {
      value: "new" as const,
      label: t("ingestionTargetNew", { defaultValue: "new" }),
    },
    projects.length > 0
      ? {
          value: "existing" as const,
          label: t("ingestionTargetExisting", { defaultValue: "existing" }),
        }
      : {
          value: "existing" as const,
          label: t("ingestionTargetExisting", { defaultValue: "existing" }),
          disabled: true as const,
          disabledReason: t("ingestionNoProjectsYet", {
            defaultValue: "This organization has no projects yet.",
          }),
        },
  ];
  const projectOptions = projects.map((project) => ({
    value: project.id,
    label: project.name,
  }));

  function handleTargetChange(projectTarget: "new" | "existing") {
    onChange({ ...settings, projectTarget });
  }

  function handleNameChange(event: ChangeEvent<HTMLInputElement>) {
    onChange({ ...settings, newProjectName: event.target.value });
  }

  function handleProjectChange(existingProjectId: string) {
    onChange({ ...settings, existingProjectId });
  }

  const isNewProject = settings.projectTarget === "new";

  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <span>
        {isNewProject
          ? t("ingestionRecordInANew", { defaultValue: "Record in a" })
          : t("ingestionRecordInThe", { defaultValue: "Record in the" })}
      </span>
      <div className="w-fit">
        <SelectInput
          aria-label={t("ingestionTargetAria", {
            defaultValue: "New or existing project",
          })}
          placeholder={t("ingestionTargetNew", { defaultValue: "new" })}
          value={settings.projectTarget}
          options={targetOptions}
          onValueChange={handleTargetChange}
        />
      </div>
      <span>
        {isNewProject
          ? t("ingestionProjectNamed", { defaultValue: "project named" })
          : t("ingestionProjectPlain", { defaultValue: "project" })}
      </span>
      {isNewProject ? (
        <div className="ph-no-capture w-fit">
          <Input
            layout="inline"
            aria-label={t("ingestionProjectNameAria", {
              defaultValue: "Project name",
            })}
            value={settings.newProjectName}
            onChange={handleNameChange}
            error={settings.newProjectName.trim().length === 0}
          />
        </div>
      ) : (
        <div className="ph-no-capture w-fit max-w-full min-w-0">
          <SelectInput
            aria-label={t("ingestionProjectAria", {
              defaultValue: "Ingestion project",
            })}
            placeholder={t("ingestionSelectProject", {
              defaultValue: "Select a project",
            })}
            search={{
              placeholder: t("ingestionSearchProjects", {
                defaultValue: "Search projects",
              }),
            }}
            dropdownWidth="wide"
            noCapture
            value={settings.existingProjectId ?? ""}
            options={projectOptions}
            onValueChange={handleProjectChange}
          />
        </div>
      )}
    </div>
  );
}
