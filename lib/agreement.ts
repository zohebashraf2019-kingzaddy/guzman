import type { L10n } from "./catalog";

// GZM Rental Agreement. Customers read and sign this before sending a booking request.
// Draft prepared from GZM's April 7, 2026 terms and the December 2026 package deals.
// Owner (and ideally a Nevada attorney) should approve the wording before launch.

export const AGREEMENT_VERSION = "2026-12-draft";

export const AGREEMENT_META = {
  title: { en: "GZM Party Rentals — Rental Agreement", es: "GZM Party Rentals — Contrato de renta" } as L10n,
  version: { en: "Version: December 2026 (draft pending owner approval)", es: "Versión: diciembre de 2026 (borrador pendiente de aprobación del dueño)" } as L10n,
  intro: {
    en: "Please read this agreement before you request your date. By checking the box and typing your full name, you agree to these terms for every item in your request and your final quote.",
    es: "Lee este contrato antes de solicitar tu fecha. Al marcar la casilla y escribir tu nombre completo, aceptas estos términos para cada artículo de tu solicitud y de tu cotización final.",
  } as L10n,
};

export const AGREEMENT: { id: string; title: L10n; points: L10n[] }[] = [
  {
    id: "parties",
    title: { en: "1. Who this agreement is between", es: "1. Entre quiénes es este contrato" },
    points: [
      {
        en: "This agreement is between GZM Party Rentals of Reno, Nevada (“GZM”) and the person who signs below (“Renter”). It covers all equipment in the Renter’s request and in the final quote GZM confirms.",
        es: "Este contrato es entre GZM Party Rentals de Reno, Nevada (“GZM”) y la persona que firma abajo (“Cliente”). Cubre todo el equipo de la solicitud del Cliente y de la cotización final que GZM confirme.",
      },
      {
        en: "Prices are for one full day of rental. GZM confirms delivery and pickup times with the final quote.",
        es: "Los precios son por un día completo de renta. GZM confirma las horas de entrega y recolección con la cotización final.",
      },
    ],
  },
  {
    id: "booking",
    title: { en: "2. Booking, deposit and payment", es: "2. Reservación, depósito y pago" },
    points: [
      {
        en: "Sending a request does not reserve a date. A booking is confirmed only after GZM confirms availability and the Renter pays the non-refundable deposit.",
        es: "Enviar una solicitud no aparta una fecha. La reservación solo se confirma después de que GZM confirme la disponibilidad y el Cliente pague el depósito no reembolsable.",
      },
      {
        en: "The remaining balance is due before or at delivery. Delivery, setup and pickup fees, taxes and the optional damage waiver are shown on the final quote.",
        es: "El saldo restante se paga antes o al momento de la entrega. Los cargos de entrega, montaje y recolección, los impuestos y la cobertura de daños opcional aparecen en la cotización final.",
      },
    ],
  },
  {
    id: "packages",
    title: { en: "3. Packages and deals", es: "3. Paquetes y ofertas" },
    points: [
      {
        en: "Package prices cover only the items listed in that package. Items can’t be swapped, split or credited unless GZM agrees in writing.",
        es: "El precio de un paquete cubre solo los artículos incluidos en ese paquete. Los artículos no se pueden cambiar, separar ni acreditar a menos que GZM lo acepte por escrito.",
      },
      {
        en: "Package 2 (Winter Tent Package) is offered in the winter season only, on dates GZM confirms. Deals can’t be combined with other offers unless GZM agrees.",
        es: "El Paquete 2 (Paquete de invierno con carpa) se ofrece solo en temporada de invierno, en las fechas que GZM confirme. Las ofertas no se combinan con otras promociones a menos que GZM lo acepte.",
      },
    ],
  },
  {
    id: "site",
    title: { en: "4. The setup site", es: "4. El lugar del montaje" },
    points: [
      {
        en: "The Renter provides a clear, safe setup area and tells GZM the surface (grass, concrete, turf, dirt or indoor floor) and any gates, stairs or slopes. Inflatables need a working power outlet nearby unless a generator is rented.",
        es: "El Cliente proporciona un área de montaje despejada y segura y le dice a GZM la superficie (pasto, concreto, pasto artificial, tierra o piso interior) y si hay rejas, escaleras o pendientes. Los inflables necesitan un contacto eléctrico cerca, a menos que se rente un generador.",
      },
      {
        en: "Before a tent is staked, the Renter must have underground utilities marked (call 811). The Renter gets any permits needed for public parks from the City of Reno or Washoe County.",
        es: "Antes de clavar una carpa, el Cliente debe marcar las líneas subterráneas (llamar al 811). El Cliente obtiene los permisos necesarios para parques públicos de la Ciudad de Reno o del Condado de Washoe.",
      },
      {
        en: "Drivers wait 15 minutes. If the site isn’t ready or no one is there, the rental is cancelled and the full balance is charged.",
        es: "Los choferes esperan 15 minutos. Si el lugar no está listo o no hay nadie, la renta se cancela y se cobra el saldo completo.",
      },
    ],
  },
  {
    id: "safety",
    title: { en: "5. Safe use of inflatables", es: "5. Uso seguro de los inflables" },
    points: [
      {
        en: "Bounce houses, combos and water slides need constant supervision by an adult 18 or older. Follow the rules on each unit and keep riders of similar size together.",
        es: "Los brincolines, combos y resbaladillas necesitan supervisión constante de un adulto de 18 años o más. Sigue las reglas de cada unidad y mantén juntos a niños de tamaño similar.",
      },
      {
        en: "No shoes, sharp objects, food, drinks, gum, pets or Silly String inside inflatables. Silly String permanently damages inflatables and is charged at the full replacement cost.",
        es: "No se permiten zapatos, objetos filosos, comida, bebidas, chicle, mascotas ni serpentina en spray (Silly String) dentro de los inflables. La serpentina en spray daña los inflables de forma permanente y se cobra al costo total de reemplazo.",
      },
      {
        en: "Don’t move, unplug or re-stake equipment after GZM sets it up. Call GZM if anything looks wrong.",
        es: "No muevas, desconectes ni vuelvas a clavar el equipo después de que GZM lo arme. Llama a GZM si algo no se ve bien.",
      },
    ],
  },
  {
    id: "weather",
    title: { en: "6. Wind and weather", es: "6. Viento y clima" },
    points: [
      {
        en: "Safety comes first. GZM may decline to set up, or may deflate or take down equipment, in high wind or unsafe weather. If wind picks up during the event, the Renter must stop use of inflatables right away and call GZM.",
        es: "La seguridad es primero. GZM puede no armar, o desinflar o desarmar el equipo, con viento fuerte o clima peligroso. Si el viento aumenta durante el evento, el Cliente debe dejar de usar los inflables de inmediato y llamar a GZM.",
      },
      {
        en: "Patio heaters are used outdoors only, away from tent walls, decorations and anything that can burn, and are never left running unattended.",
        es: "Los calentadores de patio se usan solo al aire libre, lejos de las paredes de la carpa, las decoraciones y cualquier cosa que pueda quemarse, y nunca se dejan prendidos sin supervisión.",
      },
    ],
  },
  {
    id: "damage",
    title: { en: "7. Care, damage and loss", es: "7. Cuidado, daños y pérdida" },
    points: [
      {
        en: "The Renter is responsible for the equipment from delivery until pickup. Repairable damage is billed at the repair invoice cost. Equipment that is lost, stolen or can’t be repaired is billed at the full current replacement cost.",
        es: "El Cliente es responsable del equipo desde la entrega hasta la recolección. El daño reparable se cobra al costo de la factura de reparación. El equipo perdido, robado o que no se puede reparar se cobra al costo total de reemplazo actual.",
      },
      {
        en: "An optional, non-refundable damage waiver covers minor wear. It does not cover gross negligence, theft, or damage caused by prohibited items.",
        es: "Una cobertura de daños opcional y no reembolsable cubre desgaste menor. No cubre negligencia grave, robo ni daños causados por artículos prohibidos.",
      },
    ],
  },
  {
    id: "cancellations",
    title: { en: "8. Cancellations and weather credits", es: "8. Cancelaciones y créditos por clima" },
    points: [
      {
        en: "Deposits are non-refundable. Cancelling more than 7 days before the event earns a credit valid for 6 months. Cancelling within 48 hours of the event forfeits the deposit and may add a fee of 20% of the rental total.",
        es: "Los depósitos no son reembolsables. Cancelar con más de 7 días de anticipación da un crédito válido por 6 meses. Cancelar dentro de las 48 horas antes del evento pierde el depósito y puede agregar un cargo del 20% del total de la renta.",
      },
      {
        en: "If GZM cancels for unsafe weather before setup, the Renter gets a full credit. Nothing is refunded or credited after equipment is installed.",
        es: "Si GZM cancela por clima peligroso antes del montaje, el Cliente recibe un crédito completo. No hay reembolso ni crédito después de instalar el equipo.",
      },
    ],
  },
  {
    id: "release",
    title: { en: "9. Release of liability", es: "9. Liberación de responsabilidad" },
    points: [
      {
        en: "The Renter understands that inflatables, tents and heaters carry a risk of injury and is responsible for how guests use them. To the fullest extent Nevada law allows, the Renter releases GZM, its owners and employees from liability for injury, death or property loss arising from use of the equipment, except where caused by GZM’s gross negligence.",
        es: "El Cliente entiende que los inflables, las carpas y los calentadores tienen riesgo de lesiones y es responsable de cómo los usan sus invitados. En la medida máxima que permite la ley de Nevada, el Cliente libera a GZM, sus dueños y empleados de responsabilidad por lesiones, muerte o pérdida de propiedad derivadas del uso del equipo, salvo cuando sean causadas por negligencia grave de GZM.",
      },
    ],
  },
  {
    id: "law",
    title: { en: "10. Nevada law and electronic signature", es: "10. Ley de Nevada y firma electrónica" },
    points: [
      {
        en: "Nevada law applies, and legal actions are filed in Washoe County courts. This agreement, the final quote and GZM’s rental policy are the full agreement.",
        es: "Aplica la ley de Nevada y las acciones legales se presentan en los tribunales del Condado de Washoe. Este contrato, la cotización final y la política de renta de GZM forman el acuerdo completo.",
      },
      {
        en: "Checking the box and typing your full name is your electronic signature and has the same effect as signing on paper. If the English and Spanish versions differ, the English version controls.",
        es: "Marcar la casilla y escribir tu nombre completo es tu firma electrónica y tiene el mismo efecto que firmar en papel. Si la versión en inglés y la versión en español no coinciden, rige la versión en inglés.",
      },
    ],
  },
];

/** Signature check: a full name, at least two words. */
export function signatureValid(signature: string) {
  return signature.replace(/\s+/g, " ").trim().split(" ").filter((w) => w.length > 0).length >= 2;
}
