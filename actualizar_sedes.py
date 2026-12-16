from __future__ import annotations

import json
import shutil
import sys
from pathlib import Path
from typing import Any

from openpyxl import load_workbook


# ---------------------------------------------------------------------------
# CONFIGURACIÓN
# ---------------------------------------------------------------------------
# Estructura esperada:
#
# Road to Gold/
# ├─ actualizar_sedes.py
# └─ datos/
#    ├─ sedes.xlsx
#    └─ sedes.js
#
BASE_DIR = Path(__file__).resolve().parent
EXCEL_PATH = BASE_DIR / "datos" / "sedes.xlsx"
OUTPUT_PATH = BASE_DIR / "datos" / "sedes.js"

HOJA_HISTORICAS = "historicas"
HOJA_CANDIDATAS = "candidatas"

COLUMNAS_HISTORICAS = {
    "año",
    "ciudad",
    "pais",
    "codigoPais",
    "continente",
}

COLUMNAS_CANDIDATAS = {
    "ciudad",
    "pais",
    "codigoPais",
    "continente",
    "pesoBase",
}

CONTINENTES_VALIDOS = {
    "Europa",
    "América",
    "Asia",
    "África",
    "Oceanía",
}

PESO_MINIMO = 1
PESO_MAXIMO = 5


def limpiar_texto(valor: Any, columna: str, fila: int, hoja: str) -> str:
    if valor is None:
        raise ValueError(
            f"Hoja '{hoja}', fila {fila}: la columna '{columna}' está vacía."
        )

    texto = str(valor).strip()

    if not texto:
        raise ValueError(
            f"Hoja '{hoja}', fila {fila}: la columna '{columna}' está vacía."
        )

    return texto


def convertir_entero(
    valor: Any,
    columna: str,
    fila: int,
    hoja: str,
    minimo: int | None = None,
    maximo: int | None = None,
) -> int:
    if valor is None or valor == "":
        raise ValueError(
            f"Hoja '{hoja}', fila {fila}: la columna '{columna}' está vacía."
        )

    try:
        numero = float(valor)
    except (TypeError, ValueError) as error:
        raise ValueError(
            f"Hoja '{hoja}', fila {fila}: '{columna}' debe ser un número. "
            f"Valor recibido: {valor!r}"
        ) from error

    if not numero.is_integer():
        raise ValueError(
            f"Hoja '{hoja}', fila {fila}: '{columna}' debe ser un entero. "
            f"Valor recibido: {valor!r}"
        )

    entero = int(numero)

    if minimo is not None and entero < minimo:
        raise ValueError(
            f"Hoja '{hoja}', fila {fila}: '{columna}' no puede ser menor que "
            f"{minimo}. Valor recibido: {entero}"
        )

    if maximo is not None and entero > maximo:
        raise ValueError(
            f"Hoja '{hoja}', fila {fila}: '{columna}' no puede ser mayor que "
            f"{maximo}. Valor recibido: {entero}"
        )

    return entero


def leer_encabezados(worksheet, hoja: str) -> tuple[list[str], dict[str, int], Any]:
    filas = worksheet.iter_rows(values_only=True)

    try:
        encabezados_brutos = next(filas)
    except StopIteration as error:
        raise ValueError(f"La hoja '{hoja}' está vacía.") from error

    encabezados = [
        str(valor).strip() if valor is not None else ""
        for valor in encabezados_brutos
    ]

    # Algunos Excel conservan formato en columnas vacías a la derecha.
    # Las ignoramos para que no aparezcan varios encabezados "" repetidos.
    while encabezados and encabezados[-1] == "":
        encabezados.pop()

    if not encabezados:
        raise ValueError(f"La hoja '{hoja}' no tiene encabezados válidos.")

    if len(encabezados) != len(set(encabezados)):
        repetidos = sorted(
            {nombre for nombre in encabezados if encabezados.count(nombre) > 1}
        )
        raise ValueError(
            f"Hoja '{hoja}': hay columnas repetidas: {', '.join(repetidos)}"
        )

    indice = {
        nombre: posicion
        for posicion, nombre in enumerate(encabezados)
    }

    return encabezados, indice, filas


def validar_columnas(
    encabezados: list[str],
    obligatorias: set[str],
    hoja: str,
) -> None:
    faltantes = obligatorias - set(encabezados)

    if faltantes:
        raise ValueError(
            f"Hoja '{hoja}': faltan columnas obligatorias: "
            + ", ".join(sorted(faltantes))
        )


def validar_codigo_pais(codigo: str, fila: int, hoja: str) -> str:
    codigo = codigo.upper()

    if len(codigo) != 3 or not codigo.isalpha():
        raise ValueError(
            f"Hoja '{hoja}', fila {fila}: 'codigoPais' debe tener "
            f"exactamente 3 letras. Valor recibido: {codigo!r}"
        )

    return codigo


def validar_continente(continente: str, fila: int, hoja: str) -> str:
    if continente not in CONTINENTES_VALIDOS:
        raise ValueError(
            f"Hoja '{hoja}', fila {fila}: continente no válido: "
            f"{continente!r}. Valores admitidos: "
            f"{', '.join(sorted(CONTINENTES_VALIDOS))}"
        )

    return continente


def leer_historicas(workbook) -> list[dict[str, Any]]:
    if HOJA_HISTORICAS not in workbook.sheetnames:
        raise ValueError(
            f"No existe la hoja obligatoria '{HOJA_HISTORICAS}'."
        )

    worksheet = workbook[HOJA_HISTORICAS]
    encabezados, indice, filas = leer_encabezados(
        worksheet,
        HOJA_HISTORICAS,
    )
    validar_columnas(
        encabezados,
        COLUMNAS_HISTORICAS,
        HOJA_HISTORICAS,
    )

    sedes: list[dict[str, Any]] = []
    anios_usados: set[int] = set()

    for numero_fila, valores in enumerate(filas, start=2):
        if all(valor is None or valor == "" for valor in valores):
            continue

        valores = tuple(valores) + (None,) * (
            len(encabezados) - len(valores)
        )

        anio = convertir_entero(
            valores[indice["año"]],
            "año",
            numero_fila,
            HOJA_HISTORICAS,
            minimo=1896,
        )
        ciudad = limpiar_texto(
            valores[indice["ciudad"]],
            "ciudad",
            numero_fila,
            HOJA_HISTORICAS,
        )
        pais = limpiar_texto(
            valores[indice["pais"]],
            "pais",
            numero_fila,
            HOJA_HISTORICAS,
        )
        codigo_pais = validar_codigo_pais(
            limpiar_texto(
                valores[indice["codigoPais"]],
                "codigoPais",
                numero_fila,
                HOJA_HISTORICAS,
            ),
            numero_fila,
            HOJA_HISTORICAS,
        )
        continente = validar_continente(
            limpiar_texto(
                valores[indice["continente"]],
                "continente",
                numero_fila,
                HOJA_HISTORICAS,
            ),
            numero_fila,
            HOJA_HISTORICAS,
        )

        if anio in anios_usados:
            raise ValueError(
                f"Hoja '{HOJA_HISTORICAS}', fila {numero_fila}: "
                f"hay más de una sede para el año {anio}."
            )

        anios_usados.add(anio)

        sedes.append(
            {
                "anio": anio,
                "ciudad": ciudad,
                "pais": pais,
                "codigoPais": codigo_pais,
                "continente": continente,
            }
        )

    if not sedes:
        raise ValueError(
            f"No se ha encontrado ninguna sede en la hoja "
            f"'{HOJA_HISTORICAS}'."
        )

    sedes.sort(key=lambda sede: sede["anio"])
    return sedes


def leer_candidatas(workbook) -> list[dict[str, Any]]:
    if HOJA_CANDIDATAS not in workbook.sheetnames:
        raise ValueError(
            f"No existe la hoja obligatoria '{HOJA_CANDIDATAS}'."
        )

    worksheet = workbook[HOJA_CANDIDATAS]
    encabezados, indice, filas = leer_encabezados(
        worksheet,
        HOJA_CANDIDATAS,
    )
    validar_columnas(
        encabezados,
        COLUMNAS_CANDIDATAS,
        HOJA_CANDIDATAS,
    )

    sedes: list[dict[str, Any]] = []
    ciudades_usadas: set[str] = set()

    for numero_fila, valores in enumerate(filas, start=2):
        if all(valor is None or valor == "" for valor in valores):
            continue

        valores = tuple(valores) + (None,) * (
            len(encabezados) - len(valores)
        )

        ciudad = limpiar_texto(
            valores[indice["ciudad"]],
            "ciudad",
            numero_fila,
            HOJA_CANDIDATAS,
        )
        pais = limpiar_texto(
            valores[indice["pais"]],
            "pais",
            numero_fila,
            HOJA_CANDIDATAS,
        )
        codigo_pais = validar_codigo_pais(
            limpiar_texto(
                valores[indice["codigoPais"]],
                "codigoPais",
                numero_fila,
                HOJA_CANDIDATAS,
            ),
            numero_fila,
            HOJA_CANDIDATAS,
        )
        continente = validar_continente(
            limpiar_texto(
                valores[indice["continente"]],
                "continente",
                numero_fila,
                HOJA_CANDIDATAS,
            ),
            numero_fila,
            HOJA_CANDIDATAS,
        )
        peso_base = convertir_entero(
            valores[indice["pesoBase"]],
            "pesoBase",
            numero_fila,
            HOJA_CANDIDATAS,
            minimo=PESO_MINIMO,
            maximo=PESO_MAXIMO,
        )

        clave_ciudad = ciudad.casefold()

        if clave_ciudad in ciudades_usadas:
            raise ValueError(
                f"Hoja '{HOJA_CANDIDATAS}', fila {numero_fila}: "
                f"ciudad candidata repetida: {ciudad!r}"
            )

        ciudades_usadas.add(clave_ciudad)

        sedes.append(
            {
                "ciudad": ciudad,
                "pais": pais,
                "codigoPais": codigo_pais,
                "continente": continente,
                "pesoBase": peso_base,
            }
        )

    if not sedes:
        raise ValueError(
            f"No se ha encontrado ninguna sede en la hoja "
            f"'{HOJA_CANDIDATAS}'."
        )

    return sedes


def leer_sedes() -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    if not EXCEL_PATH.exists():
        raise FileNotFoundError(
            f"No se encuentra el Excel:\n{EXCEL_PATH}\n\n"
            "Renombra tu archivo como 'sedes.xlsx' y colócalo "
            "dentro de la carpeta 'datos'."
        )

    workbook = load_workbook(
        EXCEL_PATH,
        data_only=True,
        read_only=True,
    )

    historicas = leer_historicas(workbook)
    candidatas = leer_candidatas(workbook)

    return historicas, candidatas


def escribir_javascript(
    historicas: list[dict[str, Any]],
    candidatas: list[dict[str, Any]],
) -> None:
    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)

    if OUTPUT_PATH.exists():
        backup_path = OUTPUT_PATH.with_suffix(".js.bak")
        shutil.copy2(OUTPUT_PATH, backup_path)

    historicas_json = json.dumps(
        historicas,
        ensure_ascii=False,
        indent=2,
    )
    candidatas_json = json.dumps(
        candidatas,
        ensure_ascii=False,
        indent=2,
    )

    contenido_js = (
        "// Archivo generado automáticamente desde sedes.xlsx.\n"
        "// No edites este archivo a mano: ejecuta actualizar_sedes.py.\n"
        "// Las sedes históricas son fijas hasta 2032; las candidatas "
        "se usan para el futuro de Carrera.\n\n"
        f"const SEDES_HISTORICAS = {historicas_json};\n\n"
        f"const SEDES_CANDIDATAS = {candidatas_json};\n"
    )

    archivo_temporal = OUTPUT_PATH.with_suffix(".js.tmp")
    archivo_temporal.write_text(contenido_js, encoding="utf-8")
    archivo_temporal.replace(OUTPUT_PATH)


def main() -> None:
    try:
        historicas, candidatas = leer_sedes()
        escribir_javascript(historicas, candidatas)

        print("Sedes actualizadas correctamente.")
        print(f"Históricas: {len(historicas)}")
        print(f"Candidatas: {len(candidatas)}")
        print(f"Archivo generado: {OUTPUT_PATH}")

    except Exception as error:
        print("\nERROR AL ACTUALIZAR LAS SEDES")
        print(error)
        sys.exit(1)


if __name__ == "__main__":
    main()
