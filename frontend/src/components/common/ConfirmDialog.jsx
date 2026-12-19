import { Modal } from './Modal.jsx';

export const ConfirmDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed?',
  confirmLabel = 'Delete',
  loading = false,
}) => (
  <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="max-w-md">
    <p className="text-sm text-[#766E79] dark:text-[#A9B8B6]">{message}</p>
    <div className="mt-6 flex justify-end gap-2">
      <button type="button" onClick={onClose} className="btn-secondary">
        Cancel
      </button>
      <button type="button" disabled={loading} onClick={onConfirm} className="btn-danger">
        {loading ? 'Processing...' : confirmLabel}
      </button>
    </div>
  </Modal>
);
