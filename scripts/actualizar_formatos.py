#!/usr/bin/env python3
"""Descarga los formatos oficiales de INDAUTOR, los compara con los que ya tiene la app
y actualiza formatos.json. Lo ejecuta cada semana la tarea de GitHub (.github/workflows/formatos-indautor.yml).

Reglas de seguridad:
- Solo acepta archivos que realmente sean PDF.
- Si un formato que la app llena cambió de campos, NO lo publica: lo guarda en formatos/pendiente/
  y marca "revisar": la app sigue usando la versión anterior y la tarea abre un aviso (issue) para Ferrer.
"""
import datetime, hashlib, io, json, os, sys, urllib.request

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MANIFIESTO = os.path.join(RAIZ, 'formatos.json')
# Campos que la app necesita para llenar cada formato (si faltan, el formato cambió)
REQUERIDOS = {
    'RPDA01': ['Nombres', 'Primer apellido', 'CURP', 'RFC', 'Sexo', 'Título_3', 'Síntesis_3', 'Musical con letra', 'TITULAR', 'Casilla de verificación10', 'Casilla de verificación12', 'Nombre y firma del Solicitante o Representante Legal'],
    'RPDA01A1': ['Nombres', 'Primer apellido', 'CURP', 'RFC', 'sexo', 'porcentaje de participacion', 'tipo de participacion', 'seudonimo'],
}
ARCHIVO = {'RPDA01': 'RPDA01.pdf', 'RPDA01A1': 'RPDA01A1.pdf', 'RPDA01A2': 'RPDA01A2.pdf', 'hapINDAUTOR': 'hapINDAUTOR-01-001.pdf'}


def bajar(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (Antena Lanzamiento; actualizador de formatos)'})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


def campos(datos):
    from pypdf import PdfReader
    return set((PdfReader(io.BytesIO(datos)).get_fields() or {}).keys())


def main():
    hoy = datetime.date.today().isoformat()
    man = json.load(open(MANIFIESTO, encoding='utf-8'))
    avisos, cambios = [], []
    for fid, info in man['formatos'].items():
        datos, error = None, None
        for url in [info['fuente']] + info.get('fuentes_alternas', []):
            try:
                d = bajar(url)
                if d[:4] == b'%PDF':
                    datos = d
                    break
                error = f'{url} no devolvió un PDF'
            except Exception as e:  # noqa: BLE001
                error = f'{url}: {e}'
        if datos is None:
            avisos.append(f'- **{info["nombre"]}**: no se pudo descargar ({error}). La app sigue usando la copia que ya tenía.')
            continue
        sha = hashlib.sha256(datos).hexdigest()
        info['revisado'] = hoy
        if sha == info.get('sha256'):
            continue
        faltan = []
        if fid in REQUERIDOS:
            try:
                presentes = campos(datos)
                faltan = [c for c in REQUERIDOS[fid] if c not in presentes]
            except Exception as e:  # noqa: BLE001
                faltan = [f'(no se pudieron leer los campos: {e})']
        if faltan:
            os.makedirs(os.path.join(RAIZ, 'formatos', 'pendiente'), exist_ok=True)
            open(os.path.join(RAIZ, 'formatos', 'pendiente', ARCHIVO[fid]), 'wb').write(datos)
            info['revisar'] = True
            info['pendiente_sha256'] = sha
            avisos.append(f'- **{info["nombre"]}**: INDAUTOR publicó una versión nueva con campos distintos. '
                          f'Faltan: {", ".join(faltan)}. Quedó en `formatos/pendiente/` y la app sigue usando la anterior hasta ajustar el llenado.')
            continue
        destino = os.path.join('formatos', ARCHIVO[fid])
        open(os.path.join(RAIZ, destino), 'wb').write(datos)
        info.update({'archivo': destino, 'sha256': sha, 'cambio': hoy, 'revisar': False})
        info.pop('pendiente_sha256', None)
        cambios.append(f'- {info["nombre"]}: versión nueva publicada ({hoy}).')
    man['actualizado'] = hoy
    json.dump(man, open(MANIFIESTO, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    resumen = '\n'.join(cambios) or '- Sin cambios en los formatos.'
    print(resumen)
    if avisos:
        print('\n'.join(avisos))
        with open(os.path.join(RAIZ, 'aviso_formatos.md'), 'w', encoding='utf-8') as f:
            f.write('La revisión semanal de formatos de INDAUTOR encontró algo que necesita tu atención:\n\n' + '\n'.join(avisos) +
                    '\n\nSi un formato cambió de campos, pásale el PDF nuevo a Claude para ajustar el llenado.')
    return 0


if __name__ == '__main__':
    sys.exit(main())
