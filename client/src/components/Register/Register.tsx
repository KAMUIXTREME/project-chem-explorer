import { Link } from 'react-router-dom';
import AuthForm from '../AuthForm/AuthForm';
import type { AuthField } from '../AuthForm/AuthForm';
import type { SignupData } from '../../types/api';
import { MIN_PASSWORD_LENGTH } from '../../utils/apiConstants';

const FIELDS: AuthField[] = [
  {
    name: 'name',
    label: 'Nombre',
    type: 'text',
    autoComplete: 'name',
    placeholder: 'Tu nombre',
    minLength: 2,
    maxLength: 30,
  },
  {
    name: 'email',
    label: 'Correo electrónico',
    type: 'email',
    autoComplete: 'email',
    placeholder: 'tucorreo@ejemplo.com',
  },
  {
    name: 'password',
    label: 'Contraseña',
    type: 'password',
    autoComplete: 'new-password',
    placeholder: 'Al menos ' + MIN_PASSWORD_LENGTH + ' caracteres',
    minLength: MIN_PASSWORD_LENGTH,
  },
];

interface RegisterProps {
  onRegister: (data: SignupData) => Promise<void>;
}

function Register({ onRegister }: RegisterProps) {
  return (
    <AuthForm
      title="Crear cuenta"
      submitText="Registrarme"
      loadingText="Creando cuenta…"
      fields={FIELDS}
      onSubmit={({ name, email, password }) =>
        onRegister({ name, email, password })
      }
      footer={
        <>
          ¿Ya tienes cuenta?{' '}
          <Link className="auth__link" to="/signin">
            Inicia sesión
          </Link>
        </>
      }
    />
  );
}

export default Register;
