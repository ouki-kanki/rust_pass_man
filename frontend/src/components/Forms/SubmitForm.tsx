import { useEffect, useState, type FormEvent } from "react";

export interface PasswordEntryInput {
  id?: number | null;
  appName: string;
  username: string;
  email: string;
  password: string;
}

interface SubmitFormProps {
  initialValues?: PasswordEntryInput | null;
  isSubmitting?: boolean;
  onSubmit: (values: PasswordEntryInput) => Promise<void> | void;
  onCancel?: () => void;
}

const EMPTY_FORM: PasswordEntryInput = {
  id: null,
  appName: "",
  username: "",
  email: "",
  password: "",
};


export const SubmitForm = ({
  initialValues = null,
  isSubmitting = false,
  onSubmit,
  onCancel,
}: SubmitFormProps) => {
  const [formValues, setFormValues] = useState<PasswordEntryInput>(initialValues ?? EMPTY_FORM);
  const isEditing = Boolean(initialValues?.id);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    await onSubmit(formValues);
    if (!isEditing) {
      setFormValues(EMPTY_FORM)
    }
  }


  return (
    <form onSubmit={handleSubmit} style={{ display: "grid", gap: "0.5rem" }}>
        <label>
          App Name
          <input
            type="text"
            value={formValues.appName}
            onChange={(e) => setFormValues((prev) => ({ ...prev, appName:e.target.value}))}
            placeholder="e.g. GitHub"
            required
          />
        </label>

        <label>
          Username
          <input
            type="text"
            value={formValues.username}
            onChange={(e) => setFormValues((prev) => ({ ...prev, username:e.target.value}))}
            placeholder="e.g. johndoe"
          />
        </label>

        <label>
          Email
          <input
            type="email"
            value={formValues.email}
            onChange={(e) => setFormValues((prev) => ({ ...prev, email:e.target.value}))}
            placeholder="e.g. john@example.com"
          />
        </label>

        <label>
          Password
          <input
            type="password"
            value={formValues.password}
            onChange={(e) => setFormValues((prev) => ({ ...prev, password:e.target.value}))}
            placeholder="e.g. mysecretpassword"
          />
        </label>

        <button type="submit">Create Entry</button>
      </form>
      )
}
