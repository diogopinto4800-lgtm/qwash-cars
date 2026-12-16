require('dotenv').config();
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: 'diogopinto2800@gmail.com',
        pass: process.env.GMAIL_APP_PASSWORD
    }
});

async function test() {
    try {
        console.log('A testar envio de email...');
        console.log('Pass configurada:', process.env.GMAIL_APP_PASSWORD ? 'SIM' : 'NÃO');
        let info = await transporter.sendMail({
            from: 'diogopinto2800@gmail.com',
            to: 'diogopinto2800@gmail.com',
            subject: 'Teste Qwash Cars',
            text: 'Se recebeste isto, o envio de email está a funcionar!'
        });
        console.log('EMAIL ENVIADO COM SUCESSO!', info.response);
    } catch (error) {
        console.error('ERRO AO ENVIAR EMAIL:', error.message);
    }
}

test();