const { onDocumentCreated } = require('firebase-functions/v2/firestore');
const { setGlobalOptions } = require('firebase-functions/v2');
const admin = require('firebase-admin');
const { Resend } = require('resend');

admin.initializeApp();
setGlobalOptions({ region: 'asia-southeast1', maxInstances: 10 });

const resendApiKey = process.env.RESEND_API_KEY;
const notificationFrom = process.env.NOTIFICATION_FROM || 'CRM <no-reply@example.com>';
const adminEmail = process.env.ADMIN_EMAIL;
const resend = resendApiKey ? new Resend(resendApiKey) : null;

exports.emailAdminOnNotification = onDocumentCreated('notifications/{notificationId}', async (event) => {
  const data = event.data.data();
  if (!data || !adminEmail || !resend) {
    console.log('Missing email config, skipped sending');
    return;
  }

  const subject = `[CRM] ${data.type || 'Notification'}`;
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:24px;border:1px solid #eee;border-radius:16px;">
      <h2 style="margin-top:0;">CRM Notification</h2>
      <p><strong>ประเภท:</strong> ${data.type || '-'}</p>
      <p><strong>ข้อความ:</strong> ${data.message || '-'}</p>
      <p><strong>ผู้กระทำ:</strong> ${data.createdByName || '-'}</p>
      <p><strong>เวลาบันทึก:</strong> ${new Date().toLocaleString('th-TH')}</p>
    </div>
  `;

  await resend.emails.send({
    from: notificationFrom,
    to: [adminEmail],
    subject,
    html
  });
});
