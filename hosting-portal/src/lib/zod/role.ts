// src/lib/zod/role.ts
import { z } from "zod";
export const RoleCreateSchema = z.object({
  name: z.string().min(2).max(50),
  description: z.string().max(200).optional(),
});
export const RoleUpdateSchema = RoleCreateSchema.partial();


