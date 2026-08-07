export interface PolicySection {
  title: string;
  content: string[];
}

export const PRIVACY_POLICY: PolicySection[] = [
  {
    title: "1. Introducción",
    content: [
      "Bienvenido a Dialectics AI. Nos comprometemos a proteger y respetar su privacidad. Esta Política de Privacidad describe cómo recopilamos, utilizamos, almacenamos y protegemos su información personal al utilizar nuestra plataforma de aprendizaje de idiomas y tutoría con Inteligencia Artificial."
    ]
  },
  {
    title: "2. Información que Recopilamos",
    content: [
      "Para ofrecerle una experiencia personalizada de aprendizaje, Dialectics AI recopila la siguiente información:",
      "• Datos de Registro: Nombre, dirección de correo electrónico y contraseña al crear una cuenta.",
      "• Registros de Voz: Grabaciones de audio temporales generadas cuando realiza ejercicios de práctica oral o pronunciación.",
      "• Diálogos con la IA: Las transcripciones de texto e historial de chats generados en sus conversaciones con el Tutor Maestro IA.",
      "• Progreso y Rendimiento: Estadísticas de su avance, que incluyen niveles, XP (puntos de experiencia), rachas diarias, metas de estudio y respuestas a ejercicios de escritura."
    ]
  },
  {
    title: "3. Uso de sus Datos y la Inteligencia Artificial",
    content: [
      "Utilizamos la información recopilada con los siguientes fines exclusivos:",
      "• Procesar y responder a sus consultas de forma conversacional utilizando modelos avanzados de IA (como las APIs seguras de Google Gemini).",
      "• Evaluar y dar retroalimentación interactiva sobre su pronunciación y gramática en tiempo real.",
      "• Sincronizar su progreso de aprendizaje en la nube para que pueda acceder desde cualquier dispositivo.",
      "• Administrar y personalizar sus metas de estudio diarias.",
      "Garantizamos que sus grabaciones de voz y transcripciones de diálogos no se venden a terceros ni se utilizan para publicidad. El procesamiento con IA se realiza bajo estrictos acuerdos de privacidad de datos."
    ]
  },
  {
    title: "4. Proveedores y Almacenamiento Seguro",
    content: [
      "• Google Firebase: Su perfil de usuario, progreso de aprendizaje y configuración se almacenan de forma segura en las bases de datos de Firebase, protegidas por reglas de seguridad y autenticación avanzada.",
      "• Stripe: Todos los pagos, suscripciones y facturaciones se gestionan de forma segura y directa a través de Stripe. Dialectics AI no almacena ni procesa la información de sus tarjetas de crédito o débito directamente."
    ]
  },
  {
    title: "5. Sus Derechos sobre los Datos",
    content: [
      "Usted tiene el control absoluto de su información. En cualquier momento puede:",
      "• Solicitar una copia de sus datos de progreso mediante la función de 'Snapshot Backup' disponible en la plataforma.",
      "• Solicitar la rectificación o corrección de sus datos de perfil.",
      "• Eliminar su cuenta y borrar de manera permanente todos sus datos de progreso de nuestras bases de datos en la nube contactando a soporte."
    ]
  },
  {
    title: "6. Modificaciones de la Política",
    content: [
      "Nos reservamos el derecho de actualizar esta Política de Privacidad de Datos en cualquier momento para adaptarla a mejoras en nuestros servicios de IA o cambios legales. Le notificaremos cualquier cambio sustancial publicándolo dentro de la aplicación."
    ]
  }
];
