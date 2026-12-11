/** Inline error note built from the tokens (sand background, ink text). */
export function FormError({ message }: { message: string }) {
  return (
    <p role="alert" style={{ margin: 0, padding: "12px 16px", borderRadius: 16, background: "#E7DCC4", fontSize: 15, lineHeight: 1.5, color: "#1A2A1F" }}>
      {message}
    </p>
  );
}
