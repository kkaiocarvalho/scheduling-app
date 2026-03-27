import { FormEvent, useEffect, useState } from 'react';
import { api } from '../api/client';

type Appointment = {
  id: number;
  customerName: string;
  customerEmail: string;
  appointmentDate: string;
  startTime: string;
  endTime: string;
  status: string;
  professionalName: string;
  serviceName: string;
  price: number;
};

export function DashboardPage() {
  const [metrics, setMetrics] = useState<any>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [error, setError] = useState('');
  const [professionalForm, setProfessionalForm] = useState({
    name: '',
    specialty: '',
    startHour: '09:00',
    endHour: '18:00',
    slotMinutes: 60
  });
  const [serviceForm, setServiceForm] = useState({ name: '', durationMinutes: 60, price: 0 });

  async function loadData() {
    try {
      const [dashboard, appointmentsResponse] = await Promise.all([api.dashboard(), api.listAppointments()]);
      setMetrics(dashboard);
      setAppointments(appointmentsResponse);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar dashboard');
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleCreateProfessional(event: FormEvent) {
    event.preventDefault();
    await api.createProfessional(professionalForm);
    setProfessionalForm({ name: '', specialty: '', startHour: '09:00', endHour: '18:00', slotMinutes: 60 });
    loadData();
  }

  async function handleCreateService(event: FormEvent) {
    event.preventDefault();
    await api.createService(serviceForm);
    setServiceForm({ name: '', durationMinutes: 60, price: 0 });
    loadData();
  }

  async function handleCancel(id: number) {
    await api.cancelAppointment(id);
    loadData();
  }

  return (
    <div className="dashboard-page">
      <section className="metrics-grid">
        <div className="card metric-card">
          <span>Total</span>
          <strong>{metrics?.totalAppointments ?? 0}</strong>
        </div>
        <div className="card metric-card">
          <span>Confirmados</span>
          <strong>{metrics?.scheduled ?? 0}</strong>
        </div>
        <div className="card metric-card">
          <span>Cancelados</span>
          <strong>{metrics?.cancelled ?? 0}</strong>
        </div>
        <div className="card metric-card">
          <span>Profissionais</span>
          <strong>{metrics?.professionals ?? 0}</strong>
        </div>
      </section>

      {error ? <p className="error-text">{error}</p> : null}

      <section className="forms-grid">
        <form className="card form-card" onSubmit={handleCreateProfessional}>
          <h2>Novo profissional</h2>
          <input
            placeholder="Nome"
            value={professionalForm.name}
            onChange={(e) => setProfessionalForm((prev) => ({ ...prev, name: e.target.value }))}
            required
          />
          <input
            placeholder="Especialidade"
            value={professionalForm.specialty}
            onChange={(e) => setProfessionalForm((prev) => ({ ...prev, specialty: e.target.value }))}
            required
          />
          <div className="inline-grid">
            <input
              type="time"
              value={professionalForm.startHour}
              onChange={(e) => setProfessionalForm((prev) => ({ ...prev, startHour: e.target.value }))}
            />
            <input
              type="time"
              value={professionalForm.endHour}
              onChange={(e) => setProfessionalForm((prev) => ({ ...prev, endHour: e.target.value }))}
            />
          </div>
          <input
            type="number"
            min={15}
            value={professionalForm.slotMinutes}
            onChange={(e) => setProfessionalForm((prev) => ({ ...prev, slotMinutes: Number(e.target.value) }))}
          />
          <button type="submit">Salvar profissional</button>
        </form>

        <form className="card form-card" onSubmit={handleCreateService}>
          <h2>Novo serviço</h2>
          <input
            placeholder="Nome do serviço"
            value={serviceForm.name}
            onChange={(e) => setServiceForm((prev) => ({ ...prev, name: e.target.value }))}
            required
          />
          <input
            type="number"
            min={15}
            value={serviceForm.durationMinutes}
            onChange={(e) => setServiceForm((prev) => ({ ...prev, durationMinutes: Number(e.target.value) }))}
            required
          />
          <input
            type="number"
            min={0}
            step={0.01}
            value={serviceForm.price}
            onChange={(e) => setServiceForm((prev) => ({ ...prev, price: Number(e.target.value) }))}
            required
          />
          <button type="submit">Salvar serviço</button>
        </form>
      </section>

      <section className="card">
        <h2>Agendamentos</h2>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Profissional</th>
                <th>Serviço</th>
                <th>Data</th>
                <th>Horário</th>
                <th>Status</th>
                <th>Ação</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((appointment) => (
                <tr key={appointment.id}>
                  <td>
                    {appointment.customerName}
                    <small>{appointment.customerEmail}</small>
                  </td>
                  <td>{appointment.professionalName}</td>
                  <td>
                    {appointment.serviceName}
                    <small>R$ {Number(appointment.price).toFixed(2)}</small>
                  </td>
                  <td>{appointment.appointmentDate}</td>
                  <td>
                    {appointment.startTime} - {appointment.endTime}
                  </td>
                  <td>{appointment.status}</td>
                  <td>
                    {appointment.status === 'scheduled' ? (
                      <button className="danger-button" onClick={() => handleCancel(appointment.id)}>
                        Cancelar
                      </button>
                    ) : (
                      '-'
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
