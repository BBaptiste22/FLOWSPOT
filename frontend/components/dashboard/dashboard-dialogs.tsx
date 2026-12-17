"use client";

import type { Dispatch, FormEvent, SetStateAction } from "react";
import { Plus, X } from "lucide-react";
import type { ClientResponse } from "@shared/contracts";

type QueueCreationDialogProps = {
  open: boolean;
  queueName: string;
  setQueueName: Dispatch<SetStateAction<string>>;
  establishmentName: string;
  setEstablishmentName: Dispatch<SetStateAction<string>>;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

/** Modale de création d'une file d'attente. */
export function QueueCreationDialog({
  open,
  queueName,
  setQueueName,
  establishmentName,
  setEstablishmentName,
  isSubmitting,
  onClose,
  onSubmit,
}: QueueCreationDialogProps) {
  if (!open) return null;

  return (
    <div className="modal-overlay">
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="queue-dialog-title">
        <div className="modal-header">
          <div>
            <h2 id="queue-dialog-title">Créer une file d'attente</h2>
            <p>Configurez votre nouvelle file.</p>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Fermer" disabled={isSubmitting}>
            <X size={19} />
          </button>
        </div>

        <form onSubmit={onSubmit}>
          <label htmlFor="queue-name">Nom de la file</label>
          <input
            id="queue-name"
            className="form-input"
            placeholder="Ex : Accueil, SAV, Caisse..."
            value={queueName}
            onChange={(event) => setQueueName(event.target.value)}
            maxLength={120}
            required
          />

          <label htmlFor="establishment-name">Nom de l'établissement</label>
          <input
            id="establishment-name"
            className="form-input"
            placeholder="Ex : Mon magasin"
            value={establishmentName}
            onChange={(event) => setEstablishmentName(event.target.value)}
            maxLength={160}
          />

          <div className="modal-actions">
            <button type="button" className="secondary-button" onClick={onClose} disabled={isSubmitting}>
              Annuler
            </button>
            <button type="submit" className="primary-button" disabled={isSubmitting || !queueName.trim()}>
              <Plus size={16} />
              {isSubmitting ? "Création..." : "Créer la file"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

type QueueEntryDialogProps = {
  open: boolean;
  clients: ClientResponse[];
  selectedClient: string;
  setSelectedClient: Dispatch<SetStateAction<string>>;
  selectedQueueName: string;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

/** Modale d'inscription d'un client dans la file actuellement sélectionnée. */
export function QueueEntryDialog({
  open,
  clients,
  selectedClient,
  setSelectedClient,
  selectedQueueName,
  isSubmitting,
  onClose,
  onSubmit,
}: QueueEntryDialogProps) {
  if (!open) return null;

  return (
    <div className="modal-overlay">
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="entry-dialog-title">
        <div className="modal-header">
          <div>
            <h2 id="entry-dialog-title">Ajouter un client</h2>
            <p>Inscrivez un client dans la file sélectionnée.</p>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Fermer" disabled={isSubmitting}>
            <X size={19} />
          </button>
        </div>

        <form onSubmit={onSubmit}>
          <label htmlFor="entry-queue">File sélectionnée</label>
          <input id="entry-queue" className="form-input" value={selectedQueueName} disabled />

          <label htmlFor="entry-client">Client</label>
          <select
            id="entry-client"
            className="form-input"
            value={selectedClient}
            onChange={(event) => setSelectedClient(event.target.value)}
            required
          >
            <option value="">Sélectionner un client</option>
            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.name} — {client.phone || "Sans téléphone"}
              </option>
            ))}
          </select>

          <div className="modal-actions">
            <button type="button" className="secondary-button" onClick={onClose} disabled={isSubmitting}>
              Annuler
            </button>
            <button type="submit" className="primary-button" disabled={isSubmitting || !selectedClient || !selectedQueueName}>
              <Plus size={16} />
              {isSubmitting ? "Inscription..." : "Inscrire dans la file"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
