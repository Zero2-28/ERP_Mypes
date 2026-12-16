"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { responder } from "@/kipu/motor";
import { db } from "@/lib/db";
import { registrarCobro, registrarVenta } from "@/lib/operaciones";

export type EstadoFormulario = { errores: string[] } | null;

export async function guardarVenta(_previo: EstadoFormulario, form: FormData): Promise<EstadoFormulario> {
  const productos = form.getAll("productoId");
  const cantidades = form.getAll("cantidad");
  const resultado = registrarVenta(db(), {
    clienteId: Number(form.get("clienteId")),
    items: productos.map((id, i) => ({ productoId: Number(id), cantidad: Number(cantidades[i]) })),
    condicion: String(form.get("condicion")),
    vencimiento: String(form.get("vencimiento") ?? ""),
  });
  if (!resultado.ok) return { errores: resultado.errores };

  revalidatePath("/", "layout");
  redirect(`/ventas/${resultado.id}?nueva=1`);
}

export async function guardarCobro(_previo: EstadoFormulario, form: FormData): Promise<EstadoFormulario> {
  const monto = Math.round(Number(form.get("monto")) * 100);
  const resultado = registrarCobro(db(), Number(form.get("ventaId")), monto);
  if (!resultado.ok) return { errores: resultado.errores };

  revalidatePath("/", "layout");
  redirect(`/cuentas-por-cobrar?cobro=${resultado.id}`);
}

export async function preguntarAKipu(pregunta: string) {
  return responder(pregunta);
}
