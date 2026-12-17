"use client";

import type { ChangeEvent } from "react";
import type { QueueEntryResponse } from "@shared/contracts";

type QueueEntryStatus = QueueEntryResponse["status"];

const QUEUE_ENTRY_STATUSES: readonly QueueEntryStatus[] = [
  "En attente",
  "En cours",
  "Terminé",
];

/**
 * Vérifie qu'une valeur reçue du DOM correspond à un statut connu.
 *
 * @param value Valeur non fiable provenant du champ select.
 * @returns true lorsque la valeur est un statut de ticket valide.
 */
export function isQueueEntryStatus(value: string): value is QueueEntryStatus {
  return QUEUE_ENTRY_STATUSES.some((status) => status === value);
}

type StatusSelectProps = {
  status: QueueEntryStatus;
  disabled?: boolean;
  onStatusChange: (status: QueueEntryStatus) => void;
};

/** Champ contrôlé permettant de modifier le statut d'un ticket. */
export function StatusSelect({ status, disabled = false, onStatusChange }: StatusSelectProps) {
  function handleChange(event: ChangeEvent<HTMLSelectElement>): void {
    const nextStatus = event.currentTarget.value;

    if (isQueueEntryStatus(nextStatus)) {
      onStatusChange(nextStatus);
    }
  }

  const statusClass =
    status === "Terminé"
      ? "status-done"
      : status === "En cours"
        ? "status-progress"
        : "status-waiting";

  return (
    <select
      className={`status-select ${statusClass}`}
      value={status}
      onChange={handleChange}
      disabled={disabled}
      aria-label="Statut du ticket"
    >
      {QUEUE_ENTRY_STATUSES.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  );
}
