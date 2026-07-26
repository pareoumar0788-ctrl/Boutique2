/**
 * Module de paiement Mobile Money.
 *
 * Ce fichier centralise l'intégration avec les opérateurs (Orange Money, MTN MoMo, Wave).
 * Pour l'instant, les fonctions sont des SIMULATIONS : elles ne déclenchent aucun vrai
 * paiement. Pour activer les paiements réels, il faut :
 *
 * 1. Créer un compte marchand chez l'opérateur choisi et obtenir des identifiants API
 *    (client_id / client_secret / merchant_code selon l'opérateur).
 * 2. Renseigner ces identifiants dans des variables d'environnement (.env) :
 *      ORANGE_MONEY_API_KEY=...
 *      MTN_MOMO_API_KEY=...
 *      WAVE_API_KEY=...
 * 3. Remplacer le corps de `initiateMobileMoneyPayment` ci-dessous par un vrai appel
 *    à l'API REST de l'opérateur (généralement : POST vers leur endpoint "collection"
 *    avec le montant et le numéro de téléphone, puis écoute d'un webhook de confirmation).
 * 4. Ajouter une route API (ex: /api/webhooks/mobile-money) qui reçoit la confirmation
 *    de paiement de l'opérateur et met à jour automatiquement le statut de la commande
 *    (actuellement, cette mise à jour se fait manuellement depuis le back-office).
 */

export type MobileMoneyOperator = "ORANGE" | "MTN" | "WAVE";

export interface PaymentRequestResult {
  success: boolean;
  message: string;
  reference: string;
}

export async function initiateMobileMoneyPayment(
  operator: MobileMoneyOperator,
  // Ces paramètres sont conservés pour la future intégration réelle (voir commentaire ci-dessus),
  // même si la simulation actuelle ne les utilise pas encore.
  _phone: string,
  _amount: number
): Promise<PaymentRequestResult> {
  // --- SIMULATION ---
  // À remplacer par un vrai appel API. Exemple de structure attendue plus tard :
  //
  // const response = await fetch("https://api.orange.com/orange-money-webpay/...", {
  //   method: "POST",
  //   headers: { Authorization: `Bearer ${process.env.ORANGE_MONEY_API_KEY}` },
  //   body: JSON.stringify({ amount, msisdn: phone }),
  // });

  const reference = `SIM-${operator}-${Date.now()}`;
  return {
    success: true,
    message:
      "Simulation : en production, le client recevrait ici une notification USSD sur son téléphone pour valider le paiement.",
    reference,
  };
}
