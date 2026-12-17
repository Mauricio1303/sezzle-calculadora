const operaciones: Record<string, string> = {
  "+": "sumar",
  "−": "restar",
  "×": "multiplicar",
  "÷": "dividir",
};

export async function calcular(val1: number, signo: string, val2: number): Promise<number> {
  const operacion = operaciones[signo];
  if (!operacion || !Number.isFinite(val1) || !Number.isFinite(val2)) {
    throw new Error("Operación inválida");
  }

  const respuesta = await fetch("/calcular", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ val1, val2, operacion }),
    signal: AbortSignal.timeout(8000),
  }).catch(() => {
    throw new Error("Servidor no disponible");
  });

  if (!respuesta.ok) {
    if (respuesta.status === 400) throw new Error((await respuesta.text()).trim());
    throw new Error("Servidor no disponible");
  }

  const datos = await respuesta.json().catch(() => null);
  if (!Number.isFinite(datos?.resultado)) throw new Error("Resultado no válido");
  return datos.resultado;
}
