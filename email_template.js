// Template de Email Profissional
const getEmailTemplate = (title, content, clientName) => `
<div style="font-family: 'Poppins', sans-serif; max-width: 600px; margin: 0 auto; background: #0a0a0a; color: #ffffff; padding: 30px; border-radius: 15px; border-top: 5px solid #da1616;">
    <div style="text-align: center; margin-bottom: 20px;">
        <h1 style="color: #da1616; text-transform: uppercase; letter-spacing: 2px;">QWASH CARS</h1>
    </div>
    <h2 style="color: #ffffff; text-align: center;">${title}</h2>
    <p>Olá <strong>${clientName}</strong>,</p>
    <div style="background: #1c1c1c; padding: 20px; border-radius: 10px; margin: 20px 0;">
        ${content}
    </div>
    <p style="text-align: center; color: #a8a8a8; font-size: 0.9rem;">
        Obrigado por escolher a Qwash Cars.<br>
        <strong>You Drive, We Care.</strong>
    </p>
</div>
`;

// Função de envio atualizada no server.js (dentro da rota de status)
// (Vou substituir a lógica de envio no server.js)
