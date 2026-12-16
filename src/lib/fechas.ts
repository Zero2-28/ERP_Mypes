// Fechas en hora de Lima, guardadas como texto "AAAA-MM-DD HH:MM:SS".

const formatoLima = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "America/Lima",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

export function ahoraLima(momento = new Date()): string {
  return formatoLima.format(momento).replace("T", " ");
}

export function hoyLima(): string {
  return ahoraLima().slice(0, 10);
}

// Suma (o resta) días a una fecha "AAAA-MM-DD".
export function sumarDias(dia: string, dias: number): string {
  const d = new Date(`${dia.slice(0, 10)}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}

// Días que van de "desde" a "hasta" (positivo si "hasta" es posterior).
export function diasEntre(desde: string, hasta: string): number {
  const a = Date.parse(`${desde.slice(0, 10)}T00:00:00Z`);
  const b = Date.parse(`${hasta.slice(0, 10)}T00:00:00Z`);
  return Math.round((b - a) / 86_400_000);
}

// "miércoles, 16 de diciembre de 2026"
export function fechaLarga(): string {
  return new Intl.DateTimeFormat("es-PE", { dateStyle: "full", timeZone: "America/Lima" }).format(new Date());
}

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "set", "oct", "nov", "dic"];
const DIAS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];

// "16/12/2026"
export function fechaCorta(fecha: string): string {
  return `${fecha.slice(8, 10)}/${fecha.slice(5, 7)}/${fecha.slice(0, 4)}`;
}

// "16/12/2026 09:35"
export function fechaHora(fecha: string): string {
  return `${fechaCorta(fecha)} ${fecha.slice(11, 16)}`;
}

// "16 dic"
export function diaMes(fecha: string): string {
  return `${Number(fecha.slice(8, 10))} ${MESES[Number(fecha.slice(5, 7)) - 1]}`;
}

// "mié"
export function diaSemana(fecha: string): string {
  return DIAS[new Date(`${fecha.slice(0, 10)}T00:00:00Z`).getUTCDay()];
}
