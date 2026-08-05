// Plantillas de email en HTML con estilos inline (los clientes de correo no
// soportan Tailwind/CSS externo). Colores tomados de los tokens de marca de
// la landing (lavanda/malva, crema, texto ciruela).

function baseLayout(title: string, bodyHtml: string) {
  return `
  <div style="background-color:#faf6f2;padding:32px 16px;font-family:Arial,Helvetica,sans-serif;">
    <div style="max-width:480px;margin:0 auto;background-color:#fffdfb;border-radius:16px;overflow:hidden;border:1px solid #e3d9e2;">
      <div style="background-color:#6f5476;padding:24px 32px;">
        <p style="margin:0;color:#fffdfb;font-size:20px;font-weight:600;">Mady Pilates</p>
      </div>
      <div style="padding:32px;color:#2b2230;">
        <h1 style="margin:0 0 16px;font-size:20px;color:#2b2230;">${title}</h1>
        ${bodyHtml}
      </div>
      <div style="padding:16px 32px;border-top:1px solid #e3d9e2;color:#6b5d6e;font-size:12px;">
        Mady Pilates · Centro de estudio de Pilates Reformer
      </div>
    </div>
  </div>`;
}

function detailRow(label: string, value: string) {
  return `<p style="margin:4px 0;font-size:14px;color:#6b5d6e;"><strong style="color:#2b2230;">${label}:</strong> ${value}</p>`;
}

export function bookingConfirmedEmail(params: {
  studentName: string;
  disciplineName: string;
  teacherName: string;
  dateLabel: string;
  timeLabel: string;
}) {
  return baseLayout(
    "¡Tu clase está confirmada!",
    `
    <p style="font-size:14px;">Hola ${params.studentName}, confirmamos tu reserva:</p>
    ${detailRow("Disciplina", params.disciplineName)}
    ${detailRow("Profesora", params.teacherName)}
    ${detailRow("Fecha", params.dateLabel)}
    ${detailRow("Horario", params.timeLabel)}
    <p style="font-size:14px;margin-top:16px;">Podés ver o gestionar tu reserva desde tu cuenta en cualquier momento.</p>
  `
  );
}

export function bookingCancelledEmail(params: {
  studentName: string;
  disciplineName: string;
  dateLabel: string;
  timeLabel: string;
}) {
  return baseLayout(
    "Reserva cancelada",
    `
    <p style="font-size:14px;">Hola ${params.studentName}, tu reserva fue cancelada:</p>
    ${detailRow("Disciplina", params.disciplineName)}
    ${detailRow("Fecha", params.dateLabel)}
    ${detailRow("Horario", params.timeLabel)}
    <p style="font-size:14px;margin-top:16px;">Si fue un error, podés reservar otra clase desde la web.</p>
  `
  );
}

export function bookingRescheduledEmail(params: {
  studentName: string;
  disciplineName: string;
  dateLabel: string;
  timeLabel: string;
}) {
  return baseLayout(
    "Reserva reprogramada",
    `
    <p style="font-size:14px;">Hola ${params.studentName}, tu nueva clase quedó así:</p>
    ${detailRow("Disciplina", params.disciplineName)}
    ${detailRow("Nueva fecha", params.dateLabel)}
    ${detailRow("Horario", params.timeLabel)}
  `
  );
}

export function classReminderEmail(params: {
  studentName: string;
  disciplineName: string;
  dateLabel: string;
  timeLabel: string;
  hoursBefore: number;
}) {
  return baseLayout(
    `Tu clase es en ${params.hoursBefore === 24 ? "1 día" : `${params.hoursBefore} horas`}`,
    `
    <p style="font-size:14px;">Hola ${params.studentName}, te recordamos tu clase:</p>
    ${detailRow("Disciplina", params.disciplineName)}
    ${detailRow("Fecha", params.dateLabel)}
    ${detailRow("Horario", params.timeLabel)}
  `
  );
}

export function waitlistOfferEmail(params: {
  studentName: string;
  disciplineName: string;
  dateLabel: string;
  timeLabel: string;
  expiresLabel: string;
}) {
  return baseLayout(
    "¡Se liberó un lugar!",
    `
    <p style="font-size:14px;">Hola ${params.studentName}, se liberó un cupo en la clase de tu lista de espera:</p>
    ${detailRow("Disciplina", params.disciplineName)}
    ${detailRow("Fecha", params.dateLabel)}
    ${detailRow("Horario", params.timeLabel)}
    <p style="font-size:14px;margin-top:16px;color:#b3564f;"><strong>Confirmá antes de ${params.expiresLabel} o se lo ofrecemos a la siguiente persona.</strong></p>
  `
  );
}

export function membershipExpiringEmail(params: {
  studentName: string;
  planName: string;
  expiresLabel: string;
}) {
  return baseLayout(
    "Tu plan está por vencer",
    `
    <p style="font-size:14px;">Hola ${params.studentName}, tu plan "${params.planName}" vence el ${params.expiresLabel}.</p>
    <p style="font-size:14px;margin-top:16px;">Escribinos por WhatsApp para renovarlo y no perder tu lugar.</p>
  `
  );
}

export function studioNewBookingEmail(params: {
  studentName: string;
  studentPhone: string;
  disciplineName: string;
  dateLabel: string;
  timeLabel: string;
  notes?: string;
}) {
  return baseLayout(
    "Nueva reserva",
    `
    ${detailRow("Alumna", params.studentName)}
    ${detailRow("Teléfono", params.studentPhone || "-")}
    ${detailRow("Disciplina", params.disciplineName)}
    ${detailRow("Fecha", params.dateLabel)}
    ${detailRow("Horario", params.timeLabel)}
    ${params.notes ? detailRow("Observaciones", params.notes) : ""}
  `
  );
}

export function teacherNewBookingEmail(params: {
  teacherName: string;
  studentName: string;
  studentPhone: string;
  disciplineName: string;
  dateLabel: string;
  timeLabel: string;
  notes?: string;
}) {
  return baseLayout(
    "Nueva reserva en tu clase",
    `
    <p style="font-size:14px;">Hola ${params.teacherName}, tenés una nueva alumna anotada:</p>
    ${detailRow("Alumna", params.studentName)}
    ${detailRow("Teléfono", params.studentPhone || "-")}
    ${detailRow("Disciplina", params.disciplineName)}
    ${detailRow("Fecha", params.dateLabel)}
    ${detailRow("Horario", params.timeLabel)}
    ${params.notes ? detailRow("Observaciones", params.notes) : ""}
  `
  );
}

export function teacherBookingCancelledEmail(params: {
  teacherName: string;
  studentName: string;
  disciplineName: string;
  dateLabel: string;
  timeLabel: string;
  reason: "cancelled" | "rescheduled";
}) {
  const reasonText =
    params.reason === "cancelled"
      ? "canceló su lugar en tu clase"
      : "se reprogramó para otro horario y ya no viene a esta clase";

  return baseLayout(
    "Se liberó un lugar en tu clase",
    `
    <p style="font-size:14px;">Hola ${params.teacherName}, ${params.studentName} ${reasonText}:</p>
    ${detailRow("Disciplina", params.disciplineName)}
    ${detailRow("Fecha", params.dateLabel)}
    ${detailRow("Horario", params.timeLabel)}
  `
  );
}
