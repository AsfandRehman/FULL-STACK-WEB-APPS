// src/lib/zod/permission.ts
import { z } from "zod";
export const RolePermsSetSchema = z.object({
  permissionIds: z.array(z.number().int().positive()).min(0),
});
