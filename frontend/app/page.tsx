
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { apiRequest } from "@/lib/api";
import { FeedbackMessage } from "@/components/dashboard/feedback-message";
import { StatusSelect } from "@/components/dashboard/status-select";
import {
  QueueCreationDialog,
  QueueEntryDialog,
} from "@/components/dashboard/dashboard-dialogs";
import type {
  ClientResponse as Client,
  CreateClientInput,
  CreateQueueEntryInput,
  CreateQueueInput,
  QueueResponse as Queue,
  QueueEntryResponse as QueueEntry,
  UpdateQueueEntryInput,
} from "@shared/contracts";
import {
  Command,
  Users,
  UserRound,
  Bell,
  Plus,
  Search,
  Clock,
  Ticket,
  Trash2,
  RefreshCw,
  Building2,
} from "lucide-react";


type Tab = "File d'attente" | "Clients";

export default function DashboardPage() {
  const [activeNav, setActiveNav] = useState<Tab>("File d'attente");

  const [clients, setClients] = useState<Client[]>([]);
  const [queues, setQueues] = useState<Queue[]>([]);
  const [entries, setEntries] = useState<QueueEntry[]>([]);

  const [selectedQueue, setSelectedQueue] = useState("");
  const [selectedClient, setSelectedClient] = useState("");

  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientEmail, setClientEmail] = useState("");

  const [queueName, setQueueName] = useState("");
  const [establishmentName, setEstablishmentName] = useState("");

  const [search, setSearch] = useState("");

  const [showQueueForm, setShowQueueForm] = useState(false);
  const [showEntryForm, setShowEntryForm] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isMutating, setIsMutating] = useState(false);
  const mutationLock = useRef(false);

  /** Empêche deux actions de modification de partir simultanément. */
  function beginMutation(): boolean {
    if (mutationLock.current) return false;
    mutationLock.current = true;
    setIsMutating(true);
    return true;
  }

  function endMutation(): void {
    mutationLock.current = false;
    setIsMutating(false);
  }

  const currentDate = new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  // Charger les données PostgreSQL
  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [clientsData, queuesData, entriesData] =
        await Promise.all([
          apiRequest<Client[]>("/clients"),
          apiRequest<Queue[]>("/queues"),
          apiRequest<QueueEntry[]>("/queue-entries"),
        ]);

      setClients(clientsData);
      setQueues(queuesData);
      setEntries(entriesData);

      setSelectedQueue((current) => {
        if (queuesData.some((queue) => queue.id === current)) {
          return current;
        }

        return queuesData[0]?.id ?? "";
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible de charger les données.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!window.localStorage.getItem("flowspot_token")) {
      window.location.replace("/login");
      return;
    }
    void loadData();
  }, [loadData]);

  // Ajouter un client
  async function addClient(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!clientName.trim()) {
      setError("Le nom du client est obligatoire.");
      return;
    }
    if (!beginMutation()) return;
    setError("");
    setSuccess("");

    try {
      const payload: CreateClientInput = {
        name: clientName.trim(),
        phone: clientPhone.trim() || null,
        email: clientEmail.trim() || null,
      };

      await apiRequest<Client>("/clients", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      setClientName("");
      setClientPhone("");
      setClientEmail("");

      await loadData();
      setSuccess("Client enregistré avec succès.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erreur lors de la création.",
      );
    } finally {
      endMutation();
    }
  }

  // Créer une file
  async function addQueue(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!queueName.trim()) {
      setError("Le nom de la file est obligatoire.");
      return;
    }
    if (!beginMutation()) return;
    setError("");
    setSuccess("");

    try {
      const payload: CreateQueueInput = {
        name: queueName.trim(),
        establishmentName: establishmentName.trim() || null,
        isOpen: true,
      };

      const newQueue = await apiRequest<Queue>("/queues", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      setQueueName("");
      setEstablishmentName("");
      setShowQueueForm(false);

      await loadData();
      setSelectedQueue(newQueue.id);
      setSuccess("File d'attente créée avec succès.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erreur lors de la création.",
      );
    } finally {
      endMutation();
    }
  }

  // Inscrire un client dans une file
  async function addEntry(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selectedClient || !selectedQueue) {
      setError("Sélectionnez un client et une file valide.");
      return;
    }
    if (!beginMutation()) return;
    setError("");
    setSuccess("");

    try {
      const payload: CreateQueueEntryInput = {
        clientId: selectedClient,
        queueId: selectedQueue,
      };

      await apiRequest<QueueEntry>("/queue-entries", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      setSelectedClient("");
      setShowEntryForm(false);

      await loadData();
      setSuccess("Client ajouté à la file avec succès.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erreur lors de l'inscription.",
      );
    } finally {
      endMutation();
    }
  }

  // Ouvrir ou fermer une file d'attente
  async function toggleQueueStatus(queue: Queue) {
    if (!beginMutation()) return;
    setError("");
    setSuccess("");

    try {
      await apiRequest<Queue>(`/queues/${queue.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ isOpen: !queue.isOpen }),
      });
      await loadData();
      setSuccess(queue.isOpen ? "File d'attente fermée." : "File d'attente ouverte.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors du changement de statut.");
    } finally {
      endMutation();
    }
  }

  // Modifier le statut d'un ticket
  async function updateStatus(
    id: string,
    status: QueueEntry["status"],
  ) {
    if (!beginMutation()) return;
    setError("");

    try {
      const payload: UpdateQueueEntryInput = { status };

      await apiRequest<QueueEntry>(`/queue-entries/${id}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });

      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erreur de modification.",
      );
    } finally {
      endMutation();
    }
  }

  // Supprimer un ticket
  async function removeEntry(id: string) {
    if (!window.confirm("Supprimer ce ticket de la file ?")) return;
    if (!beginMutation()) return;

    setError("");

    try {
      await apiRequest<void>(`/queue-entries/${id}`, {
        method: "DELETE",
      });

      await loadData();
      setSuccess("Ticket supprimé.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erreur de suppression.",
      );
    } finally {
      endMutation();
    }
  }

  // Supprimer un client
  async function removeClient(id: string) {
    if (
      !window.confirm(
        "Supprimer ce client ? Ses inscriptions seront également supprimées.",
      )
    ) return;
    if (!beginMutation()) return;

    setError("");

    try {
      await apiRequest<void>(`/clients/${id}`, {
        method: "DELETE",
      });

      await loadData();
      setSuccess("Client supprimé.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erreur de suppression.",
      );
    } finally {
      endMutation();
    }
  }

  const filteredClients = clients.filter((client) =>
    `${client.name} ${client.phone ?? ""} ${client.email ?? ""}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  const currentEntries = entries.filter(
    (entry) => entry.queue?.id === selectedQueue,
  );

  const waitingCount = currentEntries.filter(
    (entry) => entry.status === "En attente",
  ).length;

  const inProgressCount = currentEntries.filter(
    (entry) => entry.status === "En cours",
  ).length;

  const completedCount = currentEntries.filter(
    (entry) => entry.status === "Terminé",
  ).length;

  function formatTime(date: string) {
    return new Date(date).toLocaleTimeString("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return (
    <main className="app-shell">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <a className="brand" href="#">
          <span className="brand-mark">
            <Command size={19} strokeWidth={2.7} />
          </span>
          <span>flowspot</span>
          <span className="brand-dot">.</span>
        </a>

        <div className="workspace-label">ESPACE DE TRAVAIL</div>

        <div className="workspace-switch">
          <span className="workspace-copy">
            <b>Espace de travail</b>
            <small>Gestion des clients</small>
          </span>
        </div>

        <div className="nav-label">MENU PRINCIPAL</div>

        <nav className="main-nav">

          <button
            onClick={() => setActiveNav("File d'attente")}
            className={`nav-item ${
              activeNav === "File d'attente" ? "selected" : ""
            }`}
          >
            <Users size={18} />
            <span>File d'attente</span>
            <span className="nav-count">{waitingCount}</span>
          </button>

          <button
            onClick={() => setActiveNav("Clients")}
            className={`nav-item ${
              activeNav === "Clients" ? "selected" : ""
            }`}
          >
            <UserRound size={18} />
            <span>Clients</span>
            <span className="nav-count">{clients.length}</span>
          </button>

        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <div className="user-avatar">AD</div>
            <div>
              <b>Utilisateur connecté</b>
              <button onClick={() => { window.localStorage.removeItem("flowspot_token"); window.localStorage.removeItem("flowspot_user"); window.location.replace("/login"); }} style={{border:0,background:"transparent",padding:0,color:"#8b879f",cursor:"pointer",fontSize:12}}>Se déconnecter</button>
            </div>
          </div>
        </div>

      </aside>

      {/* CONTENU */}
      <section className="main-area">

        <header className="topbar">
          <div className="breadcrumb">
            Espace de travail
            <span>/</span>
            <b>{activeNav}</b>
          </div>

          <div className="top-actions">
            <button
              className="icon-button"
              aria-label="Actualiser"
              onClick={() => void loadData()}
              disabled={loading || isMutating}
            >
              <RefreshCw size={17} />
            </button>

            <button className="icon-button" aria-label="Notifications">
              <Bell size={18} />
            </button>
          </div>
        </header>

        <div className="content">

          {/* TITRE */}
          <div className="welcome-row">
            <div>
              <div className="eyebrow">
                <span className="eyebrow-line" />
                {currentDate.toUpperCase()}
              </div>

              <h1>
                {activeNav === "File d'attente"
                  ? "File d'attente"
                  : "Gestion des clients"}
              </h1>

              <p className="subtitle">
                {activeNav === "File d'attente"
                  ? "Gérez vos files et les passages de vos clients."
                  : "Consultez et gérez les clients de votre établissement."}
              </p>
            </div>
          </div>

          {/* MESSAGES */}
          {error && (
            <FeedbackMessage
              message={error}
              variant="error"
              onDismiss={() => setError("")}
            />
          )}

          {success && (
            <FeedbackMessage
              message={success}
              variant="success"
              onDismiss={() => setSuccess("")}
            />
          )}

          {loading ? (
            <div className="panel empty-state">
              <RefreshCw size={24} />
              <b>Chargement des données...</b>
            </div>
          ) : (
            <>

              {/* FILES D'ATTENTE */}
              {activeNav === "File d'attente" && (
                <>

                  {/* SELECTEUR DE FILE */}
                  <div className="panel queue-selector-panel">
                    <div className="queue-selector-copy">
                      <Building2 size={20} />
                      <div>
                        <b>Votre file d'attente</b>
                        <small>Sélectionnez une file à gérer.</small>
                      </div>
                    </div>

                    <div className="queue-selector-actions">
                      <select
                        className="form-input queue-select"
                        value={selectedQueue}
                        onChange={(e) => setSelectedQueue(e.target.value)}
                      >
                        <option value="">Sélectionner une file</option>

                        {queues.map((queue) => (
                          <option key={queue.id} value={queue.id}>
                            {queue.name}
                            {queue.isOpen ? " (Ouverte)" : " (Fermée)"}
                          </option>
                        ))}
                      </select>

                      <button
                        className="primary-button"
                        onClick={() => setShowQueueForm(true)}
                        disabled={isMutating}
                      >
                        <Plus size={17} />
                        Créer une file
                      </button>
                    </div>
                  </div>

                  {selectedQueue && (
                    <>
                      <div className="stats-grid">

                        <article className="stat-card">
                          <div className="stat-top">
                            <span>En attente</span>
                            <Clock size={18} />
                          </div>
                          <div className="stat-value">{waitingCount}</div>
                          <div className="stat-foot">
                            Clients à servir
                          </div>
                        </article>

                        <article className="stat-card">
                          <div className="stat-top">
                            <span>En cours</span>
                            <Ticket size={18} />
                          </div>
                          <div className="stat-value">{inProgressCount}</div>
                          <div className="stat-foot">
                            Clients actuellement servis
                          </div>
                        </article>

                        <article className="stat-card">
                          <div className="stat-top">
                            <span>Terminés</span>
                            <Users size={18} />
                          </div>
                          <div className="stat-value">{completedCount}</div>
                          <div className="stat-foot">
                            Clients déjà servis
                          </div>
                        </article>

                      </div>

                      <section className="panel">

                        <div className="panel-header">
                          <div>
                            <h2>Clients dans la file</h2>
                            <p>
                              {queues.find((q) => q.id === selectedQueue)?.name}
                              {" "}— {currentEntries.length} ticket(s)
                            </p>
                          </div>

                          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                            <button
                              className="primary-button"
                              onClick={() => {
                                const queue = queues.find((item) => item.id === selectedQueue);
                                if (queue) void toggleQueueStatus(queue);
                              }}
                              disabled={isMutating}
                            >
                              {queues.find((item) => item.id === selectedQueue)?.isOpen
                                ? "Fermer la file"
                                : "Rouvrir la file"}
                            </button>
                            <button
                            className="primary-button"
                            onClick={() => setShowEntryForm(true)}
                            disabled={
                              isMutating ||
                              !queues.find((q) => q.id === selectedQueue)?.isOpen ||
                              clients.length === 0
                            }
                          >
                            <Plus size={17} />
                            Ajouter un client
                            </button>
                          </div>
                        </div>

                        <div className="customer-table">

                          <div className="table-head">
                            <span>TICKET</span>
                            <span>CLIENT</span>
                            <span>ARRIVÉE</span>
                            <span>STATUT</span>
                            <span>ACTIONS</span>
                          </div>

                          {currentEntries.length === 0 ? (
                            <div className="empty-state">
                              <div className="empty-icon">
                                <Users size={25} />
                              </div>
                              <b>Aucun client dans cette file</b>
                              <p>
                                Ajoutez un client pour commencer.
                              </p>
                            </div>
                          ) : (
                            [...currentEntries]
                              .sort((a, b) => a.ticketNumber - b.ticketNumber)
                              .map((entry) => (
                                <div className="table-row" key={entry.id}>

                                  <span className="ticket-number">
                                    #{String(entry.ticketNumber).padStart(3, "0")}
                                  </span>

                                  <span className="client-name">
                                    {entry.client?.name ?? "Client inconnu"}
                                  </span>

                                  <span>
                                    {formatTime(entry.arrivalTime)}
                                  </span>

                                  <span>
                                    <StatusSelect
                                      status={entry.status}
                                      disabled={isMutating}
                                      onStatusChange={(status) =>
                                        void updateStatus(entry.id, status)
                                      }
                                    />
                                  </span>

                                  <span>
                                    <button
                                      className="delete-button"
                                      title="Supprimer le ticket"
                                      onClick={() => void removeEntry(entry.id)}
                                      disabled={isMutating}
                                    >
                                      <Trash2 size={16} />
                                    </button>
                                  </span>

                                </div>
                              ))
                          )}

                        </div>
                      </section>
                    </>
                  )}

                  {!selectedQueue && (
                    <section className="panel empty-state">
                      <div className="empty-icon">
                        <Building2 size={25} />
                      </div>
                      <b>
                        {queues.length === 0
                          ? "Aucune file créée"
                          : "Sélectionnez une file"}
                      </b>
                      <p>
                        Créez votre première file pour commencer à accueillir
                        des clients.
                      </p>
                      <button
                        className="primary-button"
                        onClick={() => setShowQueueForm(true)}
                        disabled={isMutating}
                      >
                        <Plus size={17} />
                        Créer une file
                      </button>
                    </section>
                  )}

                </>
              )}

              {/* CLIENTS */}
              {activeNav === "Clients" && (
                <>

                  <div className="section-heading">
                    <div>
                      <h2>Liste des clients</h2>
                      <p>{clients.length} client(s) enregistré(s).</p>
                    </div>
                  </div>

                  <section className="panel">

                    <div className="panel-header">
                      <div>
                        <h2>Ajouter un client</h2>
                        <p>Enregistrez un nouveau client dans votre base.</p>
                      </div>
                    </div>

                    <form className="client-form" onSubmit={addClient}>

                      <div className="form-group">
                        <label>Nom du client</label>
                        <input
                          className="form-input"
                          placeholder="Ex : Jean Dupont"
                          value={clientName}
                          onChange={(e) => setClientName(e.target.value)}
                          maxLength={120}
                          required
                        />
                      </div>

                      <div className="form-group">
                        <label>Téléphone</label>
                        <input
                          className="form-input"
                          type="tel"
                          placeholder="Ex : 06 12 34 56 78"
                          value={clientPhone}
                          onChange={(e) => setClientPhone(e.target.value)}
                          maxLength={20}
                        />
                      </div>

                      <div className="form-group">
                        <label>Email</label>
                        <input
                          className="form-input"
                          type="email"
                          placeholder="Ex : jean@email.fr"
                          value={clientEmail}
                          onChange={(e) => setClientEmail(e.target.value)}
                          maxLength={160}
                        />
                      </div>

                      <button type="submit" className="primary-button" disabled={isMutating || !clientName.trim()}>
                        <Plus size={17} />
                        {isMutating ? "Enregistrement..." : "Ajouter le client"}
                      </button>

                    </form>

                    <div className="search-bar">
                      <Search size={17} />
                      <input
                        placeholder="Rechercher un client..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                      />
                    </div>

                    <div className="customer-table">

                      <div className="table-head client-table-head">
                        <span>CLIENT</span>
                        <span>TÉLÉPHONE</span>
                        <span>EMAIL</span>
                        <span>ACTIONS</span>
                      </div>

                      {filteredClients.length === 0 ? (
                        <div className="empty-state">
                          <div className="empty-icon">
                            <UserRound size={25} />
                          </div>
                          <b>Aucun client trouvé</b>
                          <p>Ajoutez un client pour commencer.</p>
                        </div>
                      ) : (
                        filteredClients.map((client) => (
                          <div
                            className="table-row client-table-row"
                            key={client.id}
                          >
                            <span className="client-name">
                              {client.name}
                            </span>

                            <span>{client.phone || "—"}</span>

                            <span>{client.email || "—"}</span>

                            <span>
                              <button
                                className="delete-button"
                                title="Supprimer le client"
                                onClick={() => void removeClient(client.id)}
                                disabled={isMutating}
                              >
                                <Trash2 size={16} />
                              </button>
                            </span>
                          </div>
                        ))
                      )}

                    </div>
                  </section>

                </>
              )}

            </>
          )}

          <footer className="footer">
            <span>© {new Date().getFullYear()} Flowspot.</span>
            <span>Flowspot</span>
          </footer>

        </div>
      </section>

      <QueueCreationDialog
        open={showQueueForm}
        queueName={queueName}
        setQueueName={setQueueName}
        establishmentName={establishmentName}
        setEstablishmentName={setEstablishmentName}
        isSubmitting={isMutating}
        onClose={() => setShowQueueForm(false)}
        onSubmit={addQueue}
      />

      <QueueEntryDialog
        open={showEntryForm}
        clients={clients}
        selectedClient={selectedClient}
        setSelectedClient={setSelectedClient}
        selectedQueueName={queues.find((queue) => queue.id === selectedQueue)?.name ?? ""}
        isSubmitting={isMutating}
        onClose={() => setShowEntryForm(false)}
        onSubmit={addEntry}
      />

    </main>
  );
}
