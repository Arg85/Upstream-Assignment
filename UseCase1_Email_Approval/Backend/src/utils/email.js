const nodemailer = require('nodemailer');
 
// Create transporter (using Ethereal for testing)
const createTransporter = async () => {
 
    // Create test account for development
    const testAccount = await nodemailer.createTestAccount();
    return nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
};
 
/**
 * Generate email HTML with action buttons
 */
function generateApprovalEmailHTML(approval, actionLinks) {
  const buttonStyle = `
    padding: 12px 24px;
    margin: 8px;
    border: none;
    border-radius: 6px;
    color: white;
    font-size: 14px;
    font-weight: bold;
    text-decoration: none;
    display: inline-block;
    min-width: 100px;
    text-align: center;
  `;
 
  return `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Approval Request</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
            <h2 style="color: #2c3e50; margin-top: 0;">Approval Request</h2>
            <h3 style="color: #34495e;">${approval.title}</h3>
            ${approval.description ? `<p style="margin: 16px 0;"><strong>Description:</strong><br>${approval.description}</p>` : ''}
            <p style="margin: 16px 0;"><strong>Created:</strong> ${new Date(approval.createdAt).toLocaleString()}</p>
            <p style="margin: 16px 0;"><strong>Expires:</strong> ${new Date(approval.expiresAt).toLocaleString()}</p>
        </div>
 
        <div style="background: white; padding: 20px; border: 2px solid #e9ecef; border-radius: 8px; text-align: center;">
            <p style="margin-bottom: 20px; font-size: 16px;">Please choose your action:</p>
            
            <div style="margin: 20px 0;">
                <a href="${actionLinks.approve}" 
                   style="${buttonStyle} background-color: #28a745;">
                    ✓ APPROVE
                </a>
                <a href="${actionLinks.reject}" 
                   style="${buttonStyle} background-color: #dc3545;">
                    ✗ REJECT
                </a>
                <a href="${actionLinks.hold}" 
                   style="${buttonStyle} background-color: #ffc107; color: #212529;">
                    ⏸ HOLD
                </a>
            </div>
            
            <p style="font-size: 12px; color: #6c757d; margin-top: 20px;">
                This request will expire in 24 hours. Each action can only be used once.
            </p>
        </div>
 
        <div style="margin-top: 20px; padding: 15px; background: #f8f9fa; border-radius: 6px; font-size: 12px; color: #6c757d;">
            <p>This is an automated message from the Upstream Approval System.</p>
            <p><strong>Security Notice:</strong> These links are single-use and will expire. Do not forward this email.</p>
        </div>
    </body>
    </html>
  `;
}
 
/**
 * Send approval email
 */
async function sendApprovalEmail(approval, actionTokens) {
  try {
    const transporter = await createTransporter();
    
    // Build action links
    const baseUrl = process.env.BASE_URL || 'http://localhost:3001';
    const actionLinks = {
      approve: `${baseUrl}/api/approvals/action?token=${actionTokens.approve}`,
      reject: `${baseUrl}/api/approvals/action?token=${actionTokens.reject}`,
      hold: `${baseUrl}/api/approvals/action?token=${actionTokens.hold}`
    };
 
    const mailOptions = {
      from: '"Upstream Approval System" <no-reply@upstream.com>',
      to: approval.approverEmail,
      subject: `Approval Required: ${approval.title}`,
      html: generateApprovalEmailHTML(approval, actionLinks)
    };
 
    const result = await transporter.sendMail(mailOptions);
    
    // Log preview URL for Ethereal testing
    // if (result.messageId && process.env.NODE_ENV !== 'production') {
    //   const previewUrl = nodemailer.getTestMessageUrl(result);
    //   console.log('📧 Email sent successfully!');
    //   console.log('📧 Preview URL:', previewUrl);
    //   console.log('📧 Action Links:');
    //   console.log('   Approve:', actionLinks.approve);
    //   console.log('   Reject:', actionLinks.reject);
    //   console.log('   Hold:', actionLinks.hold);
    // }
 
    return {
      success: true,
      messageId: result.messageId,
      previewUrl: nodemailer.getTestMessageUrl(result),
      actionLinks
    };
  } catch (error) {
    console.error('Email sending failed:', error);
    return {
      success: false,
      error: error.message,
      actionLinks: null
    };
  }
}
 
module.exports = {
  sendApprovalEmail,
  generateApprovalEmailHTML
};

 