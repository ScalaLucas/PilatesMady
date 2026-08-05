export type ContactInfo = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  notes: string;
};

export type WizardSelection = {
  disciplineId?: string;
  disciplineName?: string;
  teacherId?: string;
  teacherName?: string;
  locationId?: string;
  locationName?: string;
  date?: string; // yyyy-MM-dd
  occurrenceId?: string;
  occurrenceLabel?: string;
  spotsLeft?: number;
  contact: ContactInfo;
};

export const EMPTY_CONTACT: ContactInfo = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  password: "",
  notes: "",
};

export const STEP_LABELS = [
  "Disciplina",
  "Profesora",
  "Sede",
  "Fecha",
  "Horario",
  "Tus datos",
  "Confirmación",
] as const;
