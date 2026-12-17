package main

import (
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
)

type Peticion struct {
	Val1      float64 `json:"val1"`
	Val2      float64 `json:"val2"`
	Operacion string  `json:"operacion"`
}

type Respuesta struct {
	Resultado float64 `json:"resultado"`
}

func main() {
	fmt.Println("Servidor iniciado en el puerto 8080")

	http.HandleFunc("/calcular", calcular)

	http.ListenAndServe(":8080", nil)

}

func calcular(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	if r.Method != http.MethodPost {
		http.Error(w, "Método no permitido", http.StatusMethodNotAllowed)
		return
	}

	var peticion Peticion

	err := json.NewDecoder(r.Body).Decode(&peticion)

	if err != nil {
		http.Error(w, "Datos inválidos", http.StatusBadRequest)
		return
	}

	var resultado float64

	switch peticion.Operacion {
	case "sumar":
		resultado = sumar(peticion.Val1, peticion.Val2)

	case "restar":
		resultado = restar(peticion.Val1, peticion.Val2)

	case "multiplicar":
		resultado = multiplicar(peticion.Val1, peticion.Val2)

	case "dividir":
		resultado, err = dividir(peticion.Val1, peticion.Val2)

		if err != nil {
			http.Error(w, err.Error(), http.StatusBadRequest)
			return
		}

	default:
		http.Error(w, "Operación no válida", http.StatusBadRequest)
		return
	}

	respuesta := Respuesta{
		Resultado: resultado,
	}

	json.NewEncoder(w).Encode(respuesta)
}

func sumar(val1 float64, val2 float64) float64 {

	resultado := val1 + val2

	return resultado
}

func restar(val1 float64, val2 float64) float64 {

	resultado := val1 - val2

	return resultado
}

func multiplicar(val1 float64, val2 float64) float64 {

	resultado := val1 * val2

	return resultado
}

func dividir(val1, val2 float64) (float64, error) {
	if val2 == 0 {
		return 0, errors.New("no se puede dividir entre cero")
	}

	return val1 / val2, nil
}
