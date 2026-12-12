export const CODE_LINES = [
  'Pedido: #A7-X93B-2K8',
  'Referencia: 2026-0418-7745',
  'Importe: 1.249,95 €',
  'Código postal: 28013',
  'IBAN: ES91 2100 0418 4502 0005 1332',
  'Teléfono: +34 612 345 678',
  'Matrícula: 4821 KXT',
  'Número de serie: SN-9982-4471-AB',
  'Coordenadas: 40.4168, -3.7038',
  'Código de barras: 8412345678905',
  'IPv4: 192.168.1.24',
  'Descuento: 15 %',
  'Factura: F-2026-0042',
  'Seguridad social: 28/12345678-90',
  'Código: CMP-7F3D-9A1Q',
  'Fecha: 12/12/2026',
  'Puerto: 8080',
  'Dominio: mecanografia.app',
  'Contraseña: M3c4n0-2026',
  'Cantidad: 3.750 unidades',
  'Precio unitario: 24,90 €',
  'Total: 93,38 €',
  'NIF: 12345678Z',
  'Expediente: EXP-2026-0917',
  'Código de vuelo: IB 3142',
  'Habitación: 214-B',
  'Cuenta: ES76 0049 1500 0512 3456 7892',
  'Versión: 3.14.2',
  'Usuario: juan.perez',
  'Almacén: A-12-03',
];

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Devuelve `count` líneas de códigos aleatorias, sin newline final. */
export function makeCodeLines(count = 6) {
  const lines = [];
  while (lines.length < count) {
    for (const line of shuffle(CODE_LINES)) {
      lines.push(line);
      if (lines.length >= count) break;
    }
  }
  return lines.slice(0, count).join('\n');
}

export { pick };
