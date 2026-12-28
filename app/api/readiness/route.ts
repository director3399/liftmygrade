import { NextResponse } from "next/server";
import { sendEmail } from "@/lib/mail";
import { getPostHogClient, getPostHogRequestContext } from "@/lib/posthog-server";
import { logToPostHog } from "@/lib/posthog-logs";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      fullName,
      email,
      dialCode,
      phone,
      studyLevel,
      country,
      subject,
      goal,
      stream,
      scoreType,
      scoreValue,
      publications,
      budget,
    } = body;

    if (!fullName || !email || !phone) {
      return NextResponse.json(
        { error: "Required fields are missing" },
        { status: 400 }
      );
    }

    const { success, data, error } = await sendEmail({
      to: "info@liftmygrade.com",
      subject: `New Readiness Form Request from ${fullName}`,
      html: `
        <div style="font-family: 'Inter', 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 650px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e5e7eb; border-top: 6px solid #2563eb; border-bottom: 6px solid #2563eb; padding: 0;">
          
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="padding: 30px 40px 20px; border-bottom: 1px solid #f3f4f6;">
            <tr>
              <td align="left" valign="middle">
                <img src="https://raw.githubusercontent.com/Naitik2408/liftmygrade/main/public/logo-3.webp" alt="LiftmyGrade" width="140" style="display: block; max-width: 140px; height: auto;" />
              </td>
              <td align="right" valign="middle" style="font-size: 12px; color: #6b7280; line-height: 1.6;">
                <strong style="color: #111827;">www.liftmygrade.com</strong><br />
                Automated Notification
              </td>
            </tr>
          </table>

          <div style="padding: 40px;">
            <h1 style="margin: 0 0 25px; font-size: 22px; color: #111827; letter-spacing: -0.5px;">New Readiness Assessment Submission</h1>
            
            <p style="margin: 0 0 30px; font-size: 15px; color: #4b5563; line-height: 1.6;">
              A new readiness assessment has been submitted by <strong>${fullName}</strong>. Please review the profile details below.
            </p>

            <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 40px;">
              <tr>
                <td align="left">
                  <a href="tel:${dialCode}${phone.replace(/\D/g, '')}" style="display: inline-block; background-color: #2563eb; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-size: 14px; font-weight: 600; margin-right: 10px;">📞 Call Lead</a>
                  <a href="mailto:${email}" style="display: inline-block; background-color: #f3f4f6; color: #111827; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-size: 14px; font-weight: 600;">✉️ Email Lead</a>
                </td>
              </tr>
            </table>

            <h3 style="margin: 0 0 15px; font-size: 14px; color: #6b7280; text-transform: uppercase; letter-spacing: 1px;">Personal Details</h3>
            <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 30px; font-size: 15px;">
              <tr><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; color: #6b7280; width: 140px;"><strong>Full Name</strong></td><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; color: #111827;">${fullName}</td></tr>
              <tr><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; color: #6b7280;"><strong>Email</strong></td><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; color: #111827;"><a href="mailto:${email}" style="color: #2563eb; text-decoration: none;">${email}</a></td></tr>
              <tr><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; color: #6b7280;"><strong>Phone</strong></td><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; color: #111827;">${dialCode} ${phone}</td></tr>
            </table>

            <h3 style="margin: 0 0 15px; font-size: 14px; color: #6b7280; text-transform: uppercase; letter-spacing: 1px;">Study Plan</h3>
            <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 30px; font-size: 15px;">
              <tr><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; color: #6b7280; width: 140px;"><strong>Study Level</strong></td><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; color: #111827;">${studyLevel}</td></tr>
              <tr><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; color: #6b7280;"><strong>Target Country</strong></td><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; color: #111827;">${country}</td></tr>
              <tr><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; color: #6b7280;"><strong>Subject/Field</strong></td><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; color: #111827;">${subject}</td></tr>
              <tr><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; color: #6b7280;"><strong>Primary Goal</strong></td><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; color: #111827;">${goal}</td></tr>
            </table>

            <h3 style="margin: 0 0 15px; font-size: 14px; color: #6b7280; text-transform: uppercase; letter-spacing: 1px;">Background & Budget</h3>
            <table width="100%" cellpadding="0" cellspacing="0" border="0" style="font-size: 15px;">
              ${stream ? `<tr><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; color: #6b7280; width: 140px;"><strong>Class 11/12 Stream</strong></td><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; color: #111827;">${stream}</td></tr>` : ""}
              ${scoreType && scoreValue ? `<tr><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; color: #6b7280; width: 140px;"><strong>Bachelor's Score</strong></td><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; color: #111827;">${scoreValue} (${scoreType})</td></tr>` : ""}
              ${publications ? `<tr><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; color: #6b7280; width: 140px;"><strong>Publications</strong></td><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; color: #111827;">${publications}</td></tr>` : ""}
              <tr><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; color: #6b7280; width: 140px;"><strong>Budget Preference</strong></td><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; color: #111827;">${budget}</td></tr>
            </table>

            <div style="margin-top: 50px; padding-top: 20px; border-top: 1px solid #f3f4f6;">
              <p style="margin: 0; font-size: 14px; color: #4b5563;">Best regards,</p>
              <img src="https://raw.githubusercontent.com/Naitik2408/liftmygrade/main/public/logo-3.webp" alt="LiftmyGrade Signature" width="100" style="display: block; margin: 15px 0 5px;" />
              <p style="margin: 0; font-size: 12px; color: #9ca3af; font-weight: 500;">Automated Dispatch System</p>
            </div>
          </div>
        </div>
      `,
    });

    if (!success) {
      logToPostHog(req, "error", "readiness lead email failed", { route: "/api/readiness" });
      return NextResponse.json({ error }, { status: 500 });
    }

    logToPostHog(req, "info", "readiness lead email sent", { route: "/api/readiness" });

    const posthog = getPostHogClient();
    const context = getPostHogRequestContext(req);
    posthog?.capture({
      distinctId: context.distinctId,
      event: "readiness_assessment_submitted",
      properties: {
        ...context.properties,
        study_level: studyLevel,
        country,
        subject,
        goal,
        budget,
      },
    });
    await posthog?.flush().catch(() => {});

    // Send confirmation email to the user
    await sendEmail({
      to: email,
      subject: "Application Received - LiftmyGrade",
      html: `
        <div style="font-family: 'Inter', 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #ffffff; padding: 40px 20px;">
          <img src="https://raw.githubusercontent.com/Naitik2408/liftmygrade/main/public/logo-3.webp" alt="LiftmyGrade" width="150" style="display: block; margin-bottom: 30px;" />
          <h2 style="color: #111827; font-size: 24px; margin-bottom: 20px;">We've received your application!</h2>
          <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin-bottom: 20px;">
            Hi ${fullName.split(" ")[0]},
          </p>
          <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin-bottom: 20px;">
            Thank you for reaching out to LiftmyGrade. We have successfully received your readiness assessment submission.
          </p>
          <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin-bottom: 30px;">
            Our expert mentors are reviewing your profile and will get back to you within <strong>48 hours</strong> with a personalized pathway.
          </p>
          <div style="border-top: 1px solid #e5e7eb; padding-top: 30px;">
            <p style="color: #6b7280; font-size: 14px; margin-bottom: 5px;">Best regards,</p>
            <p style="color: #111827; font-size: 16px; font-weight: 600; margin: 0;">The LiftmyGrade Team</p>
            <p style="color: #2563eb; font-size: 14px; margin-top: 5px;"><a href="https://www.liftmygrade.com" style="color: #2563eb; text-decoration: none;">www.liftmygrade.com</a></p>
          </div>
        </div>
      `,
    });

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error("Readiness API Route Error:", error);
    logToPostHog(req, "error", "readiness request failed", {
      route: "/api/readiness",
      error_type: error instanceof Error ? error.name : "unknown",
    });
    // A JSON parse error quotes the request body, which holds form fields
    if (!(error instanceof SyntaxError)) {
      await getPostHogClient()
        ?.captureExceptionImmediate(error, getPostHogRequestContext(req))
        .catch(() => {});
    }
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
