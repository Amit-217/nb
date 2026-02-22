import transporter from '../config/mailer.js';

export const sendMail = async ({ to, subject, text, html }) => {
  await transporter.verify();

  return transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to,
    subject,
    text,
    html,
  });
};

export const sendAccountCreatedEmail = async (user) => {
  await transporter.verify();

  return transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: user.email,
    subject: 'Welcome to NIIT NDT - Account Created',
    html: `
      <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f4f6f8;">
        <div style="max-width: 600px; margin: auto; background: #ffffff; padding: 30px; border-radius: 8px;">
          
          <h2 style="color: #1f2937;">Welcome to NIIT NDT</h2>
          
          <p>Dear <strong>${user.name}</strong>,</p>
          
          <p>
            Your account has been successfully created in the NIIT NDT Internal Management System.
          </p>

          <hr style="margin: 20px 0;" />

          <h3 style="margin-bottom: 10px;">Account Details:</h3>
          <p><strong>Employee ID:</strong> ${user.empId}</p>
          <p><strong>Email:</strong> ${user.email}</p>
          <p><strong>Temporary Password:</strong> ${user.plainPassword}</p>

          <hr style="margin: 20px 0;" />

          <p>
            You can now log in to the portal using your registered email address.
          </p>

          <p>
            For security reasons, we strongly recommend that you change your password after your first login.
          </p>

          <p style="margin-top: 20px;">
            If you face any issues accessing your account, please contact the system administrator.
          </p>

          <br/>

          <p style="font-size: 12px; color: #6b7280;">
            This is an automated message from the NIIT NDT System. Please do not reply to this email.
          </p>

        </div>
      </div>
    `
  });
};



/**
 * 1️⃣ Forgot Password OTP Email
 */
export const sendForgotPasswordOtpEmail = async (user, otp) => {
  await transporter.verify();

  return transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: user.email,
    subject: 'NIIT NDT - Password Reset OTP',
    html: `
      <div style="font-family: Arial, sans-serif; padding: 20px; background:#f4f6f8;">
        <div style="max-width:600px;margin:auto;background:#fff;padding:30px;border-radius:8px;">
          
          <h2 style="color:#1f2937;">Password Reset Request</h2>

          <p>Dear <strong>${user.name}</strong>,</p>

          <p>We received a request to reset your password.</p>

          <p style="font-size:18px;margin:20px 0;">
            Your OTP is: <strong style="color:#2563eb;">${otp}</strong>
          </p>

          <p>This OTP is valid for <strong>5 minutes</strong>.</p>

          <p>If you did not request this, please ignore this email.</p>

          <hr/>

          <p style="font-size:12px;color:#6b7280;">
            NIIT NDT Internal Management System
          </p>
        </div>
      </div>
    `
  });
};


/**
 * 2️⃣ Resend OTP Email
 */
export const sendResendOtpEmail = async (user, otp) => {
  await transporter.verify();

  return transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: user.email,
    subject: 'NIIT NDT - New OTP Generated',
    html: `
      <div style="font-family: Arial, sans-serif; padding: 20px; background:#f4f6f8;">
        <div style="max-width:600px;margin:auto;background:#fff;padding:30px;border-radius:8px;">
          
          <h2 style="color:#1f2937;">New OTP Generated</h2>

          <p>Dear <strong>${user.name}</strong>,</p>

          <p>A new OTP has been generated for your password reset request.</p>

          <p style="font-size:18px;margin:20px 0;">
            Your New OTP: <strong style="color:#dc2626;">${otp}</strong>
          </p>

          <p>This OTP will expire in <strong>5 minutes</strong>.</p>

          <hr/>

          <p style="font-size:12px;color:#6b7280;">
            NIIT NDT Internal Management System
          </p>
        </div>
      </div>
    `
  });
};


/**
 * 3️⃣ Password Reset Success Email
 */
export const sendPasswordResetSuccessEmail = async (user) => {
  // ... existing code ...
};

export const sendFeeReceiptEmail = async (student, payment, admission) => {
  await transporter.verify();

  return transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: student.email,
    subject: `Fee Receipt - Installment ${payment.installmentNo} - NIIT NDT`,
    html: `
      <div style="font-family: Arial, sans-serif; padding: 20px; background:#f4f6f8;">
        <div style="max-width:600px;margin:auto;background:#fff;padding:30px;border-radius:8px;border:1px solid #e2e8f0;">
          <div style="text-align:center;margin-bottom:20px;">
            <h2 style="color:#2563eb;margin:0;">NIIT NDT</h2>
            <p style="font-size:12px;color:#64748b;">OFFICIAL FEE RECEIPT</p>
          </div>

          <p>Dear <strong>${student.fullName}</strong>,</p>
          <p>We have successfully received your fee payment. Details are below:</p>

          <table style="width:100%;border-collapse:collapse;margin:20px 0;">
            <tr style="background:#f8fafc;">
              <td style="padding:10px;border:1px solid #e2e8f0;font-weight:bold;">Receipt ID</td>
              <td style="padding:10px;border:1px solid #e2e8f0;">${payment._id}</td>
            </tr>
            <tr>
              <td style="padding:10px;border:1px solid #e2e8f0;font-weight:bold;">Admission ID</td>
              <td style="padding:10px;border:1px solid #e2e8f0;">${admission.admissionId}</td>
            </tr>
            <tr style="background:#f8fafc;">
              <td style="padding:10px;border:1px solid #e2e8f0;font-weight:bold;">Installment</td>
              <td style="padding:10px;border:1px solid #e2e8f0;">${payment.installmentNo}</td>
            </tr>
            <tr>
              <td style="padding:10px;border:1px solid #e2e8f0;font-weight:bold;">Amount Paid</td>
              <td style="padding:10px;border:1px solid #e2e8f0;color:#16a34a;font-weight:bold;">₹${payment.amount.toLocaleString()}</td>
            </tr>
            <tr style="background:#f8fafc;">
              <td style="padding:10px;border:1px solid #e2e8f0;font-weight:bold;">Payment Mode</td>
              <td style="padding:10px;border:1px solid #e2e8f0;">${payment.paymentMode}</td>
            </tr>
            <tr>
              <td style="padding:10px;border:1px solid #e2e8f0;font-weight:bold;">Date</td>
              <td style="padding:10px;border:1px solid #e2e8f0;">${new Date(payment.paymentDate).toLocaleDateString()}</td>
            </tr>
          </table>

          <div style="background:#eff6ff;padding:15px;border-radius:8px;text-align:center;">
            <p style="margin:0;font-size:14px;color:#1e40af;">Thank you for choosing NIIT NDT for your professional training.</p>
          </div>

          <hr style="margin:20px 0;border:none;border-top:1px solid #e2e8f0;"/>
          <p style="font-size:11px;color:#94a3b8;text-align:center;">This is a system-generated receipt and does not require a physical signature.</p>
        </div>
      </div>
    `
  });
};