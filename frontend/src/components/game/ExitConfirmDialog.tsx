import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

interface ExitConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function ExitConfirmDialog({ isOpen, onClose, onConfirm }: ExitConfirmDialogProps): React.ReactElement {
  return (
    <ConfirmDialog
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={onConfirm}
      title="Leave Practice?"
      message="Your progress in this session will be lost."
      confirmLabel="Leave"
      cancelLabel="Stay"
      variant="warning"
    />
  );
}
