import { z } from "zod";

export const createTeacherSchema = z.object({
  firstName: z.string().trim().min(1, "Ingresá el nombre."),
  lastName: z.string().trim().min(1, "Ingresá el apellido."),
  email: z.email("Ingresá un email válido."),
  phone: z.string().trim().optional().or(z.literal("")),
  specialties: z.string().trim().optional().or(z.literal("")),
  bio: z.string().trim().optional().or(z.literal("")),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres."),
});

export const updateTeacherSchema = createTeacherSchema.omit({ password: true }).extend({
  password: z.string().min(8).optional().or(z.literal("")),
});

export const classTemplateSchema = z.object({
  disciplineId: z.string().min(1, "Elegí una disciplina."),
  teacherId: z.string().min(1, "Elegí una profesora."),
  locationId: z.string().min(1, "Elegí una sede."),
  dayOfWeek: z.coerce.number().int().min(0).max(6),
  startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Formato de hora inválido."),
  durationMinutes: z.coerce.number().int().min(15).max(240),
  capacity: z.coerce.number().int().min(1).max(50),
});

export const planSchema = z.object({
  name: z.string().trim().min(1, "Ingresá un nombre."),
  description: z.string().trim().optional().or(z.literal("")),
  classesIncluded: z
    .union([z.coerce.number().int().min(1), z.literal("")])
    .optional()
    .transform((v) => (v === "" || v === undefined ? null : v)),
  durationDays: z.coerce.number().int().min(1),
  price: z.coerce.number().min(0),
  featured: z.coerce.boolean().optional(),
});
