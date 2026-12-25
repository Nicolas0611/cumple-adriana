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

  // Frases para el reto de grabarse
  frases: [
    "Hoy cumplo años, estoy divina y no pienso lavar ni un plato.",
    "Señoras y señores, con ustedes: la reina de esta casa. Pueden aplaudir.",
    "Este año me voy a consentir, y al que no le guste, que me traiga torta.",
  ],

  // Pilatunas para el reto de la llamada
  pilatunas: [
    { titulo: "El viaje a la Luna", guion: "Dile muy seria que te ganaste un viaje a la Luna, que sales mañana y que necesitas que te riegue las matas." },
    { titulo: "La llamada en secreto", guion: "Habla toda la llamada en susurros. Si pregunta por qué, dile que las paredes también cumplen años." },
    { titulo: "La cantante", guion: "Apenas conteste, cántate el Feliz cumpleaños completo, a todo pulmón, sin decir quién eres." },
  ],

  mensajeFinal: [
    "Mamá:",
    "Hoy te puse a soplar, a bailar, a hacer pilatunas y a romperte la cabeza. Era un juego, pero también una excusa para verte reír, porque tu risa es de las cosas que más quiero en la vida.",
    "Tú siempre estás pendiente de todos. Por eso estos regalos son solo para ti: para que te consientas, para que descanses y para que te mires al espejo y veas lo que veo yo, una mujer hermosa, fuerte y llena de luz.",
    "Gracias por tu amor, por tu paciencia y por estar ahí hasta en los días difíciles. Mucho de lo bueno que tengo lo aprendí de ti.",
    "Ojalá la vida te devuelva todo lo que has dado. Yo voy a estar aquí para celebrarlo contigo.",
    "Feliz cumpleaños. Te amo, mamá.",
  ],
};
