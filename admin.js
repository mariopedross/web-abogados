async function cargarLeads() {
    const res = await fetch('/api/leads');
    const leads = await res.json();
    const tbody = document.querySelector('#tablaLeads tbody');
    tbody.innerHTML = '';

    leads.forEach(lead => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${lead.id}</td>
            <td>${lead.nombre}</td>
            <td>${lead.telefono}</td>
            <td>${lead.descripcion}</td>
            <td>${new Date(lead.fecha).toLocaleString()}</td>
            <td>
                <select data-id="${lead.id}">
                    <option value="nuevo" ${lead.estado==='nuevo'?'selected':''}>Nuevo</option>
                    <option value="contactado" ${lead.estado==='contactado'?'selected':''}>Contactado</option>
                    <option value="cerrado" ${lead.estado==='cerrado'?'selected':''}>Cerrado</option>
                </select>
            </td>
            <td><input type="text" value="${lead.notas}" data-id="${lead.id}"></td>
            <td><button data-id="${lead.id}">Guardar</button></td>
        `;
        tbody.appendChild(tr);
    });

    document.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', async () => {
            const id = btn.dataset.id;
            const estado = document.querySelector(`select[data-id="${id}"]`).value;
            const notas = document.querySelector(`input[data-id="${id}"]`).value;
            await fetch(`/api/leads/${id}`, {
                method: 'POST',
                headers: {'Content-Type':'application/json'},
                body: JSON.stringify({estado, notas})
            });
           btn.textContent = "Guardado ✅";
setTimeout(() => { btn.textContent = "Guardar"; }, 1500);

            cargarLeads();
        });
    });
}

cargarLeads();