import { Resend } from "resend";

interface LeadConfirmationInput {
  email: string;
}

export async function sendLeadConfirmation({
  email,
}: LeadConfirmationInput): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;

  if (!apiKey || !from) {
    console.warn("Email service is not configured. Skipping email.");
    return false;
  }

  try {
    const resend = new Resend(apiKey);

    const { error } = await resend.emails.send({
      from,
      to: email,
      subject: "Thanks for trying TokenTuner!",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 560px; margin: auto;">
          <h2>Thanks for trying TokenTuner!</h2>
          <p>Your workload has been submitted successfully.</p>
          <p>We appreciate your interest in optimizing your LLM costs.</p>
          <p>Keep tuning,<br />The TokenTuner Team</p>
        </div>
      `,
    });

    if (error) {
      console.error("Resend email error:", error);
      return false;
    }

    return true;
  } catch (error) {
    console.error("Failed to send confirmation email:", error);
    return false;
  }
}
