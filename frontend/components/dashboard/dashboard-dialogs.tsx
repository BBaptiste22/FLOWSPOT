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
  onClose,
  onSubmit,
}: QueueCreationDialogProps) {
  if (!open) return null;

  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <div>
            <h2>Créer une file d'attente</h2>
            <p>Configurez votre nouvelle file.</p>
          </div>
          <button className="icon-button" onClick={onClose} aria-label="Fermer">
            <X size={19} />
          </button>
        </div>

        <form onSubmit={onSubmit}>
          <label>Nom de la file</label>
          <input
            className="form-input"
            placeholder="Ex : Accueil, SAV, Caisse..."
            value={queueName}
            onChange={(event) => setQueueName(event.target.value)}
            maxLength={120}
            required
          />

          <label>Nom de l'établissement</label>
          <input
            className="form-input"
            placeholder="Ex : Mon magasin"
            value={establishmentName}
            onChange={(event) => setEstablishmentName(event.target.value)}
            maxLength={160}
          />

          <div className="modal-actions">
            <button type="button" className="secondary-button" onClick={onClose}>
              Annuler
            </button>
            <button type="submit" className="primary-button">
              <Plus size={16} />
              Créer la file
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
  onClose,
  onSubmit,
}: QueueEntryDialogProps) {
  if (!open) return null;

  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <div>
            <h2>Ajouter un client</h2>
            <p>Inscrivez un client dans la file sélectionnée.</p>
          </div>
          <button className="icon-button" onClick={onClose} aria-label="Fermer">
            <X size={19} />
          </button>
        </div>

        <form onSubmit={onSubmit}>
          <label>File sélectionnée</label>
          <input className="form-input" value={selectedQueueName} disabled />

          <label>Client</label>
          <select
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
            <button type="button" className="secondary-button" onClick={onClose}>
              Annuler
            </button>
            <button type="submit" className="primary-button">
              <Plus size={16} />
              Inscrire dans la file
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
