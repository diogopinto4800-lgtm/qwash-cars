require('dotenv').config();
const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const multer = require('multer');

const app = express();
const PORT = process.env.PORT || 3000;

// CORS para produção
const allowedOrigins = ['https://qwash-cars.onrender.com', 'http://localhost:3000', 'http://127.0.0.1:3000'];
app.use(cors({
    origin: function(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true
}));
app.use(express.json({limit: '10mb'}));
app.use(express.urlencoded({extended: true}));
app.use(express.static(path.join(__dirname, 'public')));

// Configurar armazenamento de fotos para anúncios
const announcementsDir = path.join(__dirname, 'public', 'uploads', 'announcements');
if (!fs.existsSync(announcementsDir)) {
    fs.mkdirSync(announcementsDir, { recursive: true });
}

const upload = multer({
    dest: announcementsDir,
    limits: { fileSize: 10 * 1024 * 1024 }, // max 10MB
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) cb(null, true);
        else cb(new Error('Apenas imagens são permitidas.'));
    }
});

const OWNER_EMAIL = 'diogopinto2800@gmail.com';
const BOOKINGS_FILE = path.join(__dirname, 'bookings.json');

let bookings = [];
if (fs.existsSync(BOOKINGS_FILE)) {
    try {
        bookings = JSON.parse(fs.readFileSync(BOOKINGS_FILE, 'utf8'));
        bookings = bookings.map(b => ({ status: 'pendente', ...b }));
    } catch (e) {
        bookings = [];
    }
}

let transporter = null;
if (process.env.GMAIL_APP_PASSWORD && process.env.GMAIL_APP_PASSWORD !== 'sua_senha_de_app_do_gmail_aqui') {
    transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: OWNER_EMAIL,
            pass: process.env.GMAIL_APP_PASSWORD
        }
    });
    console.log('✓ Transporte de email Gmail configurado');
}

// Rota para cliente criar agendamento
app.post('/api/bookings', async (req, res) => {
    try {
        const { name, email, phone, vehicle, date, time, service, message } = req.body;
        if (!name || !email || !phone || !vehicle || !date || !time || !service) {
            return res.status(400).json({ error: 'Preencha todos os campos obrigatórios.' });
        }

        const booking = {
            id: Date.now(),
            name, email, phone, vehicle, date, time, service,
            message: message || '',
            status: 'pendente',
            createdAt: new Date().toISOString()
        };

        bookings.unshift(booking);
        fs.writeFileSync(BOOKINGS_FILE, JSON.stringify(bookings, null, 2));

        // Notifica o dono
        if (transporter) {
            try {
                await transporter.sendMail({
                    from: OWNER_EMAIL,
                    to: OWNER_EMAIL,
                    subject: `Nova Marcação: ${name} (${vehicle})`,
                    text: `Nova marcação recebida!\n\nCliente: ${name}\nEmail: ${email}\nTelemóvel: ${phone}\nVeículo: ${vehicle}\nServiço: ${service}\nData: ${date} às ${time}\nNotas: ${message || 'Nenhuma'}\n\nAceda ao painel para gerir: http://localhost:3000/admin.html?admin=diogo`
                });
            } catch (e) {
                console.error('Erro ao enviar email ao dono:', e.message);
            }
        }

        res.json({ success: true, bookingId: booking.id });
    } catch (error) {
        res.status(500).json({ error: 'Erro interno.' });
    }
});

app.get('/api/admin/bookings', (req, res) => {
    res.json({ bookings, count: bookings.length });
});

app.delete('/api/admin/bookings', (req, res) => {
    try {
        bookings = [];
        fs.writeFileSync(BOOKINGS_FILE, JSON.stringify([], null, 2));
        res.json({ success: true, message: 'Limpas com sucesso' });
    } catch (e) {
        res.status(500).json({ error: 'Erro ao limpar' });
    }
});

// Rota para submissão de avaliações
app.post('/api/review', async (req, res) => {
    try {
        const { rating, message } = req.body;
        if (!rating) {
            return res.status(400).json({ error: 'Por favor, selecione uma nota.' });
        }
        res.json({ success: true, rating, message: message || '' });
    } catch (error) {
        res.status(500).json({ error: 'Erro interno.' });
    }
});

// Rota de status (Aceitar/Recusar/Reagendar) com envio de email simples garantido
app.post('/api/admin/bookings/:id/status', async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { status, note, newDate, newTime } = req.body;

        const validStatuses = ['pendente', 'aceite', 'recusado', 'reagendado'];
        if (!status || !validStatuses.includes(status)) {
            return res.status(400).json({ error: 'Status invalido. Valores aceites: pendente, aceite, recusado, reagendado.' });
        }

        const booking = bookings.find(b => b.id === id);
        if (!booking) return res.status(404).json({ error: 'Marcação não encontrada.' });

        booking.status = status;
        if (newDate) booking.date = newDate;
        if (newTime) booking.time = newTime;
        if (note) booking.adminNote = note;

        fs.writeFileSync(BOOKINGS_FILE, JSON.stringify(bookings, null, 2));

        if (transporter) {
            let subject = '';
            let textBody = '';

            if (status === 'aceite') {
                subject = 'Qwash Cars - Marcação Aceite e Confirmada!';
                textBody = `Olá ${booking.name},\n\nTemos o prazer de informar que a sua marcação na Qwash Cars foi ACEITE!\n\nDetalhes do agendamento:\n- Veículo: ${booking.vehicle}\n- Serviço: ${booking.service}\n- Data: ${booking.date} às ${booking.time}\n${note ? 'Nota: ' + note + '\n\n' : ''}Obrigado por escolher a Qwash Cars! (You Drive, We Care)`;
            } else if (status === 'recusado') {
                subject = 'Qwash Cars - Marcação Não Disponível';
                textBody = `Olá ${booking.name},\n\nLamentamos informar que não foi possível aceitar a sua marcação para o dia ${booking.date} às ${booking.time}.\n${note ? 'Motivo: ' + note + '\n\n' : ''}Pode tentar agendar para outro horário diretamente no nosso site. Obrigado!`;
            } else if (status === 'reagendado') {
                subject = 'Qwash Cars - Proposta de Novo Horário';
                textBody = `Olá ${booking.name},\n\nPropomos um novo horário para a sua lavagem na Qwash Cars:\n\n- Nova Data: ${booking.date} às ${booking.time}\n${note ? 'Nota: ' + note + '\n\n' : ''}Por favor responda a este email ou contacte-nos para confirmar.`;
            }

            try {
                await transporter.sendMail({
                    from: OWNER_EMAIL,
                    to: booking.email,
                    subject: subject,
                    text: textBody
                });
                console.log(`Email simples (${status}) enviado com sucesso para ${booking.email}`);
            } catch (e) {
                console.error('Erro ao enviar email ao cliente:', e.message);
            }
        }

        res.json({ success: true, booking });
    } catch (error) {
        console.error('Erro no status:', error);
        res.status(500).json({ error: 'Erro interno.' });
    }
});

// Rota para submissão de avaliações
app.post('/api/review', async (req, res) => {
    try {
        const { rating, message } = req.body;
        if (!rating) {
            return res.status(400).json({ error: 'Por favor, selecione uma nota.' });
        }
        res.json({ success: true, rating, message: message || '' });
    } catch (error) {
        res.status(500).json({ error: 'Erro interno.' });
    }
});

// === ROTAS DE ANÚNCIOS ===

// Criar e enviar anúncio (com suporte a foto e IA)
app.post('/api/admin/announcements', upload.single('foto'), async (req, res) => {
    try {
        const { titulo, mensagem, usarIA } = req.body;

        if (!titulo || !mensagem) {
            return res.status(400).json({ error: 'Título e mensagem são obrigatórios.' });
        }

        let fotoUrl = null;
        if (req.file) {
            fotoUrl = `/uploads/announcements/${req.file.filename}`;
        }

        // Obter todos os emails únicos dos clientes que fizeram marcação
        const emails = [...new Set(bookings.map(b => b.email).filter(Boolean))];

        if (emails.length === 0) {
            return res.status(400).json({ error: 'Não há clientes com email cadastrado.' });
        }

        // Se usar IA, aprimorar a mensagem (simulação de IA gratuita)
        let mensagemFinal = mensagem;
        if (usarIA === 'true') {
            mensagemFinal = gerarMensagemIA(titulo, mensagem, fotoUrl ? 'com foto' : 'sem foto');
        }

        // Enviar email para todos os clientes
        const resultados = [];
        if (transporter) {
            for (const email of emails) {
                try {
                    const html = `
                        <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto; background: #0a0a0a; color: #ffffff; padding: 30px; border-radius: 15px; border-top: 5px solid #da1616;">
                            <div style="text-align: center; margin-bottom: 20px;">
                                <h1 style="color: #da1616; text-transform: uppercase; letter-spacing: 2px;">QWASH CARS</h1>
                            </div>
                            <h2 style="color: #ffffff; text-align: center;">${titulo}</h2>
                            <div style="background: #1c1c1c; padding: 20px; border-radius: 10px; margin: 20px 0; line-height: 1.6;">
                                ${mensagemFinal.replace(/\n/g, '<br>')}
                            </div>
                            ${fotoUrl ? `<div style="text-align: center; margin: 20px 0;"><img src="http://localhost:${PORT}${fotoUrl}" alt="Anúncio" style="max-width: 100%; border-radius: 8px;"/></div>` : ''}
                            <p style="text-align: center; color: #a8a8a8; font-size: 0.9rem;">
                                Obrigado por escolher a Qwash Cars.<br>
                                <strong>You Drive, We Care.</strong>
                            </p>
                        </div>
                    `;

                    await transporter.sendMail({
                        from: OWNER_EMAIL,
                        to: email,
                        subject: `Qwash Cars - ${titulo}`,
                        html: html
                    });
                    resultados.push({ email, enviado: true });
                    console.log(`Anúncio enviado para ${email}`);
                } catch (e) {
                    resultados.push({ email, enviado: false, erro: e.message });
                    console.error(`Erro ao enviar anúncio para ${email}:`, e.message);
                }
            }
        } else {
            return res.status(500).json({ error: 'Servidor de email não configurado.' });
        }

        const sucesso = resultados.filter(r => r.enviado).length;
        const falha = resultados.filter(r => !r.enviado).length;

        res.json({
            success: true,
            mensagem: `Anúncio enviado para ${sucesso} clientes${falha > 0 ? ` (${falha} falhas)` : ''}`,
            enviados: sucesso,
            falhas: falha,
            total: emails.length
        });
    } catch (error) {
        console.error('Erro no anúncio:', error);
        res.status(500).json({ error: 'Erro interno ao enviar anúncio.' });
    }
});

// Gerar mensagem com IA (gratuita - simulada localmente)
app.post('/api/admin/announcements/ia-gerar', (req, res) => {
    try {
        const { titulo, mensagem, temFoto } = req.body;
        const mensagemIA = gerarMensagemIA(titulo, mensagem, temFoto ? 'com foto' : 'sem foto');
        res.json({ success: true, mensagem: mensagemIA });
    } catch (error) {
        res.status(500).json({ error: 'Erro ao gerar mensagem com IA.' });
    }
});

// === FUNÇÃO AUXILIAR: IA gratuita simulada ===
function gerarMensagemIA(titulo, mensagemUsuario, tipoFoto) {
    const saudacoes = [
        'Olá! Temos uma novidade para si na Qwash Cars.',
        'Bom dia! Prepare-se para uma surpresa da Qwash Cars.',
        'Olá! Novidades incríveis chegaram ao seu lavagem favorita.'
    ];

    const despedidas = [
        'Marque já o seu serviço e descubra a diferença Qwash.',
        'Estamos à sua espera. Qwash Cars - You Drive, We Care.',
        'Não perca esta oportunidade. Agende já!'
    ];

    const saudacao = saudacoes[Math.floor(Math.random() * saudacoes.length)];
    const despedida = despedidas[Math.floor(Math.random() * despedidas.length)];

    const fotoText = tipoFoto === 'com foto'
        ? '\n\n📸 Confira a imagem anexa nesta comunicação!'
        : '';

    return `
${saudacao}

${mensagemUsuario || 'Temos novidades especiais preparadas especialmente para si.'}${fotoText}

${despedida}

---
Qwash Cars - Lavagem Profissional
You Drive, We Care.
    `.trim();
}

// Apenas iniciar servidor se não estiver em modo de produção (Render)
if (require.main === module) {
    app.listen(PORT, '0.0.0.0', () => {
        const os = require('os');
        const networkInterfaces = os.networkInterfaces();
        let localIp = 'localhost';
        for (const interfaceName in networkInterfaces) {
            for (const iface of networkInterfaces[interfaceName]) {
                if (iface.family === 'IPv4' && !iface.internal) {
                    localIp = iface.address;
                }
            }
        }
        console.log(`Servidor Qwash Cars rodando em http://localhost:${PORT}`);
        console.log(`Aceda no telemóvel via: http://${localIp}:${PORT}`);
        console.log(`Painel Admin: http://localhost:${PORT}/admin.html?admin=diogo`);
    });
}

// Exportar app para plataformas de deploy (Render, Heroku, etc)
module.exports = app;