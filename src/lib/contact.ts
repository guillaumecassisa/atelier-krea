/** Adresse de contact publique (redirigée vers la boîte personnelle de l'atelier chez OVH). */
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "contact@ateliercrea.fr";
/** Les demandes du formulaire sont transmises par e-mail via FormSubmit, comme sur K-Reau. */
export const FORM_ENDPOINT = `https://formsubmit.co/ajax/${CONTACT_EMAIL}`;
