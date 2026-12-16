// scripts.js
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('bookingForm');
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Validação básica
        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        const phone = document.getElementById('phone').value;
        const vehicle = document.getElementById('vehicle').value;
        const date = document.getElementById('date').value;
        const time = document.getElementById('time').value;
        
        if (!name || !email || !phone || !vehicle || !date || !time) {
            alert('Por favor, preencha todos os campos.');
            return;
        }
        
        // Simulação de envio para o backend
        const formData = {
            name: name,
            email: email,
            phone: phone,
            vehicle: vehicle,
            date: date,
            time: time
        };
        
        // Enviar para o backend (em produção, isso seria um fetch para /api/bookings)
        console.log('Dados do agendamento:', formData);
        alert('Agendamento realizado com sucesso! Um email será enviado para ' + email);
        
        // Reset do formulário
        form.reset();
    });
});