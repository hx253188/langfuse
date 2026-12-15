import { useGatewayTranslation } from "@/src/features/ai-gateway/hooks/useGatewayTranslation";
import { Pencil, RefreshCw, Trash2 } from "@langfuse/icons";

import { IconButton } from "@/src/components/design-system/IconButton/IconButton";
import { Tooltip } from "@/src/components/design-system/Tooltip/Tooltip";
import type { GatewayConnection } from "@/src/features/ai-gateway/types/gatewayProvider";

export type ManagedProviderCardActionsProps = {
  connection: GatewayConnection;
  isRetrying: boolean;
  onEdit: (connection: GatewayConnection) => void;
  onRetry: (connection: GatewayConnection) => void;
  onDelete: (connection: GatewayConnection) => void;
};

export function ManagedProviderCardActions({
  connection,
  isRetrying,
  onEdit,
  onRetry,
  onDelete,
}: ManagedProviderCardActionsProps) {
  const { t } = useGatewayTranslation();
  const handleEdit = () => onEdit(connection);
  const handleRetry = () => onRetry(connection);
  const handleDelete = () => onDelete(connection);

  return (
    <>
      <Tooltip label={t("refreshModels", { defaultValue: "Refresh models" })}>
        {({ getTriggerProps }) => (
          <IconButton
            {...getTriggerProps()}
            icon={RefreshCw}
            label={t("refreshModelsForConnection", {
              defaultValue: "Refresh models for {{name}}",
              name: connection.name,
            })}
            size="sm"
            disabled={isRetrying}
            onClick={handleRetry}
          />
        )}
      </Tooltip>
      <Tooltip label={t("editConnection", { defaultValue: "Edit connection" })}>
        {({ getTriggerProps }) => (
          <IconButton
            {...getTriggerProps()}
            icon={Pencil}
            label={t("editConnectionName", {
              defaultValue: "Edit {{name}}",
              name: connection.name,
            })}
            size="sm"
            onClick={handleEdit}
          />
        )}
      </Tooltip>
      <Tooltip
        label={t("deleteConnection", { defaultValue: "Delete connection" })}
      >
        {({ getTriggerProps }) => (
          <IconButton
            {...getTriggerProps()}
            icon={Trash2}
            label={t("deleteConnectionName", {
              defaultValue: "Delete {{name}}",
              name: connection.name,
            })}
            size="sm"
            onClick={handleDelete}
          />
        )}
      </Tooltip>
    </>
  );
}
