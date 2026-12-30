const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const enviarEmailRecuperacion = async (destinatario, resetLink) => {
  const mailOptions = {
    from: `"Velum Clubes de Lectura" <${process.env.EMAIL_USER}>`,
    to: destinatario,
    subject: 'Restablecer tu contraseña',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; color: #1e293b;">
        <h2 style="color: #1e3a8a;">Restablecer contraseña</h2>
        <p>Hemos recibido una solicitud para restablecer la contraseña de tu cuenta.</p>
        <p>Haz clic en el siguiente botón para crear una nueva contraseña (este enlace caduca en <strong>1 hora</strong>):</p>
        <p style="margin: 24px 0;">
          <a href="${resetLink}"
             style="background-color: #1e40af; color: #ffffff; padding: 12px 20px; text-decoration: none; border-radius: 6px; display: inline-block;">
            Restablecer contraseña
          </a>
        </p>
        <p style="font-size: 0.9rem; color: #64748b;">
          Si no solicitaste este cambio, puedes ignorar este correo de forma segura.
        </p>
      </div>
    `
  };

  await transporter.sendMail(mailOptions);
};

module.exports = { enviarEmailRecuperacion };
