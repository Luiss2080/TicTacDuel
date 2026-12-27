/**
 * Catálogo central de imágenes. Las pantallas piden las imágenes por nombre desde aquí, así un cambio de
 * archivo se hace en un solo lugar. Organización en assets/images/: marca/ (ícono, splash), cabeceras/,
 * decor/, ilustraciones/ y vacios/ (estados vacíos).
 */
export const imagenes = {
  logo: require('../../assets/images/marca/icon.png'),
  cabeceraLogin: require('../../assets/images/cabeceras/cabecera-login.png'),
  pieLogin: require('../../assets/images/cabeceras/pie-login.png'),
  cabeceraInicio: require('../../assets/images/cabeceras/cabecera-inicio.png'),
  curva: require('../../assets/images/decor/card-curve.png'),
  vacios: {
    jugadores: require('../../assets/images/vacios/vacio-jugadores.png'),
    ranking: require('../../assets/images/vacios/vacio-ranking.png'),
    torneos: require('../../assets/images/vacios/vacio-torneos.png'),
    historial: require('../../assets/images/vacios/vacio-historial.png'),
    busqueda: require('../../assets/images/vacios/vacio-busqueda.png'),
    notificaciones: require('../../assets/images/vacios/vacio-notificaciones.png'),
    ayuda: require('../../assets/images/vacios/vacio-ayuda.png'),
    estadisticas: require('../../assets/images/vacios/vacio-estadisticas.png'),
  },
  ilustraciones: {
    respaldo: require('../../assets/images/ilustraciones/respaldo.png'),
    trofeo: require('../../assets/images/ilustraciones/trofeo.png'),
    onboarding: [
      require('../../assets/images/ilustraciones/onboarding-1.png'),
      require('../../assets/images/ilustraciones/onboarding-2.png'),
      require('../../assets/images/ilustraciones/onboarding-3.png'),
    ],
  },
} as const;

/** Proporciones (ancho ÷ alto) de las cabeceras. */
export const proporciones = { cabeceraLogin: 1536 / 977, cabeceraInicio: 1536 / 685, pieLogin: 1536 / 466, ilustracion: 800 / 500 } as const;
