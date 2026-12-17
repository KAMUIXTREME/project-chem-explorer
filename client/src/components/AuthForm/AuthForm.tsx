import { useState } from 'react';
import type { ChangeEvent, FormEvent, ReactNode } from 'react';
import { getErrorMessage } from '../../utils/apiClient';

export interface AuthField {
  name: string;
  label: string;
  type: 'text' | 'email' | 'password';
  autoComplete: string;
  placeholder: string;
  minLength?: number;
  maxLength?: number;
}

interface AuthFormProps {
  title: string;
  submitText: string;
  loadingText: string;
  fields: AuthField[];
  initialValues?: Record<string, string>;
  notice?: string;
  footer: ReactNode;
  onSubmit: (values: Record<string, string>) => Promise<void>;
}

// Formulario reutilizable para el registro y el inicio de sesión. Los errores
// del servidor se muestran justo encima del botón de enviar.
function AuthForm({
  title,
  submitText,
  loadingText,
  fields,
  initialValues = {},
  notice,
  footer,
  onSubmit,
}: AuthFormProps) {
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      fields.map(({ name }) => [name, initialValues[name] ?? '']),
    ),
  );
  const [serverError, setServerError] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setServerError('');
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setServerError('');

    try {
      await onSubmit(values);
    } catch (error) {
      setServerError(getErrorMessage(error));
      setIsSubmitting(false);
    }
  };

  return (
    <main className="page__main">
      <section className="auth page__section" aria-labelledby="auth-title">
        <form className="auth__form" onSubmit={handleSubmit}>
          <h1 className="auth__title" id="auth-title">
            {title}
          </h1>
          {notice && (
            <p className="auth__notice" role="status">
              {notice}
            </p>
          )}
          {fields.map((field) => (
            <label className="auth__field" key={field.name}>
              <span className="auth__label">{field.label}</span>
              <input
                className="auth__input"
                name={field.name}
                type={field.type}
                autoComplete={field.autoComplete}
                placeholder={field.placeholder}
                minLength={field.minLength}
                maxLength={field.maxLength}
                value={values[field.name]}
                onChange={handleChange}
                disabled={isSubmitting}
                required
              />
            </label>
          ))}
          {serverError && (
            <p className="auth__error" role="alert">
              {serverError}
            </p>
          )}
          <button
            className="button auth__submit"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? loadingText : submitText}
          </button>
          <p className="auth__footer">{footer}</p>
        </form>
      </section>
    </main>
  );
}

export default AuthForm;
