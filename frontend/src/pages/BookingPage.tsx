import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';

type Professional = { id: number; name: string; specialty: string };
type Service = { id: number; name: string; duration_minutes: number; price: number };
type Slot = { startTime: string; endTime: string };

export function BookingPage() {
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    customerName: '',
    customerEmail: '',
    professionalId: '',
    serviceId: '',
    appointmentDate: '',
    startTime: '',
    notes: ''
  });

  useEffect(() => {
    api.publicServices().then(setServices).catch(() => setServices([]));
  }, []);

  useEffect(() => {
    api.listProfessionals().then(setProfessionals).catch(() => setProfessionals([]));
  }, []);

  useEffect(() => {
    async function loadSlots() {
      if (!form.professionalId || !form.appointmentDate) {
        setSlots([]);
        return;
      }
      try {
        const response = await api.getAvailability(
          Number(form.professionalId),
          form.appointmentDate,
          form.serviceId ? Number(form.serviceId) : undefined
        );
        setSlots(response);
      } catch {
        setSlots([]);
      }
    }
    loadSlots();
  }, [form.professionalId, form.appointmentDate, form.serviceId]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError('');
    setMessage('');

    try {
      await api.createAppointment({
        ...form,
        professionalId: Number(form.professionalId),
        serviceId: Number(form.serviceId)
      });
      setMessage('Agendamento criado com sucesso');
      setForm({
        customerName: '',
        customerEmail: '',
        professionalId: '',
        serviceId: '',
        appointmentDate: '',
        startTime: '',
        notes: ''
      });
      setSlots([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao agendar');
    }
  }

  return (
    <div className="public-page">
      <header className="public-header">
        <div>
          <h1>Sistema de Agendamento</h1>
          <p>Escolha o serviço, profissional e horário.</p>
        </div>
        <div className="header-links">
          <Link to="/login">Entrar</Link>
          <Link to="/register">Criar conta</Link>
        </div>
      </header>

      <div className="card booking-card">
        <form className="grid-form" onSubmit={handleSubmit}>
          <input
            placeholder="Nome do cliente"
            value={form.customerName}
            onChange={(e) => setForm((prev) => ({ ...prev, customerName: e.target.value }))}
            required
          />
          <input
            placeholder="E-mail do cliente"
            type="email"
            value={form.customerEmail}
            onChange={(e) => setForm((prev) => ({ ...prev, customerEmail: e.target.value }))}
            required
          />

          <select
            value={form.professionalId}
            onChange={(e) => setForm((prev) => ({ ...prev, professionalId: e.target.value, startTime: '' }))}
            required
          >
            <option value="">Selecione um profissional</option>
            {professionals.map((professional) => (
              <option key={professional.id} value={professional.id}>
                {professional.name} — {professional.specialty}
              </option>
            ))}
          </select>

          <select
            value={form.serviceId}
            onChange={(e) => setForm((prev) => ({ ...prev, serviceId: e.target.value, startTime: '' }))}
            required
          >
            <option value="">Selecione um serviço</option>
            {services.map((service) => (
              <option key={service.id} value={service.id}>
                {service.name} — {service.duration_minutes} min
              </option>
            ))}
          </select>

          <input
            type="date"
            value={form.appointmentDate}
            onChange={(e) => setForm((prev) => ({ ...prev, appointmentDate: e.target.value, startTime: '' }))}
            required
          />

          <select
            value={form.startTime}
            onChange={(e) => setForm((prev) => ({ ...prev, startTime: e.target.value }))}
            required
          >
            <option value="">Selecione um horário</option>
            {slots.map((slot) => (
              <option key={slot.startTime} value={slot.startTime}>
                {slot.startTime} - {slot.endTime}
              </option>
            ))}
          </select>

          <textarea
            placeholder="Observações"
            value={form.notes}
            onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
          />

          {message ? <p className="success-text">{message}</p> : null}
          {error ? <p className="error-text">{error}</p> : null}

          <button type="submit">Confirmar agendamento</button>
        </form>
      </div>

      <div className="card info-card">
        <h2>Dica para demo</h2>
        <p>
          Faça login como admin para cadastrar profissionais, serviços e acompanhar os agendamentos no dashboard.
        </p>
      </div>
    </div>
  );
}
