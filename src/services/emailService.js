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

/**
 * 4️⃣ Test Invitation Email — sent to all students in the assigned batch
 */
export const sendTestInvitationEmail = async ({ student, test }) => {
  await transporter.verify();

  const scheduledDate = new Date(test.scheduledAt).toLocaleString('en-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  const duration = test.duration || test.questionPaper?.duration;
  const totalMarks = test.questionPaper?.totalMarks;
  const passingMarks = test.questionPaper?.passingMarks;
  const difficulty = test.questionPaper?.difficulty;
  const paperId = test.questionPaper?.paperId;
  const batchName = test.batch?.batchName;
  const batchId = test.batch?.batchId;

  const difficultyColor = difficulty === 'Easy' ? '#16a34a' : difficulty === 'Hard' ? '#dc2626' : '#d97706';
  const portalUrl = process.env.STUDENT_PORTAL_URL || 'http://localhost:5173';
  const loginUrl = `${portalUrl}/student-login`;

  // Format DOB as DD/MM/YYYY (the student's login password)
  const dobPassword = student.dob
    ? new Date(student.dob).toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '/')
    : 'Your Date of Birth (DD/MM/YYYY)';

  return transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: student.email,
    subject: `Test Scheduled: ${test.questionPaper.title} — ${batchName}`,
    html: `
      <div style="font-family: Arial, sans-serif; background: #f4f6f8; padding: 30px 0;">
        <div style="max-width: 600px; margin: auto; background: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0;">

          <!-- Header -->
          <div style="background: linear-gradient(135deg, #2563eb 0%, #4f46e5 100%); padding: 32px 30px; text-align: center;">
            <p style="margin: 0 0 8px; font-size: 12px; color: rgba(255,255,255,0.75); letter-spacing: 2px; text-transform: uppercase;">NIIT NDT</p>
            <h1 style="margin: 0; color: #ffffff; font-size: 22px; font-weight: 700;">📋 Test Invitation</h1>
            <p style="margin: 8px 0 0; color: rgba(255,255,255,0.85); font-size: 14px;">You have been scheduled for an upcoming test</p>
          </div>

          <!-- Body -->
          <div style="padding: 30px;">
            <p style="margin: 0 0 6px; color: #374151; font-size: 15px;">Dear <strong>${student.fullName}</strong>,</p>
            <p style="margin: 0 0 24px; color: #6b7280; font-size: 14px; line-height: 1.6;">
              You have been assigned a test as part of your batch <strong>${batchName}</strong>. Please review the details below and be ready on time.
            </p>

            <!-- Test Details Card -->
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 20px; margin-bottom: 24px;">
              <p style="margin: 0 0 14px; font-size: 11px; font-weight: 700; color: #94a3b8; letter-spacing: 1.5px; text-transform: uppercase;">Test Details</p>

              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 9px 12px; font-size: 13px; color: #6b7280; width: 40%; border-bottom: 1px solid #f1f5f9;">Test Title</td>
                  <td style="padding: 9px 12px; font-size: 13px; color: #111827; font-weight: 600; border-bottom: 1px solid #f1f5f9;">${test.questionPaper.title}</td>
                </tr>
                <tr>
                  <td style="padding: 9px 12px; font-size: 13px; color: #6b7280; border-bottom: 1px solid #f1f5f9;">Paper ID</td>
                  <td style="padding: 9px 12px; font-size: 13px; color: #2563eb; font-weight: 600; font-family: monospace; border-bottom: 1px solid #f1f5f9;">${paperId}</td>
                </tr>
                <tr>
                  <td style="padding: 9px 12px; font-size: 13px; color: #6b7280; border-bottom: 1px solid #f1f5f9;">Batch</td>
                  <td style="padding: 9px 12px; font-size: 13px; color: #111827; font-weight: 600; border-bottom: 1px solid #f1f5f9;">${batchName} <span style="font-size:11px;color:#94a3b8;">(${batchId})</span></td>
                </tr>
                <tr>
                  <td style="padding: 9px 12px; font-size: 13px; color: #6b7280; border-bottom: 1px solid #f1f5f9;">Scheduled Date &amp; Time</td>
                  <td style="padding: 9px 12px; font-size: 13px; color: #111827; font-weight: 700; border-bottom: 1px solid #f1f5f9;">🕐 ${scheduledDate}</td>
                </tr>
                <tr>
                  <td style="padding: 9px 12px; font-size: 13px; color: #6b7280; border-bottom: 1px solid #f1f5f9;">Duration</td>
                  <td style="padding: 9px 12px; font-size: 13px; color: #111827; font-weight: 600; border-bottom: 1px solid #f1f5f9;">⏱ ${duration ? duration + ' minutes' : 'N/A'}</td>
                </tr>
                <tr>
                  <td style="padding: 9px 12px; font-size: 13px; color: #6b7280; border-bottom: 1px solid #f1f5f9;">Total Marks</td>
                  <td style="padding: 9px 12px; font-size: 13px; color: #111827; font-weight: 600; border-bottom: 1px solid #f1f5f9;">${totalMarks ?? 'N/A'}</td>
                </tr>
                <tr>
                  <td style="padding: 9px 12px; font-size: 13px; color: #6b7280; border-bottom: 1px solid #f1f5f9;">Passing Marks</td>
                  <td style="padding: 9px 12px; font-size: 13px; color: #16a34a; font-weight: 600; border-bottom: 1px solid #f1f5f9;">${passingMarks ?? 'N/A'}</td>
                </tr>
                <tr>
                  <td style="padding: 9px 12px; font-size: 13px; color: #6b7280;">Difficulty</td>
                  <td style="padding: 9px 12px;">
                    <span style="display:inline-block; padding: 2px 10px; border-radius: 20px; font-size: 12px; font-weight: 700; color: ${difficultyColor}; background: ${difficultyColor}18; border: 1px solid ${difficultyColor}40;">${difficulty ?? 'N/A'}</span>
                  </td>
                </tr>
              </table>
            </div>

            <!-- Reminder box -->
            <div style="background: #eff6ff; border-left: 4px solid #2563eb; border-radius: 6px; padding: 14px 16px; margin-bottom: 24px;">
              <p style="margin: 0; font-size: 13px; color: #1e40af; line-height: 1.6;">
                <strong>⚠️ Reminder:</strong> Please be ready <strong>10 minutes before</strong> the scheduled time. Make sure you have a stable internet connection and a quiet environment.
              </p>
            </div>

            <!-- Login Credentials Card -->
            <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 10px; padding: 20px; margin-bottom: 24px;">
              <p style="margin: 0 0 12px; font-size: 11px; font-weight: 700; color: #15803d; letter-spacing: 1.5px; text-transform: uppercase;">🔐 Login Credentials</p>
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 7px 0; font-size: 13px; color: #374151; width: 40%;">Login URL</td>
                  <td style="padding: 7px 0; font-size: 13px;"><a href="${loginUrl}" style="color: #2563eb; font-weight: 600; text-decoration: none;">${loginUrl}</a></td>
                </tr>
                <tr>
                  <td style="padding: 7px 0; font-size: 13px; color: #374151;">Student ID</td>
                  <td style="padding: 7px 0; font-size: 13px; color: #111827; font-weight: 700; font-family: monospace;">${student.studentId}</td>
                </tr>
                <tr>
                  <td style="padding: 7px 0; font-size: 13px; color: #374151;">Email</td>
                  <td style="padding: 7px 0; font-size: 13px; color: #111827; font-weight: 600; font-family: monospace;">${student.email}</td>
                </tr>
                <tr>
                  <td style="padding: 7px 0; font-size: 13px; color: #374151;">Password</td>
                  <td style="padding: 7px 0; font-size: 13px; color: #111827; font-weight: 700; font-family: monospace;">${dobPassword}</td>
                </tr>
              </table>
            </div>

            <!-- CTA Button -->
            <div style="text-align: center; margin-bottom: 24px;">
              <a href="${loginUrl}" style="display: inline-block; background: linear-gradient(135deg, #2563eb 0%, #4f46e5 100%); color: #ffffff; text-decoration: none; font-size: 15px; font-weight: 700; padding: 14px 36px; border-radius: 8px; letter-spacing: 0.3px;">🖥️ Login to Take Test</a>
            </div>

            <p style="margin: 0; font-size: 13px; color: #6b7280; line-height: 1.7;">
              If you have any questions or concerns, please reach out to your batch coordinator.
            </p>
          </div>

          <!-- Footer -->
          <div style="background: #f8fafc; border-top: 1px solid #e2e8f0; padding: 18px 30px; text-align: center;">
            <p style="margin: 0 0 4px; font-size: 13px; font-weight: 600; color: #374151;">NIIT NDT — Training & Testing Portal</p>
            <p style="margin: 0; font-size: 11px; color: #94a3b8;">This is an automated notification. Please do not reply to this email.</p>
          </div>

        </div>
      </div>
    `,
  });
};


/**
 * 5️⃣ Test Update Email — sent to all students when an assigned test is updated
 */
export const sendTestUpdateEmail = async ({ student, test }) => {
  await transporter.verify();

  const scheduledDate = new Date(test.scheduledAt).toLocaleString('en-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  const duration = test.duration || test.questionPaper?.duration;
  const totalMarks = test.questionPaper?.totalMarks;
  const passingMarks = test.questionPaper?.passingMarks;
  const difficulty = test.questionPaper?.difficulty;
  const paperId = test.questionPaper?.paperId;
  const batchName = test.batch?.batchName;
  const batchId = test.batch?.batchId;

  const difficultyColor = difficulty === 'Easy' ? '#16a34a' : difficulty === 'Hard' ? '#dc2626' : '#d97706';
  const portalUrl = process.env.STUDENT_PORTAL_URL || 'http://localhost:5173';
  const loginUrl = `${portalUrl}/student-login`;

  const dobPassword = student.dob
    ? new Date(student.dob).toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '/')
    : 'Your Date of Birth (DD/MM/YYYY)';

  return transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: student.email,
    subject: `Test Updated: ${test.questionPaper.title} — ${batchName}`,
    html: `
      <div style="font-family: Arial, sans-serif; background: #f4f6f8; padding: 30px 0;">
        <div style="max-width: 600px; margin: auto; background: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0;">

          <!-- Header -->
          <div style="background: linear-gradient(135deg, #d97706 0%, #b45309 100%); padding: 32px 30px; text-align: center;">
            <p style="margin: 0 0 8px; font-size: 12px; color: rgba(255,255,255,0.75); letter-spacing: 2px; text-transform: uppercase;">NIIT NDT</p>
            <h1 style="margin: 0; color: #ffffff; font-size: 22px; font-weight: 700;">🔄 Test Updated</h1>
            <p style="margin: 8px 0 0; color: rgba(255,255,255,0.85); font-size: 14px;">Details of your scheduled test have been updated</p>
          </div>

          <!-- Body -->
          <div style="padding: 30px;">
            <p style="margin: 0 0 6px; color: #374151; font-size: 15px;">Dear <strong>${student.fullName}</strong>,</p>
            <p style="margin: 0 0 24px; color: #6b7280; font-size: 14px; line-height: 1.6;">
              The details of your upcoming test in batch <strong>${batchName}</strong> have been updated. Please review the latest information below.
            </p>

            <!-- Alert box -->
            <div style="background: #fffbeb; border-left: 4px solid #d97706; border-radius: 6px; padding: 14px 16px; margin-bottom: 24px;">
              <p style="margin: 0; font-size: 13px; color: #92400e; line-height: 1.6;">
                <strong>⚠️ Important:</strong> Please take note of the updated schedule and make sure you are available at the new time.
              </p>
            </div>

            <!-- Updated Test Details Card -->
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 20px; margin-bottom: 24px;">
              <p style="margin: 0 0 14px; font-size: 11px; font-weight: 700; color: #94a3b8; letter-spacing: 1.5px; text-transform: uppercase;">Updated Test Details</p>

              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 9px 12px; font-size: 13px; color: #6b7280; width: 40%; border-bottom: 1px solid #f1f5f9;">Test Title</td>
                  <td style="padding: 9px 12px; font-size: 13px; color: #111827; font-weight: 600; border-bottom: 1px solid #f1f5f9;">${test.questionPaper.title}</td>
                </tr>
                <tr>
                  <td style="padding: 9px 12px; font-size: 13px; color: #6b7280; border-bottom: 1px solid #f1f5f9;">Paper ID</td>
                  <td style="padding: 9px 12px; font-size: 13px; color: #2563eb; font-weight: 600; font-family: monospace; border-bottom: 1px solid #f1f5f9;">${paperId}</td>
                </tr>
                <tr>
                  <td style="padding: 9px 12px; font-size: 13px; color: #6b7280; border-bottom: 1px solid #f1f5f9;">Batch</td>
                  <td style="padding: 9px 12px; font-size: 13px; color: #111827; font-weight: 600; border-bottom: 1px solid #f1f5f9;">${batchName} <span style="font-size:11px;color:#94a3b8;">(${batchId})</span></td>
                </tr>
                <tr>
                  <td style="padding: 9px 12px; font-size: 13px; color: #6b7280; border-bottom: 1px solid #f1f5f9;">Scheduled Date &amp; Time</td>
                  <td style="padding: 9px 12px; font-size: 13px; color: #111827; font-weight: 700; border-bottom: 1px solid #f1f5f9;">🕐 ${scheduledDate}</td>
                </tr>
                <tr>
                  <td style="padding: 9px 12px; font-size: 13px; color: #6b7280; border-bottom: 1px solid #f1f5f9;">Duration</td>
                  <td style="padding: 9px 12px; font-size: 13px; color: #111827; font-weight: 600; border-bottom: 1px solid #f1f5f9;">⏱ ${duration ? duration + ' minutes' : 'N/A'}</td>
                </tr>
                <tr>
                  <td style="padding: 9px 12px; font-size: 13px; color: #6b7280; border-bottom: 1px solid #f1f5f9;">Total Marks</td>
                  <td style="padding: 9px 12px; font-size: 13px; color: #111827; font-weight: 600; border-bottom: 1px solid #f1f5f9;">${totalMarks ?? 'N/A'}</td>
                </tr>
                <tr>
                  <td style="padding: 9px 12px; font-size: 13px; color: #6b7280; border-bottom: 1px solid #f1f5f9;">Passing Marks</td>
                  <td style="padding: 9px 12px; font-size: 13px; color: #16a34a; font-weight: 600; border-bottom: 1px solid #f1f5f9;">${passingMarks ?? 'N/A'}</td>
                </tr>
                <tr>
                  <td style="padding: 9px 12px; font-size: 13px; color: #6b7280;">Difficulty</td>
                  <td style="padding: 9px 12px;">
                    <span style="display:inline-block; padding: 2px 10px; border-radius: 20px; font-size: 12px; font-weight: 700; color: ${difficultyColor}; background: ${difficultyColor}18; border: 1px solid ${difficultyColor}40;">${difficulty ?? 'N/A'}</span>
                  </td>
                </tr>
              </table>
            </div>

            <!-- Login Credentials Card -->
            <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 10px; padding: 20px; margin-bottom: 24px;">
              <p style="margin: 0 0 12px; font-size: 11px; font-weight: 700; color: #15803d; letter-spacing: 1.5px; text-transform: uppercase;">🔐 Login Credentials</p>
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 7px 0; font-size: 13px; color: #374151; width: 40%;">Login URL</td>
                  <td style="padding: 7px 0; font-size: 13px;"><a href="${loginUrl}" style="color: #2563eb; font-weight: 600; text-decoration: none;">${loginUrl}</a></td>
                </tr>
                <tr>
                  <td style="padding: 7px 0; font-size: 13px; color: #374151;">Student ID</td>
                  <td style="padding: 7px 0; font-size: 13px; color: #111827; font-weight: 700; font-family: monospace;">${student.studentId}</td>
                </tr>
                <tr>
                  <td style="padding: 7px 0; font-size: 13px; color: #374151;">Email</td>
                  <td style="padding: 7px 0; font-size: 13px; color: #111827; font-weight: 600; font-family: monospace;">${student.email}</td>
                </tr>
                <tr>
                  <td style="padding: 7px 0; font-size: 13px; color: #374151;">Password</td>
                  <td style="padding: 7px 0; font-size: 13px; color: #111827; font-weight: 700; font-family: monospace;">${dobPassword}</td>
                </tr>
              </table>
            </div>

            <!-- CTA Button -->
            <div style="text-align: center; margin-bottom: 24px;">
              <a href="${loginUrl}" style="display: inline-block; background: linear-gradient(135deg, #d97706 0%, #b45309 100%); color: #ffffff; text-decoration: none; font-size: 15px; font-weight: 700; padding: 14px 36px; border-radius: 8px; letter-spacing: 0.3px;">🖥️ Login to Take Test</a>
            </div>

            <p style="margin: 0; font-size: 13px; color: #6b7280; line-height: 1.7;">
              If you have any questions or concerns, please reach out to your batch coordinator.
            </p>
          </div>

          <!-- Footer -->
          <div style="background: #f8fafc; border-top: 1px solid #e2e8f0; padding: 18px 30px; text-align: center;">
            <p style="margin: 0 0 4px; font-size: 13px; font-weight: 600; color: #374151;">NIIT NDT — Training & Testing Portal</p>
            <p style="margin: 0; font-size: 11px; color: #94a3b8;">This is an automated notification. Please do not reply to this email.</p>
          </div>

        </div>
      </div>
    `,
  });
};


/**
 * 6️⃣ Test Completion Certificate Email — PDF attached
 */
export const sendTestCertificateEmail = async ({ student, test, submission }) => {
  await transporter.verify();

  // const { generateCertificatePDF } = await import('../utils/generateCertificatePDF.js');

  const passed      = submission.isPassed;
  const statusEmoji = passed ? '🏆' : '📋';
  const paperTitle  = test.questionPaper?.title || '';

  // const pdfBuffer = await generateCertificatePDF({ student, test, submission });

  return transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: student.email,
    subject: `${statusEmoji} Your Certificate — ${paperTitle}`,
    html: `
      <div style="font-family: Arial, sans-serif; background: #f4f6f8; padding: 30px 0;">
        <div style="max-width: 560px; margin: auto; background: #fff; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0;">

          <div style="background: #0C447C; padding: 24px; text-align: center;">
            <p style="margin:0; font-size:11px; color:rgba(255,255,255,0.65); letter-spacing:2px; text-transform:uppercase; margin-bottom:6px;">NIIT NDT — CBT Examination Portal</p>
            <h1 style="margin:0; color:#fff; font-size:20px; font-weight:700;">
              ${statusEmoji} ${passed ? 'Congratulations!' : 'Test Completed'}
            </h1>
          </div>

          <div style="padding: 28px 30px;">
            <p style="margin:0 0 14px; font-size:15px; color:#374151;">Dear <strong>${student.fullName}</strong>,</p>
            <p style="margin:0 0 20px; font-size:13px; color:#6b7280; line-height:1.7;">
              ${passed
                ? 'You have successfully <strong style="color:#15803d;">PASSED</strong> the examination. Your certificate is attached to this email as a PDF.'
                : 'You have completed the examination. Your result certificate is attached to this email as a PDF.'
              }
            </p>
            <div style="background:${passed ? '#f0fdf4' : '#fef2f2'}; border:1px solid ${passed ? '#bbf7d0' : '#fecaca'}; border-radius:10px; padding:16px 20px; text-align:center; margin-bottom:20px;">
              <div style="font-size:28px; font-weight:900; color:${passed ? '#15803d' : '#b91c1c'};">${submission.score} / ${submission.totalMarks}</div>
              <div style="font-size:16px; font-weight:700; color:${passed ? '#15803d' : '#b91c1c'};">${submission.percentage}% — ${passed ? 'PASSED' : 'NOT PASSED'}</div>
            </div>
            <p style="margin:0; font-size:12px; color:#94a3b8; text-align:center;">Please find your certificate attached as <strong>certificate.pdf</strong></p>
          </div>

          <div style="background:#185FA5; color:rgba(255,255,255,0.75); font-size:10px; text-align:center; padding:10px 16px;">
            <span style="color:#fff; font-weight:700;">NIIT NDT</span> — This is a system-generated notification.
          </div>
        </div>
      </div>
    `,
    // attachments: [
    //   {
    //     filename: `NIIT_NDT_Certificate_${student.studentId}.pdf`,
    //     content: pdfBuffer,
    //     contentType: 'application/pdf',
    //   },
    // ],
  });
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