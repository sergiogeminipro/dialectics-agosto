export const PRICE_IDS = {
  BASIC: 'price_1Te0qCJ5Ic4cfI9Bu0fLiMDu',   // Plan Estándar (5.10€/mes promo)
  PREMIUM: 'price_1Te0qWJ5Ic4cfI9B6JEs1UU7'  // Plan Premium AI (9.90€/mes promo)
};

// Enlaces de pago oficiales de Stripe. Se pueden configurar por variables de entorno (.env) para producción.
export const PAYMENT_LINKS = {
  BASIC: import.meta.env.VITE_STRIPE_LINK_BASIC || 'https://buy.stripe.com/9B67sM8EmdD1fDp4bRdwc00',
  PREMIUM_NORMAL: import.meta.env.VITE_STRIPE_LINK_PREMIUM_NORMAL || 'https://buy.stripe.com/14AbJ25sa56v76TfUzdwc02', // Reemplazar con enlace real sin trial si es en vivo
  PREMIUM_TRIAL: import.meta.env.VITE_STRIPE_LINK_PREMIUM_TRIAL || 'https://buy.stripe.com/8x200k07QcyXaj5gYDdwc01' // Enlace actual con 7 días de prueba
};

export const createCheckoutSession = async (priceId: string, userId: string, userEmail?: string, useTrial: boolean = false) => {
  console.log(`Iniciando checkout de Stripe para el precio: ${priceId}, usuario: ${userId}, trial: ${useTrial}`);

  /*
  =============================================================================
  OPCIÓN A (PRODUCCIÓN): Extensión "Run Subscription Payments with Stripe"
  =============================================================================
  Si prefieres utilizar la extensión de Firebase en el futuro, descomenta el código
  y vuelve a importar { loadStripe } de '@stripe/stripe-js'. El flujo usa documentos
  en Firestore:
  
  const isTrial = priceId === PRICE_IDS.PREMIUM;
  const docRef = await addDoc(collection(db, 'customers', userId, 'checkout_sessions'), {
    price: priceId,
    trial_period_days: isTrial ? 7 : 0,
    success_url: `${window.location.origin}/?checkout=success&tier=${isTrial ? 'premium' : 'basic'}`,
    cancel_url: `${window.location.origin}/?checkout=cancel`,
  });
  
  onSnapshot(docRef, (snap) => {
    const data = snap.data();
    if (data && data.sessionId) {
      loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY).then(stripe => {
        if (stripe) stripe.redirectToCheckout({ sessionId: data.sessionId });
      });
    }
  });
  =============================================================================
  */

  /*
  =============================================================================
  OPCIÓN B (ACTIVA - PORTAL DE ENLACES DE PAGO):
  =============================================================================
  Redirección directa a los Enlaces de Pago de Stripe. Resuelve el error de descontinuación
  de redirectToCheckout en el cliente sin requerir backend ni funciones en la nube.
  Pasa los metadatos necesarios para pre-llenar los campos y asociar el pago en base de datos.
  */
  try {
    const isPremium = priceId === PRICE_IDS.PREMIUM;
    let linkUrl = isPremium 
      ? (useTrial ? PAYMENT_LINKS.PREMIUM_TRIAL : PAYMENT_LINKS.PREMIUM_NORMAL) 
      : PAYMENT_LINKS.BASIC;

    // Agregar parámetros para pre-llenar el email y adjuntar el ID del usuario
    const params = new URLSearchParams();
    params.append('client_reference_id', userId);
    if (userEmail) {
      params.append('prefilled_email', userEmail);
    }

    const finalUrl = `${linkUrl}?${params.toString()}`;
    console.log(`Redirigiendo a: ${finalUrl}`);
    
    // Redirección directa del navegador
    window.location.href = finalUrl;
  } catch (err: any) {
    console.error('Error al redirigir al checkout:', err);
    alert(`Error al procesar el pago: ${err.message || err}`);
  }
};
