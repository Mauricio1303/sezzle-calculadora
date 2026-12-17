import { useEffect, useRef, useState } from "react";
import { Icon } from "./Graphics";
import { calcular } from "./api";
import "./style.css";

const keys = [
  "AC", "±", "Borrar", "÷",
  "7", "8", "9", "×",
  "4", "5", "6", "−",
  "1", "2", "3", "+",
  "0", ".", "=",
];
const labels: Record<string, string> = {
  AC: "Limpiar", "±": "Cambiar signo", Borrar: "Borrar último dígito",
  "÷": "Dividir", "×": "Multiplicar", "−": "Restar", "+": "Sumar",
  ".": "Punto decimal", "=": "Calcular",
};
const shortcuts: Record<string, string> = {
  "/": "÷", "*": "×", "-": "−", ",": ".", Enter: "=",
  Backspace: "Borrar", Escape: "AC", F9: "±",
};

const operadores = ["+", "−", "×", "÷"];

function claseTecla(tecla: string) {
  if (tecla === "=") return "equals";
  if (tecla === "0") return "zero";
  if (operadores.includes(tecla)) return "operator";
  if (["AC", "±", "Borrar"].includes(tecla)) return "utility";
  return "";
}

function mostrarNumero(valor: string, esResultado: boolean) {
  if (esResultado) {
    const redondeado = Number(valor).toPrecision(12);
    valor = String(Number(redondeado));
  }
  if (valor.startsWith("-")) return "−" + valor.slice(1);
  return valor;
}

export default function App() {
  const [light, setLight] = useState(false);
  const [entrada, setEntrada] = useState("");
  const [primero, setPrimero] = useState("");
  const [signo, setSigno] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [pendiente, setPendiente] = useState(false);
  const [esResultado, setEsResultado] = useState(false);
  const help = useRef<HTMLDialogElement>(null);
  const themeLabel = light ? "Activar tema oscuro" : "Activar tema claro";

  const pantalla = mostrarNumero(entrada, esResultado);
  let tamano = "";
  if (pantalla.length > 11) tamano = "small";
  else if (pantalla.length > 7) tamano = "medium";

  function limpiar() {
    setEntrada("");
    setPrimero("");
    setSigno("");
    setEsResultado(false);
  }

  function borrar() {
    if (esResultado) {
      limpiar();
    } else if (!entrada && signo) {
      setEntrada(primero);
      setPrimero("");
      setSigno("");
      setEsResultado(true);
    } else {
      const resto = entrada.slice(0, -1);
      setEntrada(resto === "-" ? "" : resto);
    }
  }

  function escribir(tecla: string) {
    let numero = esResultado ? "" : entrada;
    if (numero.length >= 15) return;
    if (tecla === ".") {
      if (numero.includes(".")) return;
      if (!numero) numero = "0";
    } else {
      if (numero === "0") numero = "";
      if (numero === "-0") numero = "-";
    }
    setEntrada(numero + tecla);
    setEsResultado(false);
  }

  function elegirOperacion(tecla: string) {
    if (signo && entrada) {
      setMensaje("Pulsa = para continuar");
      return;
    }
    if (!signo) setPrimero(entrada || "0");
    setSigno(tecla);
    setEntrada("");
    setEsResultado(false);
  }

  async function resolver() {
    if (!signo || !entrada) {
      setMensaje("Completa la operación");
      return;
    }

    setPendiente(true);
    try {
      const resultado = await calcular(Number(primero), signo, Number(entrada));
      setEntrada(String(resultado));
      setEsResultado(true);
      setPrimero("");
      setSigno("");
    } catch (error) {
      setMensaje(error instanceof Error ? error.message : "Error al calcular");
    } finally {
      setPendiente(false);
    }
  }

  function pulsar(tecla: string) {
    if (pendiente) return;
    setMensaje("");

    if (tecla === "AC") limpiar();
    else if (tecla === "Borrar") borrar();
    else if (tecla === "±") {
      if (entrada.startsWith("-")) setEntrada(entrada.slice(1));
      else setEntrada("-" + (entrada || "0"));
    } else if (operadores.includes(tecla)) elegirOperacion(tecla);
    else if (tecla === "=") resolver();
    else escribir(tecla);
  }

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (help.current?.open || event.ctrlKey || event.altKey || event.metaKey) return;
      if (event.key === "Enter" && event.target instanceof HTMLButtonElement) return;
      const key = shortcuts[event.key] ?? event.key;
      if (!keys.includes(key)) return;
      event.preventDefault();
      pulsar(key);
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  });

  return (
    <main className={light ? "light" : ""}>
      <section className="panel" aria-label="Calculadora">
        <header>
          <h1>Calculadora</h1>
          <button title="Atajos de teclado" aria-label="Atajos de teclado" onClick={() => help.current?.showModal()}>
            <Icon name="keyboard" />
          </button>
          <button className="theme" title={themeLabel} aria-label={themeLabel} onClick={() => setLight(!light)}>
            <Icon name="sun" /><Icon name="moon" />
          </button>
        </header>
        <div className="display">
          <div className="expression">{primero && mostrarNumero(primero, true)} {signo}</div>
          <output className={tamano}>{pantalla || "0"}</output>
          <div role="status">{pendiente ? "Calculando…" : mensaje}</div>
        </div>
        <div className="keys">
          {keys.map((key) => (
            <button key={key} disabled={pendiente} aria-label={labels[key] ?? key}
              className={claseTecla(key)}
              onClick={event => {
                if (event.detail) event.currentTarget.blur();
                pulsar(key);
              }}>
              {key === "Borrar" ? <Icon name="delete" /> : key}
            </button>
          ))}
        </div>
      </section>
      <dialog ref={help} aria-labelledby="shortcuts">
        <header>
          <h2 id="shortcuts">Atajos de teclado</h2>
          <button aria-label="Cerrar" onClick={() => help.current?.close()}>×</button>
        </header>
        <dl>
          <dt>Operaciones</dt><dd>+ − * /</dd>
          <dt>Separador decimal</dt><dd>. o ,</dd>
          <dt>Cambiar signo</dt><dd>F9</dd>
          <dt>Borrar un dígito</dt><dd>Retroceso</dd>
          <dt>Limpiar</dt><dd>Esc</dd>
          <dt>Calcular</dt><dd>Enter</dd>
        </dl>
      </dialog>
    </main>
  );
}

