import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("Ingresá un email válido."),
  password: z.string().min(1, "Ingresá tu contraseña."),
});

export const registerSchema = z.object({
  firstName: z.string().trim().min(1, "Ingresá tu nombre."),
  lastName: z.string().trim().min(1, "Ingresá tu apellido."),
  email: z.email("Ingresá un email válido."),
  phone: z.string().trim().min(6, "Ingresá un teléfono válido.").optional().or(z.literal("")),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres."),
});
