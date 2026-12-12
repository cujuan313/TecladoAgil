const PEOPLE = [
  {
    name: 'Lucía Fernández',
    email: 'lucia.fernandez@example.com',
    phone: '+34 612 345 678',
    birth: '14/03/1992',
    address: 'Calle Mayor 27, 3ºB',
    postal: '28013 Madrid',
  },
  {
    name: 'Javier Morales',
    email: 'javier.morales@correo.es',
    phone: '+34 654 987 321',
    birth: '02/11/1987',
    address: 'Avenida de la Constitución 12, 1ºA',
    postal: '41004 Sevilla',
  },
  {
    name: 'Sofía Ramírez',
    email: 'sofia.ramirez@example.com',
    phone: '+34 623 456 789',
    birth: '27/06/1995',
    address: 'Rambla de Cataluña 33, 5ºA',
    postal: '08007 Barcelona',
  },
  {
    name: 'Andrés Ortega',
    email: 'andres.ortega@mail.com',
    phone: '+34 678 123 456',
    birth: '09/01/1990',
    address: 'Calle Larios 6, 1º',
    postal: '29015 Málaga',
  },
  {
    name: 'María José Peña',
    email: 'mariajose.pena@example.com',
    phone: '+34 611 222 333',
    birth: '30/09/1983',
    address: 'Plaza Mayor 3, 2ºB',
    postal: '37002 Salamanca',
  },
  {
    name: 'Carlos Núñez',
    email: 'carlos.nunez@correo.es',
    phone: '+34 699 888 777',
    birth: '18/04/1979',
    address: 'Paseo del Prado 8, 2ºB',
    postal: '28014 Madrid',
  },
  {
    name: 'Elena Ibáñez',
    email: 'elena.ibanez@example.com',
    phone: '+34 644 555 666',
    birth: '05/12/1998',
    address: 'Calle de Alcalá 45, 4ºC',
    postal: '28014 Madrid',
  },
  {
    name: 'Diego Salazar',
    email: 'diego.salazar@mail.com',
    phone: '+34 633 777 888',
    birth: '22/07/1993',
    address: 'Gran Vía 21, 6ºA',
    postal: '28013 Madrid',
  },
  {
    name: 'Carmen Ruiz',
    email: 'carmen.ruiz@example.com',
    phone: '+34 655 444 333',
    birth: '11/02/1985',
    address: 'Calle Betis 14, 3ºB',
    postal: '41010 Sevilla',
  },
  {
    name: 'Pablo Domínguez',
    email: 'pablo.dominguez@correo.es',
    phone: '+34 622 333 444',
    birth: '08/08/1991',
    address: 'Avenida del Puerto 9, 2ºA',
    postal: '46021 Valencia',
  },
  {
    name: 'Ana Belén Ríos',
    email: 'anabelen.rios@example.com',
    phone: '+34 677 999 000',
    birth: '19/05/1988',
    address: 'Calle Uría 17, 1ºB',
    postal: '33003 Oviedo',
  },
  {
    name: 'Miguel Ángel Cortés',
    email: 'miguel.cortes@mail.com',
    phone: '+34 688 111 222',
    birth: '03/10/1975',
    address: 'Calle San Bernardo 5, 4ºA',
    postal: '28015 Madrid',
  },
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

function profileLines(person) {
  return [
    `Nombre: ${person.name}`,
    `Correo: ${person.email}`,
    `Teléfono: ${person.phone}`,
    `Fecha de nacimiento: ${person.birth}`,
    `Dirección: ${person.address}`,
    `Código postal: ${person.postal}`,
  ];
}

/**
 * Devuelve entre `count` líneas de datos personales (sin newline final).
 * Repite perfiles si se piden más líneas de las disponibles.
 */
export function makePersonalLines(count = 6) {
  const lines = [];
  while (lines.length < count) {
    for (const person of shuffle(PEOPLE)) {
      lines.push(...profileLines(person));
      if (lines.length >= count) break;
    }
  }
  return lines.slice(0, count).join('\n');
}

export { pick };
