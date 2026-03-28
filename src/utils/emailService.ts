/**
 * Email Delivery Service Module
 *
 * In a production environment, this module should call your backend API endpoint
 * which will securely use an SMTP server or an Email Provider (e.g., SendGrid, Resend, AWS SES).
 *
 * NOTE: NEVER embed SMTP credentials or Secret API keys directly in the frontend codebase.
 * It is extremely insecure.
 */

interface SendEmailParams {
  to: string;
  subject: string;
  body: string;
}

export const sendEmail = async ({ to, subject, body }: SendEmailParams): Promise<boolean> => {
  try {
    const apiUrl = import.meta.env.VITE_EMAIL_API_URL;
    const apiKey = import.meta.env.VITE_EMAIL_API_KEY;

    // Fallback to simulated sending if API is not configured (e.g., in local dev)
    if (!apiUrl) {
      console.log('📧 [MOCK EMAIL DELIVERY]');
      console.log(`To: ${to}`);
      console.log(`Subject: ${subject}`);
      console.log(`Body: ${body}`);
      console.log('--------------------------------------------------');
      console.log('💡 Tip: Configure VITE_EMAIL_API_URL in your .env file to enable real email sending.');

      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 500));
      return true;
    }

    // Call the actual email sending endpoint
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(apiKey ? { 'Authorization': `Bearer ${apiKey}` } : {})
      },
      body: JSON.stringify({
        recipient: to,
        subject,
        message: body
      })
    });

    if (!response.ok) {
      console.error(`Email sending failed with status ${response.status}: ${await response.text()}`);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Failed to send email:', error);
    return false;
  }
};
