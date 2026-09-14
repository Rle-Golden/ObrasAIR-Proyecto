package com.obrasair.util;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

public final class Mapeos {

    private Mapeos() {
    }

    private static final Map<Integer, String> TIPOS_CONTRATO = Map.of(
            1, "Termino Fijo",
            2, "Termino Indefinido",
            3, "Prestacion De Servicios",
            4, "Obra O Labor",
            5, "Aprendizaje"
    );

    private static final Map<String, Integer> TIPOS_CONTRATO_INV;

    static {
        Map<String, Integer> inversa = new HashMap<>();
        TIPOS_CONTRATO.forEach((codigo, nombre) -> inversa.put(nombre, codigo));
        TIPOS_CONTRATO_INV = Map.copyOf(inversa);
    }

    private static final List<String> ESTADOS_POSTULACION = List.of(
            "En revision", "Preseleccion", "Rechazado", "Retirado", "Contratado"
    );

    public static String tipoContratoToString(Integer tipoContrato) {
        return TIPOS_CONTRATO.getOrDefault(tipoContrato, "Termino Fijo");
    }

    public static Integer tipoContratoToInt(String tipoContrato) {
        return TIPOS_CONTRATO_INV.getOrDefault(tipoContrato, 1);
    }

    public static String jornadaLaboral(Integer horas) {
        if (horas == null || horas < 15) {
            return "Por Horas";
        }
        if (horas >= 36) {
            return "Tiempo Completo";
        }
        return "Medio Tiempo";
    }

    public static Integer estadoPostulacionToInt(String estado) {
        int posicion = ESTADOS_POSTULACION.indexOf(estado);
        return posicion < 0 ? 1 : posicion + 1;
    }

    public static String estadoPostulacionToString(Integer estado) {
        if (estado == null) {
            return "En revision";
        }
        int posicion = estado;
        if (posicion < 1 || posicion > ESTADOS_POSTULACION.size()) {
            return "En revision";
        }
        return ESTADOS_POSTULACION.get(posicion - 1);
    }
}