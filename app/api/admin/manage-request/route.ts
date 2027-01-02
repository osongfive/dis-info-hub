import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { createAdminClient } from '@/lib/supabase/server';
import { checkIsOwner, requireAdmin } from '@/lib/auth';
import { escapeHtml } from '@/lib/security';

export async function POST(req: Request) {
  try {
    // 1. Verify Authentication & RBAC using centralized utility
    const admin = await requireAdmin();

    // Admins approved through this route must not be able to approve others
    if (!checkIsOwner(admin)) {
      return NextResponse.json({ error: 'Only the main administrator can manage access requests.' }, { status: 403 });
    }

    const { requestId, action } = await req.json();

    if (!requestId || !action) {
      return NextResponse.json({ error: 'Missing requestId or action' }, { status: 400 });
    }

    if (action !== 'approve' && action !== 'deny') {
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    // Use centralized admin client for all privileged operations
    const supabaseAdmin = createAdminClient();


    // 2. Fetch Request Details
    const { data: request, error: fetchError } = await supabaseAdmin
      .from('admin_access_requests')
      .select('*')
      .eq('id', requestId)
      .single();

    if (fetchError || !request) {
      return NextResponse.json({ error: 'Request not found' }, { status: 404 });
    }

    // 3. Grant Role if Approved, before the request is marked as approved
    if (action === 'approve') {
      const email = String(request.email).trim().toLowerCase();
      let userId: string | undefined;
      let alreadyOwner = false;

      for (let page = 1; !userId; page++) {
        const { data, error: listError } = await supabaseAdmin.auth.admin.listUsers({ page, perPage: 1000 });
        if (listError) throw listError;
        if (data.users.length === 0) break;
        const account = data.users.find(u => u.email?.trim().toLowerCase() === email);
        userId = account?.id;
        alreadyOwner = checkIsOwner(account);
      }

      if (!userId) {
        return NextResponse.json(
          { error: `No account exists for ${request.email} yet. Create one in Supabase, then approve again.` },
          { status: 409 }
        );
      }

      // Writing "admin" over "owner" would leave nobody to approve requests
      if (!alreadyOwner) {
        const { error: roleError } = await supabaseAdmin.auth.admin.updateUserById(userId, {
          app_metadata: { role: 'admin' }
        });
        if (roleError) throw roleError;
      }
      console.log(`[APPROVAL] Granted admin role to ${request.email}`);
    }

    // 4. Update Status
    const newStatus = action === 'approve' ? 'approved' : 'denied';
    const { error: updateError } = await supabaseAdmin
      .from('admin_access_requests')
      .update({ status: newStatus })
      .eq('id', requestId);

    if (updateError) throw updateError;

    // 5. Send Email if Approved. A failed email does not undo the approval.
    if (action === 'approve') {
      let emailSent = false;
      const resendApiKey = process.env.RESEND_API_KEY;
      if (resendApiKey) {
        const resend = new Resend(resendApiKey);
        console.log(`[APPROVAL] Preparing to send acceptance email to: ${request.email}`);
        
      try {
        const { data, error: sendError } = await resend.emails.send({
          from: 'DIS Hub <onboarding@resend.dev>',
          to: request.email, // This is the requester's email from the database
          subject: 'Admin Access Approved - DIS Information Hub',
          html: `
            <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px;">
              <h2 style="color: #059669; margin-bottom: 16px;">Welcome to the Admin Team!</h2>
              <p style="color: #0f172a; font-size: 16px; font-weight: 500;">Hello ${escapeHtml(request.name)},</p>
              <p style="color: #64748b; font-size: 15px; line-height: 1.6;">
                Great news! Your request for administrative access to the <strong>DIS Information Hub</strong> has been reviewed and <strong>approved</strong>.
              </p>
              
              <div style="background: #f0fdf4; padding: 20px; border-radius: 8px; border: 1px solid #dcfce7; margin: 24px 0;">
                <p style="margin: 0; color: #166534; font-size: 14px;">
                  You can now log in to the admin portal and begin managing documents, policies, and AI search settings.
                </p>
              </div>

              <a href="${process.env.NEXT_PUBLIC_SITE_URL || 'https://v0-school-knowledge-search.vercel.app'}/auth/login" 
                 style="display: inline-block; background: #0f172a; color: #ffffff; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: 600; margin-bottom: 24px;">
                Access Admin Portal
              </a>

              <div style="border-top: 1px solid #e2e8f0; padding-top: 16px; margin-top: 32px;">
                <p style="font-size: 12px; color: #94a3b8; text-align: center;">
                  Internal system notification for ${escapeHtml(request.email)}. If you have any questions, please contact the system administrator.
                </p>
              </div>
            </div>
          `
        });

        if (sendError) {
          console.error('[APPROVAL] Resend Error:', sendError);
        } else {
          emailSent = true;
          console.log('[APPROVAL] Acceptance email sent successfully:', data?.id);
        }
      } catch (err) {
        console.error('[APPROVAL] Failed to execute send call:', err);
      }
      }

      return NextResponse.json({ success: true, status: newStatus, emailSent });
    }

    return NextResponse.json({ success: true, status: newStatus });
  } catch (error: any) {
    console.error('Error in manage-request API:', error);
    const status = error.message?.startsWith('Unauthorized') ? 403 : 500;
    return NextResponse.json({ error: error.message }, { status });
  }
}
