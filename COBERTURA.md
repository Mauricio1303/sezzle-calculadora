# Cobertura de pruebas

## Go

Las pruebas cubrieron el 91.2 % de las instrucciones de `main.go`. Las cuatro funciones aritméticas y el manejador `calcular` alcanzaron el 100 %. El arranque del servidor en `main` quedó fuera de las pruebas.

Las pruebas HTTP usan `httptest` para comprobar respuestas JSON, métodos no permitidos, datos incorrectos, operaciones desconocidas y división entre cero.

Desde `backend`:

```sh
go test "-coverprofile=coverage.out" ./...
go tool cover "-func=coverage.out"
go tool cover "-html=coverage.out" -o coverage.html
```

Abre `backend/coverage.html` para consultar el detalle.

## React y TypeScript

Pasaron las 13 pruebas de Vitest. Se simularon las respuestas de la API para probar el teclado, los botones, los errores y las operaciones encadenadas.

| Métrica | Cubierto | Porcentaje |
| --- | ---: | ---: |
| Instrucciones | 121 de 136 | 88.97 % |
| Líneas | 102 de 108 | 94.44 % |
| Ramas | 91 de 109 | 83.48 % |
| Funciones | 18 de 21 | 85.71 % |

La medición incluye los archivos TypeScript de `src`, incluido el punto de entrada `main.tsx`. El cliente HTTP de `api.ts` alcanzó el 100 % de cobertura de instrucciones.

Desde `frontend`, con las dependencias instaladas:

```sh
npm run coverage
```

Abre `frontend/coverage/index.html` para consultar el detalle. Los porcentajes de este documento corresponden a la ejecución del 16 de diciembre de 2026.
