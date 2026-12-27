import { Alert, AlertDescription, AlertTitle } from "minerva-ui-lib/components/alert";

type ErrorAlertProps = { title: string; message?: string | null | undefined };

/** Something failed: what, and the core's reason if there is one. */
export function ErrorAlert({ title, message }: ErrorAlertProps) {
  return (
    <Alert variant="error">
      <AlertTitle>{title}</AlertTitle>
      {message ? <AlertDescription>{message}</AlertDescription> : null}
    </Alert>
  );
}
