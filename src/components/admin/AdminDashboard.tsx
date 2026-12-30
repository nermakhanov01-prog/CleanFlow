"use client";

import { useEffect, useState } from "react";
import { formatKzt } from "@/lib/money";

type LeadRow = {
  id: string;
  publicNumber: string;
  name: string;
  phoneE164: string;
  quantity: number;
  totalTiyn: number;
  desiredDate: string | null;
  createdAt: string;
  status: "NEW" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
  service: { name: string };
};

const STATUS_LABEL: Record<LeadRow["status"], string> = {
  NEW: "Новая",
  IN_PROGRESS: "В обработке",
  COMPLETED: "Завершена",
  CANCELLED: "Отменена",
};

export function AdminDashboard() {
  const [password, setPassword] = useState("");
  const [auth, setAuth] = useState(false);
  const [query, setQuery] = useState("");
  const [leads, setLeads] = useState<LeadRow[]>([]);
  const [stats, setStats] = useState({ total: 0, newCount: 0, processedCount: 0, totalTiyn: 0 });
  const [error, setError] = useState<string | null>(null);

  async function load(search = query) {
    const response = await fetch(`/api/admin/leads?q=${encodeURIComponent(search)}`);
    if (response.status === 401) {
      setAuth(false);
      return;
    }
    const data = await response.json();
    setLeads(data.leads);
    setStats(data.stats);
    setAuth(true);
  }

  useEffect(() => {
    void load("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function login(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (!response.ok) {
      setError("Неверный пароль.");
      return;
    }
    await load("");
  }

  async function changeStatus(id: string, status: LeadRow["status"]) {
    await fetch(`/api/admin/leads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    await load();
  }

  if (!auth) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-md items-center px-5">
        <form onSubmit={login} className="w-full rounded-[28px] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow)]">
          <h1 className="text-2xl font-semibold">CLEAN SPACE Admin</h1>
          <p className="mt-2 text-sm text-[var(--muted)]">Локальный учебный вход по паролю из environment.</p>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="mt-4 h-11 w-full rounded-2xl border border-[var(--border)] bg-[var(--background)] px-3"
            placeholder="Пароль"
          />
          {error ? <p className="mt-2 text-sm text-red-500">{error}</p> : null}
          <button className="mt-4 h-11 w-full rounded-2xl bg-[var(--accent)] text-sm font-semibold text-white">Войти</button>
        </form>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-dvh w-full max-w-6xl px-5 py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold">Заявки CLEAN SPACE</h1>
          <p className="text-sm text-[var(--muted)]">Данные загружаются из PostgreSQL.</p>
        </div>
        <a href="/" className="text-sm text-[var(--accent-strong)]">
          Открыть визитку
        </a>
      </div>
      <section className="mt-6 grid gap-3 md:grid-cols-4">
        {[
          ["Всего заявок", String(stats.total)],
          ["Новые заявки", String(stats.newCount)],
          ["Обработанные", String(stats.processedCount)],
          ["Предварительная сумма", formatKzt(stats.totalTiyn)],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <p className="text-xs text-[var(--muted)]">{label}</p>
            <p className="mt-2 text-2xl font-semibold">{value}</p>
          </div>
        ))}
      </section>
      <div className="mt-6">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") void load(query);
          }}
          placeholder="Поиск по имени, телефону, услуге"
          className="h-11 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3"
        />
      </div>
      <div className="mt-4 overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-[var(--border)] text-[var(--muted)]">
            <tr>
              {["Имя", "Телефон", "Услуга", "Кол-во", "Сумма", "Желаемая дата", "Создана", "Статус"].map((head) => (
                <th key={head} className="px-3 py-3 font-medium">
                  {head}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {leads.map((lead) => (
              <tr key={lead.id} className="border-b border-[var(--border)]">
                <td className="px-3 py-3">{lead.name}</td>
                <td className="px-3 py-3">{lead.phoneE164}</td>
                <td className="px-3 py-3">{lead.service.name}</td>
                <td className="px-3 py-3">{lead.quantity}</td>
                <td className="px-3 py-3">{formatKzt(lead.totalTiyn)}</td>
                <td className="px-3 py-3">{lead.desiredDate ? lead.desiredDate.slice(0, 10) : "—"}</td>
                <td className="px-3 py-3">{new Date(lead.createdAt).toLocaleString("ru-RU")}</td>
                <td className="px-3 py-3">
                  <select
                    value={lead.status}
                    onChange={(event) => void changeStatus(lead.id, event.target.value as LeadRow["status"])}
                    className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-2 py-1"
                  >
                    {Object.entries(STATUS_LABEL).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
