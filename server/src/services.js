const { v2: cloudinary } = require('cloudinary');

async function uploadImage(dataUri) {
  if (!process.env.CLOUDINARY_URL) {
    const err = new Error('Upload de imagens não configurado no servidor.');
    err.status = 500;
    throw err;
  }
  if (!/^data:image\/(png|jpe?g|webp);base64,/.test(dataUri)) {
    const err = new Error('Formato de imagem inválido.');
    err.status = 400;
    throw err;
  }
  const result = await cloudinary.uploader.upload(dataUri, {
    folder: 'agroguia',
    resource_type: 'image',
  });
  return result.secure_url;
}

async function sendResetCode(email, code) {
  if (!process.env.RESEND_API_KEY) {
    console.log(`[reset] código para ${email}: ${code}`);
    return;
  }
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: process.env.MAIL_FROM || 'AgroGuia <onboarding@resend.dev>',
      to: [email],
      subject: 'Código para redefinir sua senha - AgroGuia',
      text: `Seu código para redefinir a senha é ${code}. Ele vale por 15 minutos.`,
    }),
  });
  if (!response.ok) {
    console.error('[reset] falha ao enviar e-mail', response.status, await response.text());
  }
}

module.exports = { uploadImage, sendResetCode };
