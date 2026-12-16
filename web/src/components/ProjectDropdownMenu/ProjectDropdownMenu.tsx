import { useTranslation } from "react-i18next";
import { DropdownMenu } from "@/src/components/design-system/DropdownMenu/DropdownMenu";
import { createProjectRoute } from "@/src/features/setup/setupRoutes";
import { House, PlusIcon, Settings } from "@langfuse/icons";
import { type Session } from "next-auth";
import { type ComponentProps, useMemo } from "react";

type Project = NonNullable<
  Session["user"]
>["organizations"][number]["projects"][number];

type ProjectDropdownMenuProps = {
  children: ComponentProps<typeof DropdownMenu>["children"];
  organizationId: string;
  canCreateProjects: boolean;
  getProjectPath: (projectId: string) => string;
  /** Ticked in the list; its settings get a link under the list. */
  currentProjectId?: string;
} & (
  | { state: "loading" }
  | {
      state: "loaded";
      projects: Project[];
    }
);

export function ProjectDropdownMenu(props: ProjectDropdownMenuProps) {
  const { t } = useTranslation("common");
  const {
    children,
    organizationId,
    canCreateProjects,
    getProjectPath,
    currentProjectId,
  } = props;
  const projects = props.state === "loaded" ? props.projects : null;

  const items = useMemo<ComponentProps<typeof DropdownMenu>["items"]>(
    () => [
      ...(projects
        ? projects.map((project) => ({
            type: "entity" as const,
            id: project.id,
            noCapture: true,
            title: project.name,
            icon: House,
            selected: project.id === currentProjectId,
            href: getProjectPath(project.id),
          }))
        : Array.from({ length: 3 }, (_, index) => ({
            type: "loading" as const,
            id: `loading-${index}`,
          }))),
    ],
    [currentProjectId, getProjectPath, projects],
  );

  const footerItems = useMemo<ComponentProps<typeof DropdownMenu>["items"]>(
    () => [
      ...(currentProjectId
        ? [
            {
              type: "item" as const,
              id: "project-settings",
              title: t("projectSettings", { defaultValue: "Project settings" }),
              icon: Settings,
              href: `/project/${currentProjectId}/settings`,
            },
          ]
        : []),
      ...(canCreateProjects
        ? [
            {
              type: "item" as const,
              id: "new-project",
              title: t("newProject", { defaultValue: "New project" }),
              icon: PlusIcon,
              href: createProjectRoute(organizationId),
            },
          ]
        : []),
    ],
    [canCreateProjects, currentProjectId, organizationId, t],
  );

  return (
    <DropdownMenu
      ariaLabel={t("projects", { defaultValue: "Projects" })}
      items={items}
      footerItems={footerItems}
      width="wide"
      // Caps the list; settings and New stay pinned below it.
      maxHeight="min(28rem, calc(100dvh - 4rem))"
      search={{
        placeholder: t("searchProjects", {
          defaultValue: "Search projects...",
        }),
      }}
      emptyText={t("noProjectFound", { defaultValue: "No project found." })}
    >
      {children}
    </DropdownMenu>
  );
}
