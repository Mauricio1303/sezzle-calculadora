## Cómo correr el proyecto

Necesitas Go 1.22 o superior y Node.js con npm. Probé el frontend con Node.js 20.19.2. También puedes usar Node.js 22.12 o superior.

Abre dos terminales en la raíz del proyecto. En la primera inicia la API.

```sh
cd backend
go run .
```

Deja esa terminal abierta. La API escucha en el puerto 8080.

En la segunda instala las dependencias e inicia el frontend.

```sh
cd frontend
npm ci
npm run dev
```

Abre la dirección que muestra Vite, normalmente [http://localhost:5174](http://localhost:5174). Solo necesitas ejecutar `npm ci` la primera vez o cuando cambien las dependencias.

## Cómo probar la API

Usé una sola ruta, `POST /calcular`, porque las cuatro operaciones reciben los mismos datos. El campo `operacion` acepta `sumar`, `restar`, `multiplicar` o `dividir`.

Para probar una división desde PowerShell, con el backend en ejecución:

```powershell
Invoke-RestMethod -Uri 'http://localhost:8080/calcular' -Method Post -ContentType 'application/json' -Body '{"val1":12,"val2":3,"operacion":"dividir"}'
```

La API responde con este JSON:

```json
{"resultado":4}
```

Si cambias `val2` a `0`, devuelve un error HTTP 400 con el mensaje `no se puede dividir entre cero`. Los errores se envían en texto plano. Si abres la ruta directamente en el navegador, verás un error 405 porque el navegador hace una petición GET.

## Decisiones de diseño

Dejé las operaciones en Go para que la misma API se pueda usar desde la interfaz o desde la terminal. React recoge los números, envía la operación y muestra la respuesta. En desarrollo, Vite redirige las peticiones de `/calcular` al puerto 8080.

Para trabajar con decimales usé `float64`. La pantalla muestra hasta 12 cifras significativas. Al continuar con otra operación se usa el valor que devolvió la API antes de redondearlo para mostrarlo.

## Pruebas

No hace falta iniciar los servidores. Desde `backend` ejecuta `go test -v ./...`. Desde `frontend`, después de instalar las dependencias, ejecuta `npm test`.

El [reporte de cobertura](COBERTURA.md) incluye los resultados y los comandos para generar los informes HTML.

## Créditos

El diseño se basa en [Neumorphism/Soft UI JavaScript Calculator](https://github.com/theHocineSaad/Neumorphism-JavaScript-Calculator-with-Dark-Mode) de theHocineSaad, con [licencia MIT](frontend/LICENSE-plantilla.txt). Solo se adaptó la parte visual.

[Resumen de consultas a OpenAI Codex](PROMPTS.md)
