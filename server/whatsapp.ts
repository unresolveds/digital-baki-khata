/**
 * WhatsApp Notification Service
 * Based on Twilio WhatsApp API integration with automatic fallback to WhatsApp Direct Web/App URLs.
 */

export interface WhatsAppSendResult {
  success: boolean;
  simulated?: boolean;
  messageId?: string;
  toPhone: string;
  message: string;
  waDirectUrl: string;
  error?: string;
}

export function formatPhoneNumber(phone: string): { cleanDigits: string; international: string } {
  let cleaned = phone.replace(/[^0-9+]/g, '');
  if (cleaned.startsWith('01') && cleaned.length === 11) {
    // Bangladesh mobile standard 01XXXXXXXXX -> 8801XXXXXXXXX
    cleaned = '88' + cleaned;
  } else if (cleaned.startsWith('+8801')) {
    cleaned = cleaned.substring(1);
  } else if (cleaned.startsWith('+')) {
    cleaned = cleaned.substring(1);
  }

  const cleanDigits = cleaned;
  const international = '+' + cleaned;
  return { cleanDigits, international };
}

export async function sendWhatsAppNotification(toPhone: string, message: string): Promise<WhatsAppSendResult> {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const fromWhatsApp = process.env.TWILIO_WHATSAPP_NUMBER || 'whatsapp:+14155238886';

  const { cleanDigits, international } = formatPhoneNumber(toPhone);
  const waDirectUrl = `https://wa.me/${cleanDigits}?text=${encodeURIComponent(message)}`;

  if (!accountSid || !authToken) {
    console.log(`[WhatsApp Simulator] Notification triggered for: ${international}`);
    console.log(`[Message Content]:\n${message}`);
    return {
      success: true,
      simulated: true,
      toPhone: international,
      message,
      waDirectUrl
    };
  }

  try {
    const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`, {
      method: 'POST',
      headers: {
        'Authorization': 'Basic ' + Buffer.from(`${accountSid}:${authToken}`).toString('base64'),
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        From: fromWhatsApp,
        To: `whatsapp:${international}`,
        Body: message
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.warn('Twilio WhatsApp API responded with non-ok status:', response.statusText, errorText);
      return {
        success: false,
        error: `${response.statusText} (${errorText})`,
        toPhone: international,
        message,
        waDirectUrl
      };
    }

    const data = await response.json();
    return {
      success: true,
      simulated: false,
      messageId: data.sid,
      toPhone: international,
      message,
      waDirectUrl
    };
  } catch (err: any) {
    console.error('Error invoking Twilio API:', err.message);
    return {
      success: false,
      error: err.message || 'Network error sending WhatsApp',
      toPhone: international,
      message,
      waDirectUrl
    };
  }
}
