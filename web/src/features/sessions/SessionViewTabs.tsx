import { useTranslation } from "react-i18next";
import { Tabs } from "@/src/components/design-system/Tabs/Tabs";
import { TabBar } from "@/src/components/design-system/TabBar/TabBar";
import { Copy, Pin, PinOff, Pencil, Save, Trash2 } from "@langfuse/icons";
import { type RouterOutputs } from "@/src/utils/api";

export function SessionViewTabs({
  value,
  hasUnsavedView,
  isMessagesPinned,
  savedViews,
  onManageViews,
  onUnpin,
  onRemoveUnsaved,
  onSaveUnsaved,
  onEditUnsaved,
  onValueChange,
  onCreate,
  canManageViews,
  onViewAction,
  onSetDefaultPin,
  leadingTab,
}: {
  leadingTab?: React.ComponentProps<typeof TabBar>["tabs"][number];
  value: string;
  hasUnsavedView: boolean;
  isMessagesPinned: boolean;
  savedViews: (Pick<
    RouterOutputs["sessionViews"]["list"][number],
    "id" | "name" | "canEdit"
  > &
    Partial<
      Pick<
        RouterOutputs["sessionViews"]["list"][number],
        "isPinnedByDefaultForProject" | "ownership"
      >
    >)[];
  onManageViews: () => void;
  onUnpin: (id: string) => void;
  onRemoveUnsaved: () => void;
  onSaveUnsaved?: () => void;
  onEditUnsaved: () => void;
  onValueChange: (value: string) => void;
  onCreate: () => void;
  canManageViews: boolean;
  onSetDefaultPin?: (id: string, isPinnedByDefaultForProject: boolean) => void;
  onViewAction: (id: string, action: "edit" | "delete" | "duplicate") => void;
}) {
  const { t } = useTranslation("sessions");
  return (
    <Tabs value={value} onValueChange={onValueChange}>
      <TabBar
        label={t("views.tabLabel", { defaultValue: "Session views" })}
        tabs={[
          ...(leadingTab ? [leadingTab] : []),
          ...(isMessagesPinned
            ? [
                {
                  value: "messages",
                  label: t("views.messages", { defaultValue: "Messages" }),
                  menu: {
                    label: t("views.messagesOptions", {
                      defaultValue: "Messages options",
                    }),
                    items: [
                      {
                        type: "item" as const,
                        id: "unpin",
                        title: t("views.unpin", { defaultValue: "Unpin" }),
                        icon: PinOff,
                        onClick: () => onUnpin("messages"),
                      },
                      ...(canManageViews
                        ? [
                            {
                              type: "item" as const,
                              id: "duplicate",
                              title: t("views.duplicate", {
                                defaultValue: "Duplicate",
                              }),
                              icon: Copy,
                              onClick: () =>
                                onViewAction("messages", "duplicate"),
                            },
                          ]
                        : []),
                    ],
                  },
                },
              ]
            : []),
          ...savedViews.map((view) => ({
            value: view.id,
            label: view.name,
            noCapture: true,
            menu: {
              label: `${view.name} options`,
              items: [
                {
                  type: "item" as const,
                  id: "unpin",
                  title: t("views.unpin", { defaultValue: "Unpin" }),
                  icon: PinOff,
                  onClick: () => onUnpin(view.id),
                },
                ...(onSetDefaultPin &&
                (view.ownership !== "PRIVATE" || view.canEdit)
                  ? [
                      {
                        type: "item" as const,
                        id: "set-default-pin",
                        title: view.isPinnedByDefaultForProject
                          ? t("views.removeDefaultPin", {
                              defaultValue: "Remove default pin",
                            })
                          : t("views.pinByDefault", {
                              defaultValue: "Pin by default",
                            }),
                        icon: view.isPinnedByDefaultForProject ? PinOff : Pin,
                        onClick: () =>
                          onSetDefaultPin(
                            view.id,
                            !view.isPinnedByDefaultForProject,
                          ),
                      },
                    ]
                  : []),
                ...(canManageViews
                  ? [
                      {
                        type: "item" as const,
                        id: "edit",
                        title: t("views.edit", { defaultValue: "Edit" }),
                        disabled: !view.canEdit
                          ? {
                              reason: t("views.noPermissionEdit", {
                                defaultValue:
                                  "You don’t have permission to edit this view.",
                              }),
                            }
                          : undefined,
                        icon: Pencil,
                        onClick: () => onViewAction(view.id, "edit"),
                      },
                      {
                        type: "item" as const,
                        id: "duplicate",
                        title: t("views.duplicate", {
                          defaultValue: "Duplicate",
                        }),
                        icon: Copy,
                        onClick: () => onViewAction(view.id, "duplicate"),
                      },
                      {
                        type: "item" as const,
                        id: "delete",
                        title: t("views.delete", { defaultValue: "Delete" }),
                        disabled: !view.canEdit
                          ? {
                              reason: t("views.noPermissionDelete", {
                                defaultValue:
                                  "You don’t have permission to delete this view.",
                              }),
                            }
                          : undefined,
                        icon: Trash2,
                        variant: "destructive" as const,
                        onClick: () => onViewAction(view.id, "delete"),
                      },
                    ]
                  : []),
              ],
            },
          })),
          ...(hasUnsavedView
            ? [
                {
                  value: "unsaved",
                  label: t("views.unsavedView", {
                    defaultValue: "Unsaved view",
                  }),
                  menu: {
                    label: t("views.unsavedViewOptions", {
                      defaultValue: "Unsaved view options",
                    }),
                    items: [
                      ...(canManageViews && onSaveUnsaved
                        ? [
                            {
                              type: "item" as const,
                              id: "save",
                              title: t("views.save", { defaultValue: "Save" }),
                              icon: Save,
                              onClick: onSaveUnsaved,
                            },
                          ]
                        : []),
                      {
                        type: "item" as const,
                        id: "edit",
                        title: t("views.edit", { defaultValue: "Edit" }),
                        icon: Pencil,
                        onClick: onEditUnsaved,
                      },
                      {
                        type: "item" as const,
                        id: "discard",
                        title: t("views.discard", { defaultValue: "Discard" }),
                        icon: Trash2,
                        variant: "destructive" as const,
                        onClick: onRemoveUnsaved,
                      },
                    ],
                  },
                },
              ]
            : []),
        ]}
        createAction={{
          label: t("views.createCustomView", {
            defaultValue: "Create custom view",
          }),
          onClick: onCreate,
        }}
        manageAction={{
          label: t("views.manageViews", { defaultValue: "Manage views" }),
          onClick: onManageViews,
        }}
      />
    </Tabs>
  );
}
