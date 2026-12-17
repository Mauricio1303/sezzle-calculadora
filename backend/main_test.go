package main

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestSumar(t *testing.T) {
	if resultado := sumar(-2.5, 4); resultado != 1.5 {
		t.Errorf("se esperaba 1.5, se obtuvo %v", resultado)
	}
}

func TestRestar(t *testing.T) {
	if resultado := restar(3, 7); resultado != -4 {
		t.Errorf("se esperaba -4, se obtuvo %v", resultado)
	}
}

func TestMultiplicar(t *testing.T) {
	if resultado := multiplicar(-3, 2.5); resultado != -7.5 {
		t.Errorf("se esperaba -7.5, se obtuvo %v", resultado)
	}
}

func TestDividir(t *testing.T) {
	resultado, err := dividir(7, 2)
	if err != nil || resultado != 3.5 {
		t.Errorf("7 / 2: resultado %v, error %v", resultado, err)
	}

	resultado, err = dividir(0, 5)
	if err != nil || resultado != 0 {
		t.Errorf("0 / 5: resultado %v, error %v", resultado, err)
	}
}

func TestDivisionEntreCero(t *testing.T) {
	for _, valor := range []float64{0, 5} {
		if _, err := dividir(valor, 0); err == nil {
			t.Errorf("se esperaba un error al dividir %v entre cero", valor)
		}
	}
}

func TestCalcular(t *testing.T) {
	casos := []struct {
		operacion string
		esperado  float64
	}{
		{"sumar", 15},
		{"restar", 9},
		{"multiplicar", 36},
		{"dividir", 4},
	}

	for _, caso := range casos {
		t.Run(caso.operacion, func(t *testing.T) {
			cuerpo := `{"val1":12,"val2":3,"operacion":"` + caso.operacion + `"}`
			peticion := httptest.NewRequest(http.MethodPost, "/calcular", strings.NewReader(cuerpo))
			respuesta := httptest.NewRecorder()
			calcular(respuesta, peticion)

			if respuesta.Code != http.StatusOK || respuesta.Header().Get("Content-Type") != "application/json" {
				t.Fatalf("respuesta inesperada: %d %v", respuesta.Code, respuesta.Header())
			}
			var datos map[string]float64
			if err := json.Unmarshal(respuesta.Body.Bytes(), &datos); err != nil {
				t.Fatal(err)
			}
			if datos["resultado"] != caso.esperado {
				t.Errorf("se esperaba %v, se obtuvo %v", caso.esperado, datos)
			}
		})
	}
}

func TestErroresDeCalcular(t *testing.T) {
	casos := []struct {
		nombre, metodo, cuerpo string
		estado                 int
	}{
		{"metodo incorrecto", "GET", "", 405},
		{"JSON incompleto", "POST", `{"val1":`, 400},
		{"numero invalido", "POST", `{"val1":"abc","val2":2,"operacion":"sumar"}`, 400},
		{"operacion desconocida", "POST", `{"val1":5,"val2":2,"operacion":"otra"}`, 400},
		{"division entre cero", "POST", `{"val1":5,"val2":0,"operacion":"dividir"}`, 400},
	}
	for _, caso := range casos {
		t.Run(caso.nombre, func(t *testing.T) {
			peticion := httptest.NewRequest(caso.metodo, "/calcular", strings.NewReader(caso.cuerpo))
			respuesta := httptest.NewRecorder()
			calcular(respuesta, peticion)
			if respuesta.Code != caso.estado || respuesta.Body.Len() == 0 {
				t.Errorf("se esperaba HTTP %d con mensaje, se obtuvo %d %q", caso.estado, respuesta.Code, respuesta.Body.String())
			}
		})
	}
}
