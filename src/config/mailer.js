import nodemailer from 'nodemailer';

const host = process.env.EMAIL_HOST;
const port = Number(process.env.EMAIL_PORT) || 587;
const user = process.env.EMAIL_USER;
const pass = process.env.EMAIL_PASS;

const transporter = nodemailer.createTransport({
  host,
  port,
  secure: port === 465,
  auth: { user, pass },
});

export default transporter;
