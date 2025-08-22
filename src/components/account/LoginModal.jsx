import LoginForm from './LoginForm';

export default function LoginModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.4)' }}
    >
      <LoginForm
        onSuccess={onClose}
        onCancel={onClose}
        inline={false}
      />
    </div>
  );
}