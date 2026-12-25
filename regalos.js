/* ============================================================
   AQUÍ SE EDITA TODO EL CONTENIDO DE LA APP
   Cambia los textos entre comillas y vuelve a publicar.
   ============================================================ */
window.CUMPLE = {
  nombre: "Adriana",
  nombreCompleto: "Adriana Chauta",
  de: "Nicolás",
  fechaLarga: "26 de diciembre de 2026",
  fechaSello: "26 DIC 2026",

  // Si "titulo" queda vacío, el vale dice "Regalo sorpresa"
  // y le pide a Adriana mostrártelo para que se lo entregues.
  regalos: [
    { titulo: "", detalle: "" },
    { titulo: "", detalle: "" },
    { titulo: "", detalle: "" },
    {
      titulo: "Una cita en Bèl",
      detalle:
        "Bono para una cita en Bèl Medicina Estética, para que comiences un tratamiento de rejuvenecimiento para tu piel.",
      datos: [
        ["Dónde", "Calle 110 # 9-25, consultorio 601, Bogotá"],
        ["Horario", "Lun, mar, jue y vie, 8 a. m. a 6 p. m. Mié y sáb, 8 a. m. a 3 p. m."],
      ],
      enlaces: [
        {
          texto: "Agendar por WhatsApp",
          url:
            "https://wa.me/573118058080?text=" +
            encodeURIComponent("Hola, soy Adriana Chauta. Quiero agendar una cita de valoración facial."),
        },
        { texto: "Conocer Bèl", url: "https://bel.clinic/" },
      ],
    },
  ],

  restaurantes: [
    { nombre: "La Kasta", tipo: "Carnes a la parrilla", mapa: "LaKasta Bogotá" },
    { nombre: "Fogo da Bahia", tipo: "Rodizio brasileño", mapa: "Fogo da Bahia Bogotá" },
    { nombre: "Abasto", tipo: "Cocina colombiana", mapa: "Abasto restaurante Bogotá" },
  ],

  mensajeFinal: [
    "Mamá:",
    "Soplaste, reventaste, bailaste y hasta te quitaste la mascarilla. Los cuatro regalos son tuyos.",
    "Que este año venga lleno de salud, de risas y de planes. Te quiero mucho.",
  ],
};
