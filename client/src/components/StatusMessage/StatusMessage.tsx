interface StatusMessageProps {
  type: 'error' | 'empty';
  title: string;
  text?: string;
}

function StatusMessage({ type, title, text }: StatusMessageProps) {
  return (
    <div
      className={'status-message status-message_type_' + type}
      role={type === 'error' ? 'alert' : 'status'}
    >
      <p className="status-message__title">{title}</p>
      {text && <p className="status-message__text">{text}</p>}
    </div>
  );
}

export default StatusMessage;
