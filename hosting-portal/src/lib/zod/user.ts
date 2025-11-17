// src/lib/zod/user.ts
import { z } from "zod";
export const UserCreateSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  type: z.enum(["ADMIN","EMPLOYEE","CLIENT"]).default("EMPLOYEE"),
  roleIds: z.array(z.number().int().positive()).optional(),
});
export const UserUpdateSchema = z.object({
  name: z.string().min(2).optional(),
  phone: z.string().optional(),
  isActive: z.boolean().optional(),
});
