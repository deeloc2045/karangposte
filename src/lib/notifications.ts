import type { RequestStatus } from "@/types/database";

interface NotificationPayload {
  phone: string;
  citizenName: string;
  trackingCode: string;
  documentLabel: string;
  status: RequestStatus;
  adminNotes?: string | null;
}

const STATUS_MESSAGES: Record<RequestStatus, string> = {
  pending: "Votre demande a bien été enregistrée.",
  processing: "Votre dossier est en cours de traitement par l'état civil.",
  ready: "Bonne nouvelle ! Votre document est prêt et disponible au guichet de la Mairie de Karang Poste.",
  completed: "Votre document a été remis. Merci de votre confiance.",
  rejected: "Votre demande nécessite une correction. Veuillez consulter les détails sur le portail.",
};

/**
 * Envoie une notification SMS / WhatsApp au citoyen via l'API configurée
 * (Twilio ou passerelle SMS sénégalaise type Orange SMS API / Lamtakam).
 * Ne bloque jamais le flux principal si les clés ne sont pas configurées.
 */
export async function sendCitizenStatusNotification(
  payload: NotificationPayload
): Promise<{ sent: boolean; provider?: string; error?: string }> {
  const providerUrl = process.env.SMS_PROVIDER_URL;
  const apiKey = process.env.SMS_PROVIDER_API_KEY;

  const message = `[Mairie de Karang Poste] Bonjour ${payload.citizenName}, dossier ${payload.trackingCode} (${payload.documentLabel}) : ${STATUS_MESSAGES[payload.status]}${
    payload.adminNotes ? ` Note : ${payload.adminNotes}` : ""
  }`;

  if (!providerUrl || !apiKey) {
    console.info("[Notification simulée - SMS_PROVIDER_URL non configuré]", {
      to: payload.phone,
      message,
    });
    return { sent: false, provider: "mock" };
  }

  try {
    const response = await fetch(providerUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        to: payload.phone,
        from: process.env.WHATSAPP_NOTIFY_FROM || "MAIRIE_KARANG",
        message,
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      return { sent: false, provider: "external", error: text };
    }

    return { sent: true, provider: "external" };
  } catch (err) {
    return {
      sent: false,
      provider: "external",
      error: err instanceof Error ? err.message : "Erreur réseau notification",
    };
  }
}

export function generateTrackingCode(): string {
  const year = new Date().getFullYear();
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 4; i++) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `KP-${year}-${suffix}`;
}
