import { afterEach, expect, it, vi } from "vitest";
import { calcular } from "../src/api";

const enviar = vi.fn();

afterEach(() => {
  vi.unstubAllGlobals();
  enviar.mockReset();
});

it.each([
  ["+", "sumar", 10],
  ["−", "restar", 6],
  ["×", "multiplicar", 16],
  ["÷", "dividir", 4],
] as const)("envía %s como %s", async (signo, operacion, resultado) => {
  vi.stubGlobal("fetch", enviar);
  enviar.mockResolvedValue(Response.json({ resultado }));
  expect(await calcular(8, signo, 2)).toBe(resultado);
  const [ruta, opciones] = enviar.mock.calls[0];
  expect(ruta).toBe("/calcular");
  expect(opciones.method).toBe("POST");
  expect(JSON.parse(opciones.body)).toEqual({ val1: 8, val2: 2, operacion });
});

it("rechaza entradas inválidas antes de enviar la petición", async () => {
  vi.stubGlobal("fetch", enviar);
  await expect(calcular(NaN, "+", 1)).rejects.toThrow("Operación inválida");
  await expect(calcular(1, "?", 2)).rejects.toThrow("Operación inválida");
  await expect(calcular(1, "+", Infinity)).rejects.toThrow("Operación inválida");
  expect(enviar).not.toHaveBeenCalled();
});

it("avisa si falla la conexión o el servidor", async () => {
  vi.stubGlobal("fetch", enviar);
  enviar.mockRejectedValueOnce(new Error()).mockResolvedValueOnce(new Response(null, { status: 500 }));
  await expect(calcular(3, "+", 1)).rejects.toThrow("Servidor no disponible");
  await expect(calcular(3, "+", 1)).rejects.toThrow("Servidor no disponible");
});

it("rechaza respuestas sin un resultado numérico", async () => {
  vi.stubGlobal("fetch", enviar);
  enviar.mockResolvedValueOnce(new Response("sin JSON")).mockResolvedValueOnce(Response.json({ resultado: null }));
  await expect(calcular(1, "+", 2)).rejects.toThrow("Resultado no válido");
  await expect(calcular(1, "+", 2)).rejects.toThrow("Resultado no válido");
});
