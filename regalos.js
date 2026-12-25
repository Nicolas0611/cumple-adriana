/* ============================================================
   AQUÍ SE EDITA TODO EL CONTENIDO DE LA PÁGINA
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
    { titulo: "Un rubor en crema", detalle: "Para darles color a las mejillas." },
    { titulo: "Una sombra en crema", detalle: "Para que los ojos también celebren." },
    { titulo: "Unas aromáticas de lavanda", detalle: "Para un rato de calma, sin afán." },
    { titulo: "Un canguro para ir a pilates", detalle: "Para llevar tus cosas a clase con las manos libres." },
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
    "Soplaste velas, reventaste bombas, bailaste, hiciste equilibrio y hasta te quitaste la mascarilla. Los cinco regalos son tuyos.",
    "Que este año venga lleno de salud, de risas y de planes. Te quiero mucho.",
  ],
};
