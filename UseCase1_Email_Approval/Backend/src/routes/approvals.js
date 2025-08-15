const express = require('express');
const Approval = require('../Models/approval')
const { generateActionTokens, verifyActionToken, generateTokenHash } = require('../utils/tokens');
const { sendApprovalEmail } = require('../utils/email');
 
const router = express.Router();
 
/**
 * POST /api/approvals - Create a new approval request
 */
router.post('/', async (req, res) => {
  try {
    const { title, description, approverEmail } = req.body;
 
    // Basic validation
    if (!title || !approverEmail) {
      return res.status(400).json({
        error: 'Title and approver email are required',
        code: 'MISSING_REQUIRED_FIELDS'
      });
    }
 
    if (title.length > 200) {
      return res.status(400).json({
        error: 'Title must be 200 characters or less',
        code: 'TITLE_TOO_LONG'
      });
    }
 
    // Create approval record
    const approval = new Approval({
      title: title.trim(),
      description: description?.trim(),
      approverEmail: approverEmail.toLowerCase().trim()
    });
 console.log(approval,"appp")
    // Generate action tokens
    const { tokens, hashes } = generateActionTokens(approval._id);
    approval.tokens = hashes;
 
    // Save to database
    await approval.save();
 
    // Send email (non-blocking)
    const emailResult = await sendApprovalEmail(approval, tokens);
 console.log(emailResult,"EMAIL")
    res.status(201).json({
      success: true,
      approval: {
        id: approval._id,
        title: approval.title,
        description: approval.description,
        approverEmail: approval.approverEmail,
        status: approval.status,
        createdAt: approval.createdAt,
        expiresAt: approval.expiresAt
      },
      email: {
        sent: emailResult.success,
        previewUrl: emailResult.previewUrl,
        actionLinks: emailResult.actionLinks,
        error: emailResult.error
      }
    });
 
  } catch (error) {
    console.error('Create approval error:', error);
    
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        error: 'Validation failed',
        details: Object.values(error.errors).map(err => err.message),
        code: 'VALIDATION_ERROR'
      });
    }
 
    res.status(500).json({
      error: 'Internal server error',
      code: 'INTERNAL_ERROR'
    });
  }
});
 
/**
 * GET /api/approvals - List approvals (with optional filtering)
 */
router.get('/', async (req, res) => {
  try {
    const { status, approverEmail, limit = 50, offset = 0 } = req.query;
    
    const query = {};
    if (status) query.status = status;
    if (approverEmail) query.approverEmail = approverEmail.toLowerCase();
 
    const approvals = await Approval.find(query)
      .select('-tokens') // Don't expose token hashes
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(offset));
 
    const total = await Approval.countDocuments(query);
 
    res.json({
      success: true,
      approvals,
      pagination: {
        total,
        limit: parseInt(limit),
        offset: parseInt(offset),
        hasMore: total > parseInt(offset) + parseInt(limit)
      }
    });
 
  } catch (error) {
    console.error('List approvals error:', error);
    res.status(500).json({
      error: 'Internal server error',
      code: 'INTERNAL_ERROR'
    });
  }
});
 
/**
 * GET /api/approvals/:id - Get single approval
 */
router.get('/:id', async (req, res) => {
  console.log(req.params.id)
  try {
    const approval = await Approval.findById(req.params.id).select('-tokens');
    
    if (!approval) {
      return res.status(404).json({
        error: 'Approval not found',
        code: 'NOT_FOUND'
      });
    }
 
    res.json({
      success: true,
      approval
    });
 
  } catch (error) {
    console.error('Get approval error:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        error: 'Invalid approval ID',
        code: 'INVALID_ID'
      });
    }
 
    res.status(500).json({
      error: 'Internal server error',
      code: 'INTERNAL_ERROR'
    });
  }
});
 
/**
 * GET /api/approvals/action - Process email action (approve/reject/hold)
 */
router.get('/action', async (req, res) => {
  try {
    const { token } = req.query;
 
    if (!token) {
      return res.status(400).send(generateErrorPage('No token provided', 'MISSING_TOKEN'));
    }
 
    // Verify token
    let decoded;
    try {
      decoded = verifyActionToken(token);
    } catch (error) {
      return res.status(400).send(generateErrorPage(error.message, 'INVALID_TOKEN'));
    }
 
    // Find approval
    const approval = await Approval.findById(decoded.approvalId);
    if (!approval) {
      return res.status(404).send(generateErrorPage('Approval request not found', 'NOT_FOUND'));
    }
 
    // Check if approval is already processed
    if (approval.status !== 'Pending') {
      return res.status(400).send(generateErrorPage(
        `This approval has already been ${approval.status.toLowerCase()}`,
        'ALREADY_PROCESSED'
      ));
    }
 
    // Check if approval has expired
    if (new Date() > approval.expiresAt) {
      return res.status(400).send(generateErrorPage('This approval request has expired', 'EXPIRED'));
    }
 
    // Check if token has been used
    const tokenHash = generateTokenHash(token);
    const actionToken = approval.tokens[decoded.action];
    
    if (!actionToken || actionToken.hash !== tokenHash) {
      return res.status(400).send(generateErrorPage('Invalid or corrupted token', 'INVALID_TOKEN'));
    }
 
    if (actionToken.used) {
      return res.status(400).send(generateErrorPage('This action has already been used', 'TOKEN_USED'));
    }
 
    // Process the action
    const statusMap = {
      approve: 'Approved',
      reject: 'Rejected',
      hold: 'On Hold'
    };
 
    approval.status = statusMap[decoded.action];
    approval.tokens[decoded.action].used = true;
    await approval.save();
 
    // Return success page
    res.send(generateSuccessPage(approval, decoded.action));
 
  } catch (error) {
    console.error('Process action error:', error);
    res.status(500).send(generateErrorPage('Internal server error', 'INTERNAL_ERROR'));
  }
});
 
/**
 * Generate success confirmation page
 */
function generateSuccessPage(approval, action) {
  const actionText = {
    approve: 'approved',
    reject: 'rejected', 
    hold: 'put on hold'
  };
 
  const statusColors = {
    approve: '#28a745',
    reject: '#dc3545',
    hold: '#ffc107'
  };
 
  return `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Action Confirmed</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: ${statusColors[action]}; color: white; padding: 20px; border-radius: 8px; text-align: center; margin-bottom: 20px;">
            <h1 style="margin: 0; font-size: 24px;">✓ Action Confirmed</h1>
        </div>
        
        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px;">
            <h2 style="color: #2c3e50; margin-top: 0;">Request ${actionText[action].toUpperCase()}</h2>
            <p><strong>Title:</strong> ${approval.title}</p>
            ${approval.description ? `<p><strong>Description:</strong> ${approval.description}</p>` : ''}
            <p><strong>Status:</strong> ${approval.status}</p>
            <p><strong>Processed:</strong> ${new Date().toLocaleString()}</p>
        </div>
        
        <div style="margin-top: 20px; text-align: center;">
            <p style="color: #6c757d;">This action has been recorded. You can safely close this page.</p>
        </div>
    </body>
    </html>
  `;
}
 
/**
 * Generate error page
 */
function generateErrorPage(message, code) {
  return `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Error</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: #dc3545; color: white; padding: 20px; border-radius: 8px; text-align: center; margin-bottom: 20px;">
            <h1 style="margin: 0; font-size: 24px;">✗ Error</h1>
        </div>
        
        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; text-align: center;">
            <h2 style="color: #dc3545; margin-top: 0;">Unable to Process Request</h2>
            <p style="font-size: 16px; margin: 20px 0;">${message}</p>
            <p style="font-size: 12px; color: #6c757d;">Error Code: ${code}</p>
        </div>
        
        <div style="margin-top: 20px; text-align: center;">
            <p style="color: #6c757d;">Please contact support if you believe this is an error.</p>
        </div>
    </body>
    </html>
  `;
}
 
module.exports = router;
 