import React from "react";
import { Button, Modal } from "../vibes";
import { COLORS } from "../constants/colors";

interface ConfirmDeleteModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  details?: React.ReactNode;
  onConfirm: () => void;
  onClose: () => void;
  confirmLabel?: string;
  cancelLabel?: string;
}

export function ConfirmDeleteModal({
  isOpen,
  title,
  message,
  details,
  onConfirm,
  onClose,
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
}: ConfirmDeleteModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <div style={{ padding: "1rem 0" }}>
        <p style={{ marginBottom: "1.5rem", color: COLORS.text.primary }}>
          {message}
        </p>
        {details && (
          <p style={{ marginBottom: "1.5rem", color: COLORS.text.secondary }}>
            {details}
          </p>
        )}
        <div
          style={{
            display: "flex",
            gap: "0.5rem",
            justifyContent: "flex-end",
          }}
        >
          <Button variant="secondary" onClick={onClose}>
            {cancelLabel}
          </Button>
          <Button variant="danger" onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
