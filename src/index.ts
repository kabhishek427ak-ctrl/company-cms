
import type { Core } from "@strapi/strapi";

type PermissionAction = {
  enabled: boolean;
  policy: string;
};

type ControllerPermissions = Record<string, PermissionAction>;

type PermissionGroup = {
  controllers?: Record<string, ControllerPermissions>;
};

type RolePermissions = Record<string, PermissionGroup>;

const PUBLIC_PERMISSIONS = [
  {
    uid: "api::blog",
    controller: "blog",
    actions: ["find", "findOne"],
  },
  {
    uid: "api::service",
    controller: "service",
    actions: ["find", "findOne"],
  },
  {
    uid: "api::team-member",
    controller: "team-member",
    actions: ["find", "findOne"],
  },
  {
    uid: "api::contact-message",
    controller: "contact-message",
    actions: ["create"],
  },
] as const;

async function configurePublicPermissions(strapi: Core.Strapi) {
  const role = await strapi.db
    .query("plugin::users-permissions.role")
    .findOne({
      where: { type: "public" },
    });

  if (!role) {
    throw new Error("Strapi Public role was not found.");
  }

  const roleService = strapi.service(
    "plugin::users-permissions.role",
  );

  const roleDetails = await roleService.findOne(role.id);

  if (!roleDetails) {
    throw new Error("Could not load Strapi Public role details.");
  }

  const permissions = structuredClone(
    roleDetails.permissions ?? {},
  ) as RolePermissions;

  let hasChanges = false;

  for (const permission of PUBLIC_PERMISSIONS) {
    const group = permissions[permission.uid] ?? {
      controllers: {},
    };

    const controllers = group.controllers ?? {};

    const controller = controllers[permission.controller] ?? {};

    for (const action of permission.actions) {
      const existingAction = controller[action];

      if (!existingAction?.enabled) {
        controller[action] = {
          enabled: true,
          policy: existingAction?.policy ?? "",
        };

        hasChanges = true;
      }
    }

    controllers[permission.controller] = controller;

    permissions[permission.uid] = {
      ...group,
      controllers,
    };
  }

  if (!hasChanges) {
    strapi.log.info(
      "Public API permissions are already configured.",
    );
    return;
  }

  await roleService.updateRole(role.id, {
    permissions,
  });

  strapi.log.info(
    "Public API permissions configured successfully.",
  );
}

export default {
  register() {},

  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    await configurePublicPermissions(strapi);
  },
};
