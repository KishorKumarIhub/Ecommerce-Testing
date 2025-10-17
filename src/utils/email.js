const nodemailer = require('nodemailer');

function createTransport() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
}

async function sendOrderConfirmation(to, order) {
  if (!process.env.SMTP_HOST) return; 
  const transporter = createTransport();
  const info = await transporter.sendMail({
    from: process.env.FROM_EMAIL || 'no-reply@example.com',
    to,
    subject: `Order Confirmation #${order.id}`,
    text: `Thanks for your order! Total: ${order.totalPrice}`,
  });
  return info;
}

module.exports = { sendOrderConfirmation };


