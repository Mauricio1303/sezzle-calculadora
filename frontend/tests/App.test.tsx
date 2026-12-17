import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import App from "../src/App";

const enviar = vi.fn();

beforeEach(() => {
  vi.stubGlobal("fetch", enviar);
  render(<App />);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  enviar.mockReset();
});

function teclado(...teclas: string[]) {
  for (const key of teclas) fireEvent.keyDown(window, { key });
}

function pulsar(nombre: string) {
  fireEvent.click(screen.getByRole("button", { name: nombre }));
}

it("permite sumar con los botones y empezar una cuenta nueva", async () => {
  enviar.mockResolvedValue(Response.json({ resultado: 11 }));
  for (const tecla of ["8", "Sumar", "3", "Calcular"]) pulsar(tecla);
  await screen.findByText("11", { selector: "output" });
  pulsar("2");
  expect(document.querySelector("output")?.textContent).toBe("2");
});

it("acepta decimales y negativos e ignora el segundo punto", async () => {
  enviar.mockResolvedValue(Response.json({ resultado: -5 }));
  teclado("2", ",", ".", "5", "F9", "*", "2", "Enter");
  await screen.findByText("−5", { selector: "output" });
  expect(JSON.parse(enviar.mock.calls[0][1].body)).toEqual({ val1: -2.5, val2: 2, operacion: "multiplicar" });
});

it("permite corregir una división entre cero", async () => {
  enviar.mockResolvedValueOnce(new Response("no se puede dividir entre cero\n", { status: 400 }));
  enviar.mockResolvedValueOnce(Response.json({ resultado: 4 }));
  teclado("1", "2", "/", "0", "Enter");
  await screen.findByText("no se puede dividir entre cero");
  teclado("3", "Enter");
  await screen.findByText("4", { selector: "output" });
  expect(screen.queryByText("no se puede dividir entre cero")).toBeNull();
});

it("permite borrar, cancelar y limpiar", () => {
  teclado("4", "6", "Backspace", "+", "Backspace");
  expect(document.querySelector("output")?.textContent).toBe("4");
  teclado("Escape");
  expect(document.querySelector("output")?.textContent).toBe("0");
});

it("no envía operaciones incompletas", () => {
  teclado("3", "+", "Enter");
  screen.getByText("Completa la operación");
  teclado("2", "*");
  screen.getByText("Pulsa = para continuar");
  expect(enviar).not.toHaveBeenCalled();
});

it("conserva la precisión del resultado al encadenar operaciones", async () => {
  enviar.mockResolvedValueOnce(Response.json({ resultado: 1 / 3 }));
  enviar.mockResolvedValueOnce(Response.json({ resultado: 1 }));
  teclado("1", "/", "3", "Enter");
  await screen.findByText("0.333333333333", { selector: "output" });
  teclado("*", "3", "Enter");
  await screen.findByText("1", { selector: "output" });
  expect(JSON.parse(enviar.mock.calls[1][1].body).val1).toBe(1 / 3);
});
