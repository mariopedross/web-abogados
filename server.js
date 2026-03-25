require('dotenv').config();
const express = require('express');
const fs = require('fs');
const path = require('path');
const nodemailer = require('nodemailer');
const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname)));

const leadsFile = path.join(__dirname, 'leads.json');

const transporter = nodemailer.createTransport({
    service: 'Gmail',
    auth: {
        user: process.env.EMAIL,
        pass: process.env.PASSWORD
    }
});

// Funciones para leer y guardar leads
function leerLeads() {
    if (!fs.existsSync(leadsFile)) return [];
    return JSON.parse(fs.readFileSync(leadsFile, 'utf-8'));
}
function guardarLeads(leads) {
    fs.writeFileSync(leadsFile, JSON.stringify(leads, null, 2));
}

// Endpoint para formulario
app.post('/leads', async (req, res) => {
    try {
        const leads = leerLeads();
        const nuevoLead = {
            id: leads.length + 1,
            nombre: req.body.nombre,
            telefono: req.body.telefono,
            descripcion: req.body.descripcion,
            fecha: new Date(),
            estado: 'nuevo',
            notas: ''
        };
        leads.push(nuevoLead);
        guardarLeads(leads);

        // Email a ti
        await transporter.sendMail({
            from: process.env.EMAIL,
            to: process.env.EMAIL,
            subject: 'Nuevo lead desde la web',
            text: JSON.stringify(nuevoLead, null, 2)
        });

        // Email al abogado
        await transporter.sendMail({
            from: process.env.EMAIL,
            to: process.env.ABOGADO,
            subject: 'Nuevo lead desde la web',
            text: JSON.stringify(nuevoLead, null, 2)
        });

        res.status(200).send('Lead guardado y emails enviados correctamente');
    } catch (error) {
        console.error(error);
        res.status(500).send('Error al procesar el lead');
    }
});

// Obtener todos los leads (panel admin)
app.get('/api/leads', (req, res) => {
    res.json(leerLeads());
});

// Actualizar estado y notas de un lead
app.post('/api/leads/:id', (req, res) => {
    const leads = leerLeads();
    const id = parseInt(req.params.id);
    const lead = leads.find(l => l.id === id);
    if (!lead) return res.status(404).send('Lead no encontrado');

    if (req.body.estado) lead.estado = req.body.estado;
    if (req.body.notas) lead.notas = req.body.notas;

    guardarLeads(leads);
    res.send('Lead actualizado');
});

app.listen(PORT, () => console.log(`Servidor corriendo en http://localhost:${PORT}`));