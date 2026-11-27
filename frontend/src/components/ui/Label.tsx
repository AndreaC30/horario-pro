type LabelProps = {
  htmlFor?: string;
  children: React.ReactNode;
};

export function Label({ htmlFor, children }: LabelProps) {
  return (
    <label htmlFor={htmlFor} className="mb-2 block text-base font-medium text-text-primary">
      {children}
    </label>
  );
}
