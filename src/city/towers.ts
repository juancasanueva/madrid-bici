/** Where bells hang: the churches of the area, from OpenStreetMap; x east, z south. */
export const TOWERS = [
  [-606, 409], [-386, 572], [-241, 410], [-664, 530], [-728, 131], [-761, -211], [-112, -12], [-151, -367], // San Miguel, San Isidro, Santa Cruz, San Pedro el Viejo, Santiago, la Encarnación, el Carmen, San Martín
  [491, -134], [299, -24], [990, 407], [97, 482], [743, -693], // San José, las Calatravas, San Jerónimo el Real, San Sebastián, Santa Bárbara
  [-1025, 838], [-1017, 240], [-1047, -486], [1384, -302], [-154, -940], // San Francisco el Grande, la Almudena, Santa Teresa y San José, San Manuel y San Benito, las Maravillas
].map(([x, z]) => ({ x, z }))
