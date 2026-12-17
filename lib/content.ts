import type { L10n } from "./catalog";

// FAQ answers use only information GZM has published or the brief states.
// Anything still unresolved points to GZM rather than inventing a rule.
export const FAQ: { id: string; q: L10n; a: L10n }[] = [
  {
    id: "request",
    q: { en: "How do I request a date?", es: "¿Cómo solicito una fecha?" },
    a: {
      en: "Add rentals to My Event and tap Request Availability, or call or text (775) 895-1228. GZM confirms availability and your final quote. Your reservation is secured once the required deposit is paid.",
      es: "Agrega rentas a Mi evento y toca Solicitar disponibilidad, o llama o manda mensaje al (775) 895-1228. GZM confirma la disponibilidad y tu cotización final. Tu reservación queda asegurada al pagar el depósito requerido.",
    },
  },
  {
    id: "area",
    q: { en: "Where do you deliver?", es: "¿A dónde entregan?" },
    a: { en: "Reno, Sparks and Northern Nevada. Share your city or ZIP and GZM will confirm delivery for your location.", es: "Reno, Sparks y el norte de Nevada. Comparte tu ciudad o código postal y GZM confirmará la entrega para tu lugar." },
  },
  {
    id: "setup",
    q: { en: "Do you set everything up?", es: "¿Ustedes arman todo?" },
    a: { en: "GZM brings the equipment to your event. Delivery, setup and pickup details and any fees are confirmed with your final quote.", es: "GZM lleva el equipo a tu evento. Los detalles y cargos de entrega, montaje y recolección se confirman con tu cotización final." },
  },
  {
    id: "private",
    q: { en: "Do you do backyard and private parties?", es: "¿Hacen fiestas privadas y en el patio?" },
    a: { en: "Yes. Birthdays, quinceañeras, graduations and weddings at home are a big part of what GZM does, along with school, community and corporate events.", es: "Sí. Cumpleaños, quinceañeras, graduaciones y bodas en casa son gran parte de lo que hace GZM, además de eventos escolares, comunitarios y de empresa." },
  },
  {
    id: "days",
    q: { en: "How long is a rental?", es: "¿Cuánto dura una renta?" },
    a: { en: "Prices on this site are for one day. For more than one day, ask for a custom quote in Build My Party or by text.", es: "Los precios de este sitio son por un día. Para más de un día, pide una cotización especial en Arma mi fiesta o por mensaje." },
  },
  {
    id: "prep",
    q: { en: "How should I prepare my yard?", es: "¿Cómo preparo mi patio?" },
    a: {
      en: "Clear the area, tell GZM the surface (grass, concrete, turf, dirt or indoor floor) and any gates, stairs or slopes. For tents, underground utilities must be marked before staking. Ask about power and water for inflatables and slides.",
      es: "Despeja el área y dile a GZM la superficie (pasto, concreto, pasto artificial, tierra o piso interior) y si hay rejas, escaleras o pendientes. Para carpas, las líneas subterráneas deben marcarse antes de clavar estacas. Pregunta por electricidad y agua para inflables y resbaladillas.",
    },
  },
  {
    id: "weather",
    q: { en: "What happens if it’s windy or the weather turns?", es: "¿Qué pasa si hay viento o cambia el clima?" },
    a: { en: "Safety comes first. GZM may not set up or may deflate inflatables in unsafe wind. How weather affects your booking is covered in the rental policy.", es: "La seguridad es primero. GZM puede no armar o desinflar los inflables con viento peligroso. Cómo afecta el clima a tu reservación está en la política de renta." },
  },
  {
    id: "deposit",
    q: { en: "Is there a deposit?", es: "¿Hay depósito?" },
    a: { en: "Yes. Reservations are confirmed once a non-refundable deposit is paid, and the balance is due before or at delivery. GZM tells you the amount with your quote.", es: "Sí. Las reservaciones se confirman al pagar un depósito no reembolsable, y el saldo se paga antes o al momento de la entrega. GZM te dice la cantidad con tu cotización." },
  },
  {
    id: "pickup",
    q: { en: "When do you pick up?", es: "¿Cuándo recogen?" },
    a: { en: "GZM confirms the pickup time with your final quote. Let us know if your event runs late.", es: "GZM confirma la hora de recolección con tu cotización final. Avísanos si tu evento termina tarde." },
  },
];

/** Labeled summary of the April 7, 2026 terms, written for this page. Not the legal text. */
export const POLICY: { id: string; title: L10n; body: L10n; flag?: string }[] = [
  { id: "contact", title: { en: "Contact", es: "Contacto" }, body: { en: "GZM Party Rentals · (775) 895-1228 · gzmpartyrentals@icloud.com", es: "GZM Party Rentals · (775) 895-1228 · gzmpartyrentals@icloud.com" } },
  { id: "reservations", title: { en: "Reservations and deposit", es: "Reservaciones y depósito" }, body: { en: "Bookings depend on availability. A reservation is only confirmed after the non-refundable deposit is paid.", es: "Las reservaciones dependen de la disponibilidad. Una reservación solo se confirma después de pagar el depósito no reembolsable." } },
  { id: "balance", title: { en: "Balance", es: "Saldo" }, body: { en: "The remaining balance is due before or at delivery.", es: "El saldo restante se paga antes o al momento de la entrega." } },
  { id: "care", title: { en: "Equipment care and damage waiver", es: "Cuidado del equipo y cobertura de daños" }, body: { en: "You are responsible for the equipment from delivery until pickup. An optional, non-refundable damage waiver covers minor wear. It does not cover gross negligence, theft, or damage caused by prohibited items.", es: "Eres responsable del equipo desde la entrega hasta la recolección. Una cobertura opcional y no reembolsable cubre desgaste menor. No cubre negligencia grave, robo ni daños causados por artículos prohibidos." } },
  { id: "repair", title: { en: "Repair and replacement", es: "Reparación y reemplazo" }, body: { en: "Repairable damage is billed at the repair invoice cost. Equipment that is lost, stolen or can’t be repaired is billed at full current replacement cost.", es: "El daño reparable se cobra al costo de la factura de reparación. El equipo perdido, robado o que no se puede reparar se cobra al costo total de reemplazo actual." } },
  { id: "supervision", title: { en: "Adult supervision", es: "Supervisión de adultos" }, body: { en: "Inflatables need constant supervision by an adult 18 or older.", es: "Los inflables necesitan supervisión constante de un adulto de 18 años o más." } },
  { id: "weather", title: { en: "Weather and surface", es: "Clima y superficie" }, body: { en: "GZM may cancel or deflate equipment in high wind. You must tell GZM the setup surface.", es: "GZM puede cancelar o desinflar el equipo con viento fuerte. Debes decirle a GZM la superficie del montaje." }, flag: "Wind threshold is written as “15–20 mph” sustained or gusts. Confirm one clear number." },
  { id: "silly-string", title: { en: "Silly String", es: "Serpentina en spray (Silly String)" }, body: { en: "Silly String permanently damages inflatables and triggers the full replacement fee.", es: "La serpentina en spray daña los inflables de forma permanente y genera el cargo total de reemplazo." } },
  { id: "specialized", title: { en: "Specialized equipment", es: "Equipo especializado" }, body: { en: "Mechanical and interactive units require participants in good physical condition and not under the influence. Throne chairs and candy carts are for photos only.", es: "Las unidades mecánicas e interactivas requieren participantes en buena condición física y sin estar bajo la influencia. Las sillas tipo trono y los carritos de dulces son solo para fotos." } },
  { id: "permits", title: { en: "Permits and utilities", es: "Permisos y servicios subterráneos" }, body: { en: "You get any permits needed for public parks from the City of Reno or Washoe County, and mark underground utilities before tents are staked.", es: "Tú obtienes los permisos necesarios para parques públicos de la Ciudad de Reno o del Condado de Washoe, y marcas las líneas subterráneas antes de clavar las carpas." } },
  { id: "liability", title: { en: "Liability release", es: "Liberación de responsabilidad" }, body: { en: "To the fullest extent Nevada law allows, the renter releases GZM, its owners and employees from liability for injury, death or property loss.", es: "En la medida máxima que permite la ley de Nevada, el cliente libera a GZM, sus dueños y empleados de responsabilidad por lesiones, muerte o pérdida de propiedad." } },
  { id: "jurisdiction", title: { en: "Nevada jurisdiction", es: "Jurisdicción de Nevada" }, body: { en: "Nevada law applies. Legal actions are filed in Washoe County courts.", es: "Aplica la ley de Nevada. Las acciones legales se presentan en los tribunales del Condado de Washoe." } },
  { id: "cancellations", title: { en: "Cancellations and weather credits", es: "Cancelaciones y créditos por clima" }, body: { en: "Deposits are non-refundable. Cancelling more than [7 days] ahead earns a credit valid for [6 months]. Cancelling within [48 hours] forfeits the deposit and may add a 20% fee. Unsafe weather before setup earns a full credit; nothing is refunded or credited after equipment is installed.", es: "Los depósitos no son reembolsables. Cancelar con más de [7 días] de anticipación da un crédito válido por [6 meses]. Cancelar dentro de [48 horas] pierde el depósito y puede agregar un cargo del 20%. Clima peligroso antes del montaje da crédito completo; no hay reembolso ni crédito después de instalar el equipo." }, flag: "Bracketed values [7 days], [6 months] and [48 hours] look like template placeholders. Cancellations between 48 hours and 7 days are not covered." },
  { id: "no-shows", title: { en: "Site not ready / no-shows", es: "Lugar no listo / ausencia" }, body: { en: "Drivers wait 15 minutes. If the site isn’t ready or no one is there, the rental is cancelled and the full balance is charged.", es: "Los choferes esperan 15 minutos. Si el lugar no está listo o no hay nadie, la renta se cancela y se cobra el saldo completo." } },
];
