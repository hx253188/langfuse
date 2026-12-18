import { useGatewayTranslation } from "@/src/features/ai-gateway/hooks/useGatewayTranslation";

import {
  ConnectionSelect,
  type ConnectionSelectProps,
} from "@/src/features/ai-gateway/components/ConnectionSelect/ConnectionSelect";

export type ConnectionFilterProps = Pick<
  ConnectionSelectProps,
  "connections" | "value" | "onChange"
>;

export function ConnectionFilter(props: ConnectionFilterProps) {
  const { t } = useGatewayTranslation();
  return (
    <div className="w-56 max-w-full shrink-0">
      <ConnectionSelect
        {...props}
        aria-label={t("connection", { defaultValue: "Connection" })}
        placeholder={t("selectConnection", {
          defaultValue: "Select a connection",
        })}
      />
    </div>
  );
}
