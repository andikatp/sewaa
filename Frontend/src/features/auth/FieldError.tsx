type Props = Readonly<{ message?: string }>;

export default function FieldError({ message }: Props) {
  if (!message) return null;
  return (
    <p role="alert" className="text-xs text-destructive">
      {message}
    </p>
  );
}
