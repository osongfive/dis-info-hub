import { type NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { rateLimit } from '@/lib/rate-limit';
import { escapeHtml } from '@/lib/security';

export async function POST(req: NextRequest) {
  try {
    const { success, reset } = rateLimit(req, { limit: 5, windowMs: 3600000 });
    if (!success) {
      return NextResponse.json(
        { error: 'Too many privacy requests. Please try again later.' },
        {
          status: 429,
          headers: { 'Retry-After': Math.ceil((reset - Date.now()) / 1000).toString() }
        }
      );
    }

    const { name, email, requestType, details } = await req.json();

    if (!name || !email || !requestType) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (typeof name !== 'string' || typeof email !== 'string' || typeof requestType !== 'string') {
      return NextResponse.json({ error: 'Invalid field format' }, { status: 400 });
    }

    const resendApiKey = process.env.RESEND_API_KEY;
    if (!resendApiKey) {
      console.error('Privacy Request received but no RESEND_API_KEY configured');
      return NextResponse.json({ error: 'Email service is not configured' }, { status: 503 });
    }

    const resend = new Resend(resendApiKey);
    
    // We send emails to the default ADMIN_EMAIL or info@dis.sc.kr fallback
    const targetEmail = process.env.ADMIN_EMAIL || 'info@dis.sc.kr';

    // Send email to the school admin
    const { error: sendError } = await resend.emails.send({
      from: 'DIS Privacy <onboarding@resend.dev>',
      to: targetEmail,
      subject: `New Privacy Request: ${requestType.replace(/[\r\n]+/g, ' ')}`,
      html: `
        <h2>Privacy Data Request</h2>
        <p><strong>Requester:</strong> ${escapeHtml(name)} (${escapeHtml(email)})</p>
        <p><strong>Type:</strong> ${escapeHtml(requestType)}</p>
        <p><strong>Details:</strong></p>
        <blockquote>${escapeHtml(details || 'No additional details provided.')}</blockquote>
        <br />
        <p><small>Submitted via the DIS Information Hub Privacy Form.</small></p>
      `
    });

    if (sendError) {
      console.error('[PRIVACY REQUEST] Resend Error:', sendError);
      return NextResponse.json({ error: 'Failed to send the request' }, { status: 502 });
    }

    // Send confirmation to the requester. The school already has the request, so a failure is only logged.
    try {
      const { error: confirmError } = await resend.emails.send({
        from: 'DIS Privacy <onboarding@resend.dev>',
        to: email,
        subject: `Confirmation: Your Privacy Request received`,
        html: `
          <h2>Request Received</h2>
          <p>Hello ${escapeHtml(name)},</p>
          <p>This is an automated confirmation that Daegu International School has received your data privacy request regarding: <strong>${escapeHtml(requestType)}</strong>.</p>
          <p>As per the Personal Information Protection Act (PIPA), we will process your request and respond within 10 business days.</p>
          <br />
          <p>Best regards,<br/>Daegu International School</p>
        `
      });

      if (confirmError) console.error('[PRIVACY REQUEST] Confirmation email failed:', confirmError);
    } catch (err) {
      console.error('[PRIVACY REQUEST] Confirmation email failed:', err);
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error handling privacy request:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
