export function ErrorNotice({ message }: { message: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-lg bg-rani/10 px-4 py-3 font-medium text-rani-deep">
      {message}
    </p>
  );
}

export function SuccessNotice({ message }: { message: string }) {
  if (!message) return null;
  return (
    <p role="status" className="rounded-lg bg-teal/10 px-4 py-3 font-medium text-teal">
      {message}
    </p>
  );
}
